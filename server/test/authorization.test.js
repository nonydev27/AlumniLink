import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcryptjs';

// Keep the integration suite self-contained even when run without the CI env.
process.env.CURRENT_TERMS_VERSION ||= '2026-11-01';
process.env.CURRENT_TERMS_EFFECTIVE_AT ||= '2026-11-01T00:00:00Z';
process.env.TERMS_URL ||= 'http://localhost:5173/terms';
process.env.PRIVACY_URL ||= 'http://localhost:5173/privacy';
const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'alumnilink-authz-media-'));
process.env.STORAGE_PROVIDER = 'local';
process.env.STORAGE_LOCAL_DIR = storageDir;

const { createApp } = await import('../src/app.js');
const { pool, tx } = await import('../src/db.js');
const { config } = await import('../src/config.js');
const { lockUserPair } = await import('../src/modules/shared/relations.js');

const password = 'a-strong-password';
const createdIds = [];

async function seedUser({ role = 'alumni', privacy = {} } = {}) {
  const id = randomUUID();
  const email = `authz-${id.slice(0, 8)}@example.test`;
  const hash = await bcrypt.hash(password, 10);
  createdIds.push(id);
  await pool.query(
    `insert into users
       (id, email, password_hash, role, first_name, last_name, handle, status,
        verification_status, verified_at, email_verified_at, terms_accepted_version,
        terms_accepted_at, privacy)
     values ($1, $2, $3, $4, 'Test', 'Member', $5, 'active', 'verified', now(), now(), $6, now(), $7::jsonb)`,
    [id, email, hash, role, `authz${id.slice(0, 12)}`, config.terms.version, JSON.stringify(privacy)],
  );
  await pool.query(
    `insert into profiles (user_id, programme, graduation_year, batch)
     values ($1, 'Computer Science', 2020, '2020')`,
    [id],
  );
  return { id, email };
}

async function call(origin, method, path, { token, body } = {}) {
  const response = await fetch(`${origin}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let payload = null;
  if (response.status !== 204) {
    try { payload = await response.json(); } catch { /* non-JSON error */ }
  }
  return { status: response.status, payload };
}

async function signIn(origin, email) {
  const result = await call(origin, 'POST', '/api/v2/auth/login', { body: { email, password } });
  assert.equal(result.status, 200, JSON.stringify(result.payload));
  return result.payload.data.tokens.accessToken;
}

async function waitForAdvisoryWaiter(timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const { rows } = await pool.query(
      "select count(*)::int as waiting from pg_locks where locktype = 'advisory' and not granted",
    );
    if (rows[0].waiting > 0) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('Timed out waiting for an advisory-lock waiter.');
}

async function waitForAnyLockWaiter(timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const { rows } = await pool.query(
      'select count(*)::int as waiting from pg_locks where not granted',
    );
    if (rows[0].waiting > 0) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('Timed out waiting for a database lock waiter.');
}

const server = createServer(createApp());
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  if (createdIds.length) {
    // audit_log is append-only, so actors with audit rows cannot be deleted.
    // Keep those rows but deactivate them so they cannot leak into other tests.
    const { rows } = await pool.query(
      'select distinct actor_id from audit_log where actor_id = any($1::uuid[])',
      [createdIds],
    );
    const retained = rows.map((r) => r.actor_id);
    const deletable = createdIds.filter((id) => !retained.includes(id));
    if (deletable.length) await pool.query('delete from users where id = any($1::uuid[])', [deletable]);
    if (retained.length) {
      await pool.query('update users set deactivated_at = now() where id = any($1::uuid[])', [retained]);
    }
  }
  await pool.end();
  await fs.rm(storageDir, { recursive: true, force: true });
});

const viewer = await seedUser();
const hidden = await seedUser({ privacy: { discoverable: true, networkOnly: true } });
const blocked = await seedUser();
const publicMember = await seedUser();
const student = await seedUser({ role: 'student' });
const stale = await seedUser();
const admin = await seedUser({ role: 'admin' });
await pool.query('insert into blocks (blocker_id, blocked_id) values ($1, $2)', [viewer.id, blocked.id]);

const viewerToken = await signIn(origin, viewer.email);
const publicToken = await signIn(origin, publicMember.email);
const studentToken = await signIn(origin, student.email);
const adminToken = await signIn(origin, admin.email);

test('v1 member routes require a v2 session and unknown profile IDs are indistinguishable', async () => {
  assert.equal((await call(origin, 'GET', '/api/v1/directory')).status, 401);
  const unknown = await call(origin, 'GET', `/api/v1/users/${randomUUID()}`, { token: viewerToken });
  assert.equal(unknown.status, 404);
  // Malformed IDs are rejected before any lookup, with no hint about existence.
  const malformed = await call(origin, 'GET', '/api/v1/users/not-a-uuid', { token: viewerToken });
  assert.equal(malformed.status, 400);
});

test('directory and profile reads hide network-only, blocked and admin accounts', async () => {
  const list = await call(origin, 'GET', '/api/v1/directory?role=all&limit=50', { token: viewerToken });
  assert.equal(list.status, 200);
  const ids = list.payload.data.map((row) => row.id);
  assert.ok(ids.includes(publicMember.id));
  for (const user of [hidden, blocked, admin]) {
    assert.ok(!ids.includes(user.id), `${user.id} leaked into the directory`);
  }
  assert.equal((await call(origin, 'GET', `/api/v1/users/${hidden.id}`, { token: viewerToken })).status, 404);
  assert.equal((await call(origin, 'GET', `/api/v1/users/${blocked.id}`, { token: viewerToken })).status, 404);
  assert.equal((await call(origin, 'GET', `/api/v1/users/${admin.id}`, { token: viewerToken })).status, 404);
  assert.equal((await call(origin, 'GET', `/api/v1/users/${publicMember.id}`, { token: viewerToken })).status, 200);
});

test('admin queues and admin mutations reject ordinary members', async () => {
  assert.equal((await call(origin, 'GET', '/api/v1/admin/verifications', { token: viewerToken })).status, 403);
  assert.equal((await call(origin, 'GET', '/api/v1/admin/reports', { token: viewerToken })).status, 403);
  const forged = await call(origin, 'PATCH', `/api/v1/admin/verifications/${randomUUID()}`, {
    token: viewerToken, body: { decision: 'approve' },
  });
  assert.equal(forged.status, 403);
  assert.equal((await call(origin, 'GET', '/api/v1/admin/verifications', { token: adminToken })).status, 200);
});

test('approved alumni identity cannot be changed through the ordinary profile route', async () => {
  const result = await call(origin, 'PATCH', '/api/v1/me/profile', {
    token: publicToken, body: { graduationYear: 2018 },
  });
  assert.equal(result.status, 409);
  assert.equal(result.payload.error.code, 'identity_reverification_required');
});

test('reports cannot be used to probe hidden or unknown user IDs', async () => {
  const unknown = await call(origin, 'POST', '/api/v1/reports', {
    token: viewerToken, body: { targetType: 'user', targetId: randomUUID(), reason: 'spam' },
  });
  assert.equal(unknown.status, 404);
  const self = await call(origin, 'POST', '/api/v1/reports', {
    token: viewerToken, body: { targetType: 'user', targetId: viewer.id, reason: 'spam' },
  });
  assert.equal(self.status, 400);
  const hiddenProbe = await call(origin, 'POST', '/api/v1/reports', {
    token: viewerToken, body: { targetType: 'user', targetId: hidden.id, reason: 'spam' },
  });
  assert.equal(hiddenProbe.status, 404);
});

test('mentor preferences are role-scoped, signed and readable in account settings', async () => {
  const studentUpdate = await call(origin, 'PATCH', '/api/v2/me/mentor-preferences', {
    token: studentToken, body: { seekingMentorship: true },
  });
  assert.equal(studentUpdate.status, 200, JSON.stringify(studentUpdate.payload));
  assert.equal(studentUpdate.payload.data.seekingMentorship, true);
  assert.equal((await call(origin, 'PATCH', '/api/v2/me/mentor-preferences', {
    token: studentToken, body: { featuredMentorOptIn: true },
  })).status, 400);

  const alumniUpdate = await call(origin, 'PATCH', '/api/v2/me/mentor-preferences', {
    token: viewerToken, body: { featuredMentorOptIn: true },
  });
  assert.equal(alumniUpdate.status, 200, JSON.stringify(alumniUpdate.payload));
  assert.equal(alumniUpdate.payload.data.featuredMentorOptIn, true);
  assert.equal((await call(origin, 'PATCH', '/api/v2/me/mentor-preferences', {
    token: viewerToken, body: { seekingMentorship: true },
  })).status, 400);

  const settings = await call(origin, 'GET', '/api/v2/me/settings', { token: viewerToken });
  assert.equal(settings.status, 200);
  assert.equal(settings.payload.data.account.featuredMentorOptIn, true);
  const studentSettings = await call(origin, 'GET', '/api/v2/me/settings', { token: studentToken });
  assert.equal(studentSettings.payload.data.profile.seekingMentorship, true);
});

test('batch groups are addressed by programme and year, not by a year alone', async () => {
  const result = await call(origin, 'GET', '/api/v1/groups/by-programme/Computer%20Science/2020', {
    token: viewerToken,
  });
  assert.equal(result.status, 200, JSON.stringify(result.payload));
  assert.ok(Array.isArray(result.payload.groups));
  assert.equal((await call(origin, 'GET', '/api/v1/groups/by-programme/Computer%20Science/not-a-year', {
    token: viewerToken,
  })).status, 400);
});

test('signed cursors are viewer-bound, filter-bound and reject tampering', async () => {
  const path = '/api/v1/directory?role=all&limit=1';
  const first = await call(origin, 'GET', path, { token: viewerToken });
  assert.equal(first.status, 200);
  assert.equal(first.payload.data.length, 1);
  const cursor = first.payload.meta.nextCursor;
  assert.ok(cursor, 'expected a next page');
  const second = await call(origin, 'GET', `${path}&cursor=${encodeURIComponent(cursor)}`, { token: viewerToken });
  assert.equal(second.status, 200, JSON.stringify(second.payload));
  assert.notEqual(second.payload.data[0]?.id, first.payload.data[0]?.id);
  assert.equal(second.payload.meta.mode, 'cursor');

  const otherViewer = await call(origin, 'GET', `${path}&cursor=${encodeURIComponent(cursor)}`, { token: publicToken });
  assert.equal(otherViewer.status, 400);
  const otherFilter = await call(origin, 'GET', `/api/v1/directory?role=student&limit=1&cursor=${encodeURIComponent(cursor)}`, { token: viewerToken });
  assert.equal(otherFilter.status, 400);
  const tampered = await call(origin, 'GET', `${path}&cursor=${encodeURIComponent(`${cursor.slice(0, -2)}xx`)}`, { token: viewerToken });
  assert.equal(tampered.status, 400);
});

test('admin profile reads still hide suspended and unverified accounts', async () => {
  const suspended = await seedUser();
  const pending = await seedUser();
  await pool.query("update users set status = 'suspended' where id = $1", [suspended.id]);
  await pool.query("update users set verification_status = 'pending' where id = $1", [pending.id]);

  for (const target of [suspended, pending]) {
    assert.equal((await call(origin, 'GET', `/api/v1/users/${target.id}`, { token: adminToken })).status, 404);
    assert.equal((await call(origin, 'GET', `/api/v2/users/${target.id}/full`, { token: adminToken })).status, 404);
  }
});

test('v1 privacy updates keep public profile indexing in sync', async () => {
  const member = await seedUser();
  const token = await signIn(origin, member.email);
  const { rows } = await pool.query('select handle from users where id = $1', [member.id]);
  const handle = rows[0].handle;

  const enabled = await call(origin, 'PATCH', '/api/v1/me/privacy', {
    token, body: { searchEngineIndexing: true, discoverable: true },
  });
  assert.equal(enabled.status, 200, JSON.stringify(enabled.payload));
  assert.equal((await call(origin, 'GET', `/api/v2/p/${handle}`)).status, 200);

  const disabled = await call(origin, 'PATCH', '/api/v1/me/privacy', {
    token, body: { searchEngineIndexing: false },
  });
  assert.equal(disabled.status, 200, JSON.stringify(disabled.payload));
  assert.equal((await call(origin, 'GET', `/api/v2/p/${handle}`)).status, 404);
});

test('message pagination is conversation-scoped and tie-safe', async (t) => {
  const convoResult = await pool.query(
    `insert into conversations (user_a, user_b)
     values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid)) returning id`,
    [viewer.id, publicMember.id],
  );
  const otherConvoResult = await pool.query(
    `insert into conversations (user_a, user_b)
     values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid)) returning id`,
    [viewer.id, hidden.id],
  );
  const convoId = convoResult.rows[0].id;
  const otherConvoId = otherConvoResult.rows[0].id;
  t.after(async () => {
    await pool.query('delete from conversations where id = any($1::uuid[])', [[convoId, otherConvoId]]);
  });

  const tiedAt = '2026-12-25T12:00:00.000Z';
  const inserted = [];
  for (const body of ['one', 'two', 'three']) {
    const { rows } = await pool.query(
      `insert into messages (conversation_id, sender_id, body, created_at)
       values ($1, $2, $3, $4) returning id`,
      [convoId, viewer.id, body, tiedAt],
    );
    inserted.push(rows[0].id);
  }
  const { rows: otherRows } = await pool.query(
    `insert into messages (conversation_id, sender_id, body, created_at)
     values ($1, $2, 'other conversation', $3) returning id`,
    [otherConvoId, viewer.id, '2026-12-26T12:00:00.000Z'],
  );

  const seen = [];
  let before;
  for (let page = 0; page < 3; page += 1) {
    const query = before ? `?limit=2&before=${before}` : '?limit=2';
    const response = await call(origin, 'GET', `/api/v1/conversations/${convoId}/messages${query}`, { token: viewerToken });
    assert.equal(response.status, 200, JSON.stringify(response.payload));
    seen.push(...response.payload.data.map((m) => m.id));
    before = response.payload.nextBefore;
    if (!before) break;
  }
  assert.equal(seen.length, 3);
  assert.deepEqual(new Set(seen), new Set(inserted));

  const wrongCursor = await call(
    origin,
    'GET',
    `/api/v1/conversations/${convoId}/messages?before=${otherRows[0].id}`,
    { token: viewerToken },
  );
  assert.equal(wrongCursor.status, 400);
  assert.equal(wrongCursor.payload.error.code, 'invalid_cursor');
});

test('conversation summaries only expose connected-only fields to accepted connections', async (t) => {
  const member = await seedUser({ privacy: { shareContactWithConnections: true } });
  const peer = await seedUser({ privacy: { shareContactWithConnections: true } });
  await pool.query(
    `update profiles set linkedin_url = $2, career_goals = array['Mentor others'], phone = $3 where user_id = $1`,
    [peer.id, 'https://linkedin.com/in/peer', '+233 20 000 0000'],
  );
  const memberToken = await signIn(origin, member.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, status, responded_at)
     values ($1, $2, 'accepted', now()) returning id`,
    [member.id, peer.id],
  );
  const { rows: [conversation] } = await pool.query(
    `insert into conversations (user_a, user_b)
     values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid)) returning id`,
    [member.id, peer.id],
  );
  t.after(async () => {
    await pool.query('delete from conversations where id = $1', [conversation.id]);
  });

  const getConversation = async () => {
    const response = await call(origin, 'GET', '/api/v1/conversations', { token: memberToken });
    assert.equal(response.status, 200, JSON.stringify(response.payload));
    const row = response.payload.data.find((c) => c.id === conversation.id);
    assert.ok(row, 'conversation should be listed');
    return row;
  };

  const accepted = await getConversation();
  assert.equal(accepted.with.linkedinUrl, 'https://linkedin.com/in/peer');
  assert.deepEqual(accepted.with.careerGoals, ['Mentor others']);
  assert.equal(accepted.with.email, peer.email);
  assert.equal(accepted.with.phone, '+233 20 000 0000');

  await pool.query("update connections set status = 'cancelled' where id = $1", [connection.id]);
  const cancelled = await getConversation();
  assert.equal(cancelled.with.linkedinUrl, null);
  assert.equal(cancelled.with.careerGoals, undefined);
  assert.equal(cancelled.with.email, undefined);
  assert.equal(cancelled.with.phone, undefined);
});

test('account deletion removes mentorship links and preserves append-only audit history', async () => {
  const member = await seedUser();
  const peer = await seedUser();
  const token = await signIn(origin, member.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, kind, status, responded_at)
     values ($1, $2, 'mentorship', 'accepted', now()) returning id`,
    [member.id, peer.id],
  );
  await pool.query(
    `insert into mentorships (connection_id, mentor_id, mentee_id) values ($1, $2, $3)`,
    [connection.id, member.id, peer.id],
  );
  const { rows: [auditRow] } = await pool.query(
    `insert into audit_log (actor_id, action, entity, entity_id, meta)
     values ($1, 'test.account_action', 'user', $1, '{"note":"keep"}'::jsonb) returning id`,
    [member.id],
  );

  const result = await call(origin, 'DELETE', '/api/v1/me', { token, body: { password } });
  assert.equal(result.status, 204, JSON.stringify(result.payload));
  assert.equal((await pool.query('select 1 from users where id = $1', [member.id])).rowCount, 0);
  assert.equal((await pool.query('select 1 from profiles where user_id = $1', [member.id])).rowCount, 0);
  assert.equal((await pool.query('select 1 from mentorships where connection_id = $1', [connection.id])).rowCount, 0);

  const { rows: [audit] } = await pool.query('select actor_id, action, meta from audit_log where id = $1', [auditRow.id]);
  assert.equal(audit.actor_id, null);
  assert.equal(audit.action, 'test.account_action');
  assert.deepEqual(audit.meta, { note: 'keep' });
  await assert.rejects(
    pool.query("update audit_log set action = 'tampered' where id = $1", [auditRow.id]),
    /append-only/,
  );
  await assert.rejects(pool.query('delete from audit_log where id = $1', [auditRow.id]), /append-only/);
});

test('active admin-posted opportunities are visible to members while inactive admins stay hidden', async (t) => {
  const posterAdmin = await seedUser({ role: 'admin' });
  const posterToken = await signIn(origin, posterAdmin.email);
  const uniqueTitle = `AdminRole${Date.now()}`;
  const created = await call(origin, 'POST', '/api/v1/opportunities', {
    token: posterToken,
    body: { type: 'job', title: uniqueTitle, description: 'Shared by the alumni office.' },
  });
  assert.equal(created.status, 201, JSON.stringify(created.payload));
  const opportunityId = created.payload.opportunity.id;
  t.after(async () => {
    await pool.query('delete from opportunities where id = $1', [opportunityId]);
    await pool.query(
      "update users set verification_status = 'verified', deactivated_at = null where id = $1",
      [posterAdmin.id],
    );
  });

  const list = await call(origin, 'GET', '/api/v1/opportunities?limit=50', { token: viewerToken });
  assert.equal(list.status, 200, JSON.stringify(list.payload));
  assert.ok(list.payload.data.some((o) => o.id === opportunityId));
  const detail = await call(origin, 'GET', `/api/v1/opportunities/${opportunityId}`, { token: viewerToken });
  assert.equal(detail.status, 200, JSON.stringify(detail.payload));
  const searchPath = `/api/v2/search?q=${encodeURIComponent(uniqueTitle)}`;
  const search = await call(origin, 'GET', searchPath, { token: viewerToken });
  assert.equal(search.status, 200, JSON.stringify(search.payload));
  assert.ok(search.payload.data.opportunities.some((o) => o.id === opportunityId));

  await pool.query("update users set verification_status = 'pending' where id = $1", [posterAdmin.id]);
  const hiddenList = await call(origin, 'GET', '/api/v1/opportunities?limit=50', { token: viewerToken });
  assert.ok(!hiddenList.payload.data.some((o) => o.id === opportunityId));
  assert.equal((await call(origin, 'GET', `/api/v1/opportunities/${opportunityId}`, { token: viewerToken })).status, 404);
  const hiddenSearch = await call(origin, 'GET', searchPath, { token: viewerToken });
  assert.equal(hiddenSearch.status, 200);
  assert.equal(hiddenSearch.payload.data.opportunities.length, 0);

  await pool.query(
    "update users set verification_status = 'verified', deactivated_at = now() where id = $1",
    [posterAdmin.id],
  );
  assert.equal((await call(origin, 'GET', `/api/v1/opportunities/${opportunityId}`, { token: viewerToken })).status, 404);
});

test('unverified v2 members are blocked from networking but can manage their own profile', async () => {
  const pending = await seedUser();
  await pool.query("update users set verification_status = 'pending' where id = $1", [pending.id]);
  const token = await signIn(origin, pending.email);
  for (const [method, path, body] of [
    ['GET', '/api/v2/search?q=Test', undefined],
    ['GET', '/api/v2/mentorships', undefined],
    ['GET', '/api/v1/blocks', undefined],
    ['GET', `/api/v1/users/${publicMember.id}`, undefined],
    ['POST', '/api/v1/reports', { targetType: 'user', targetId: publicMember.id, reason: 'spam' }],
    ['POST', `/api/v2/users/${publicMember.id}/skills/Testing/endorse`, {}],
    ['GET', '/api/v2/me/recommendations', undefined],
    ['GET', `/api/v2/users/${publicMember.id}/full`, undefined],
  ]) {
    const response = await call(origin, method, path, { token, body });
    assert.equal(response.status, 403, `${method} ${path}: ${JSON.stringify(response.payload)}`);
    assert.equal(response.payload.error.code, 'not_verified');
  }
  assert.equal((await call(origin, 'GET', '/api/v2/me/settings', { token })).status, 200);
  assert.equal((await call(origin, 'GET', '/api/v2/me/education', { token })).status, 200);
  assert.equal((await call(origin, 'GET', `/api/v1/users/${pending.id}`, { token })).status, 200);
  assert.equal((await call(origin, 'GET', `/api/v2/users/${pending.id}/full`, { token })).status, 200);
});

test('transition approval refuses requests whose account has since changed', async () => {
  const { rows } = await pool.query(
    `insert into alumni_transition_requests (user_id, programme, graduation_year, submitted_role)
     values ($1, 'Computer Science', 2020, 'alumni') returning id`,
    [stale.id],
  );
  await pool.query('update users set deactivated_at = now() where id = $1', [stale.id]);
  const result = await call(origin, 'PATCH', `/api/v2/admin/alumni-transitions/${rows[0].id}`, {
    token: adminToken, body: { decision: 'approve' },
  });
  assert.equal(result.status, 409, JSON.stringify(result.payload));
  assert.equal(result.payload.error.code, 'stale_transition_request');
});

test('blocking a paused mentorship completes it and records the audit atomically', async (t) => {
  const blocker = await seedUser();
  const blockedMember = await seedUser({ role: 'student' });
  const blockerToken = await signIn(origin, blocker.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, kind, status, responded_at)
     values ($1, $2, 'mentorship', 'accepted', now()) returning id`,
    [blocker.id, blockedMember.id],
  );
  const { rows: [mentorship] } = await pool.query(
    `insert into mentorships
       (connection_id, mentor_id, mentee_id, status, paused_at, completion_requested_by)
     values ($1, $2, $3, 'paused', now(), $2) returning id`,
    [connection.id, blocker.id, blockedMember.id],
  );
  t.after(async () => {
    await pool.query('delete from mentorships where id = $1', [mentorship.id]);
    await pool.query('delete from connections where id = $1', [connection.id]);
    await pool.query('delete from blocks where blocker_id = $1 and blocked_id = $2', [blocker.id, blockedMember.id]);
  });

  const result = await call(origin, 'POST', '/api/v1/blocks', {
    token: blockerToken, body: { userId: blockedMember.id },
  });
  assert.equal(result.status, 204, JSON.stringify(result.payload));

  const { rows: [block] } = await pool.query(
    'select 1 from blocks where blocker_id = $1 and blocked_id = $2',
    [blocker.id, blockedMember.id],
  );
  assert.ok(block);
  const { rows: [ended] } = await pool.query(
    `select status, paused_at, completed_at, completion_requested_by
       from mentorships where id = $1`,
    [mentorship.id],
  );
  assert.equal(ended.status, 'completed');
  assert.equal(ended.paused_at, null);
  assert.ok(ended.completed_at);
  assert.equal(ended.completion_requested_by, null);
  const { rows: [cancelled] } = await pool.query(
    'select status, responded_at from connections where id = $1',
    [connection.id],
  );
  assert.equal(cancelled.status, 'cancelled');
  assert.ok(cancelled.responded_at);
  const { rows: [auditRow] } = await pool.query(
    `select meta from audit_log
      where actor_id = $1 and action = 'block.end_mentorship' and entity_id = $2`,
    [blocker.id, blockedMember.id],
  );
  assert.deepEqual(auditRow.meta, { mentorshipIds: [mentorship.id] });

  const listed = await call(origin, 'GET', '/api/v1/blocks', { token: blockerToken });
  assert.equal(listed.status, 200, JSON.stringify(listed.payload));
  assert.ok(listed.payload.data.some((row) => row.id === blockedMember.id && row.firstName === 'Test'));
  assert.equal((await call(origin, 'GET', `/api/v1/users/${blockedMember.id}`, { token: blockerToken })).status, 404);
});

test('blocking rejects hidden, administrator and unknown targets without revealing names', async (t) => {
  const caller = await seedUser();
  const visible = await seedUser();
  const hidden = await seedUser({ privacy: { discoverable: true, networkOnly: true } });
  const relatedHidden = await seedUser({ privacy: { discoverable: true, networkOnly: true } });
  const adminTarget = await seedUser({ role: 'admin' });
  const callerToken = await signIn(origin, caller.email);
  await pool.query(
    `insert into conversations (user_a, user_b)
     values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))`,
    [caller.id, relatedHidden.id],
  );
  t.after(async () => {
    await pool.query('delete from blocks where blocker_id = $1', [caller.id]);
    await pool.query('delete from conversations where user_a = least($1::uuid, $2::uuid) and user_b = greatest($1::uuid, $2::uuid)', [caller.id, relatedHidden.id]);
  });

  assert.equal((await call(origin, 'POST', '/api/v1/blocks', {
    token: callerToken, body: { userId: caller.id },
  })).status, 400);
  for (const targetId of [hidden.id, adminTarget.id, randomUUID()]) {
    const probe = await call(origin, 'POST', '/api/v1/blocks', {
      token: callerToken, body: { userId: targetId },
    });
    assert.equal(probe.status, 404, JSON.stringify(probe.payload));
    assert.equal(probe.payload.error.code, 'not_found');
  }
  const { rows: before } = await pool.query('select 1 from blocks where blocker_id = $1', [caller.id]);
  assert.equal(before.length, 0);

  for (const allowed of [visible, relatedHidden]) {
    const blocked = await call(origin, 'POST', '/api/v1/blocks', {
      token: callerToken, body: { userId: allowed.id },
    });
    assert.equal(blocked.status, 204, JSON.stringify(blocked.payload));
  }
  const listed = await call(origin, 'GET', '/api/v1/blocks', { token: callerToken });
  assert.equal(listed.status, 200);
  const listedIds = listed.payload.data.map((row) => row.id);
  assert.ok(listedIds.includes(visible.id));
  assert.ok(listedIds.includes(relatedHidden.id));
  assert.ok(!listedIds.includes(hidden.id));
  assert.ok(!listedIds.includes(adminTarget.id));

  // Repeating a block stays idempotent.
  assert.equal((await call(origin, 'POST', '/api/v1/blocks', {
    token: callerToken, body: { userId: visible.id },
  })).status, 204);
});

test('connection requests wait for an in-flight block and are rejected after it commits', async (t) => {
  const blocker = await seedUser();
  const requester = await seedUser();
  const requesterToken = await signIn(origin, requester.email);
  t.after(async () => {
    await pool.query('delete from blocks where blocker_id = $1 and blocked_id = $2', [blocker.id, requester.id]);
  });

  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let lockHeld;
  const lockReady = new Promise((resolve) => { lockHeld = resolve; });
  const holder = tx(async (transaction) => {
    await lockUserPair(transaction, blocker.id, requester.id);
    await transaction.run(
      'insert into blocks (blocker_id, blocked_id) values ($1, $2)',
      [blocker.id, requester.id],
    );
    lockHeld();
    await gate;
  });
  await lockReady;
  const request = call(origin, 'POST', '/api/v1/connections', {
    token: requesterToken, body: { recipientId: blocker.id, kind: 'connect' },
  });
  try {
    await waitForAdvisoryWaiter();
  } finally {
    release();
  }
  await holder;
  const result = await request;
  assert.equal(result.status, 404, JSON.stringify(result.payload));
  const { rows } = await pool.query(
    'select 1 from connections where requester_id = $1 and recipient_id = $2',
    [requester.id, blocker.id],
  );
  assert.equal(rows.length, 0);
});

test('direct messages wait for an in-flight block and are rejected after it commits', async (t) => {
  const sender = await seedUser();
  const recipient = await seedUser();
  const senderToken = await signIn(origin, sender.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, status, responded_at)
     values ($1, $2, 'accepted', now()) returning id`,
    [sender.id, recipient.id],
  );
  t.after(async () => {
    await pool.query('delete from blocks where blocker_id = $1 and blocked_id = $2', [recipient.id, sender.id]);
    await pool.query('delete from connections where id = $1', [connection.id]);
  });

  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let lockHeld;
  const lockReady = new Promise((resolve) => { lockHeld = resolve; });
  const holder = tx(async (transaction) => {
    await lockUserPair(transaction, recipient.id, sender.id);
    await transaction.run(
      'insert into blocks (blocker_id, blocked_id) values ($1, $2)',
      [recipient.id, sender.id],
    );
    lockHeld();
    await gate;
  });
  await lockReady;
  const body = `blocked-race-${randomUUID()}`;
  const request = call(origin, 'POST', '/api/v1/messages', {
    token: senderToken, body: { recipientId: recipient.id, body },
  });
  try {
    await waitForAdvisoryWaiter();
  } finally {
    release();
  }
  await holder;
  const result = await request;
  assert.equal(result.status, 404, JSON.stringify(result.payload));
  const { rows: messages } = await pool.query('select 1 from messages where body = $1', [body]);
  assert.equal(messages.length, 0);
  const { rows: notifications } = await pool.query(
    "select 1 from notifications where user_id = $1 and notification_type = 'message' and body = $2",
    [recipient.id, body.slice(0, 180)],
  );
  assert.equal(notifications.length, 0);
});

test('connected endorsements and recommendation requests require a visible connected target', async (t) => {
  const owner = await seedUser();
  const actor = await seedUser();
  const actorToken = await signIn(origin, actor.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, kind, status, responded_at)
     values ($1, $2, 'connect', 'accepted', now()) returning id`,
    [owner.id, actor.id],
  );
  await pool.query("update profiles set skills = array['Testing', 'Second'] where user_id = $1", [owner.id]);
  await pool.query(
    `insert into skill_endorsements (owner_user_id, endorser_user_id, skill)
     values ($1, $2, 'Testing')`,
    [owner.id, actor.id],
  );
  t.after(async () => {
    await pool.query('delete from connections where id = $1', [connection.id]);
    await pool.query('delete from blocks where blocker_id = $1 and blocked_id = $2', [owner.id, actor.id]);
    await pool.query(
      'delete from recommendation_requests where requester_user_id = $1 and author_user_id = $2',
      [actor.id, owner.id],
    );
  });

  const listed = await call(origin, 'GET', `/api/v2/users/${owner.id}/endorsements`, { token: actorToken });
  assert.equal(listed.status, 200, JSON.stringify(listed.payload));
  assert.equal(listed.payload.data[0].skill, 'Testing');

  await pool.query("update users set verification_status = 'pending' where id = $1", [owner.id]);
  assert.equal((await call(origin, 'GET', `/api/v2/users/${owner.id}/endorsements`, {
    token: actorToken,
  })).status, 404);
  const endorsePending = await call(origin, 'POST', `/api/v2/users/${owner.id}/skills/Second/endorse`, {
    token: actorToken, body: {},
  });
  assert.equal(endorsePending.status, 404, JSON.stringify(endorsePending.payload));
  const { rows: hiddenEndorsements } = await pool.query(
    "select 1 from skill_endorsements where owner_user_id = $1 and skill = 'Second'",
    [owner.id],
  );
  assert.equal(hiddenEndorsements.length, 0);

  await pool.query("update users set verification_status = 'verified' where id = $1", [owner.id]);
  await pool.query(
    `update users set privacy = privacy || '{"discoverable": false}'::jsonb where id = $1`,
    [owner.id],
  );
  assert.equal((await call(origin, 'GET', `/api/v2/users/${owner.id}/endorsements`, {
    token: actorToken,
  })).status, 404);
  assert.equal((await call(origin, 'POST', '/api/v2/recommendations/requests', {
    token: actorToken, body: { authorUserId: owner.id },
  })).status, 404);
  await pool.query(
    `update users set privacy = privacy || '{"discoverable": true}'::jsonb where id = $1`,
    [owner.id],
  );

  const recommendation = await call(origin, 'POST', '/api/v2/recommendations/requests', {
    token: actorToken, body: { authorUserId: owner.id },
  });
  assert.equal(recommendation.status, 201, JSON.stringify(recommendation.payload));
  await pool.query('delete from recommendation_requests where id = $1', [recommendation.payload.data.id]);
});

test('endorsement and recommendation writes wait for an in-flight block and are rejected after it commits', async (t) => {
  const owner = await seedUser();
  const actor = await seedUser();
  const actorToken = await signIn(origin, actor.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, kind, status, responded_at)
     values ($1, $2, 'connect', 'accepted', now()) returning id`,
    [owner.id, actor.id],
  );
  await pool.query("update profiles set skills = array['Testing'] where user_id = $1", [owner.id]);
  t.after(async () => {
    await pool.query('delete from connections where id = $1', [connection.id]);
    await pool.query('delete from blocks where blocker_id = $1 and blocked_id = $2', [owner.id, actor.id]);
    await pool.query(
      'delete from recommendation_requests where requester_user_id = $1 and author_user_id = $2',
      [actor.id, owner.id],
    );
  });

  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let lockHeld;
  const lockReady = new Promise((resolve) => { lockHeld = resolve; });
  const holder = tx(async (transaction) => {
    await lockUserPair(transaction, owner.id, actor.id);
    await transaction.run(
      'insert into blocks (blocker_id, blocked_id) values ($1, $2)',
      [owner.id, actor.id],
    );
    lockHeld();
    await gate;
  });
  await lockReady;
  const endorseRequest = call(origin, 'POST', `/api/v2/users/${owner.id}/skills/Testing/endorse`, {
    token: actorToken, body: {},
  });
  const recommendRequest = call(origin, 'POST', '/api/v2/recommendations/requests', {
    token: actorToken, body: { authorUserId: owner.id },
  });
  try {
    await waitForAdvisoryWaiter();
  } finally {
    release();
  }
  await holder;
  const [endorseResult, recommendResult] = await Promise.all([endorseRequest, recommendRequest]);
  assert.equal(endorseResult.status, 404, JSON.stringify(endorseResult.payload));
  assert.equal(recommendResult.status, 404, JSON.stringify(recommendResult.payload));
  const { rows: endorsements } = await pool.query(
    'select 1 from skill_endorsements where owner_user_id = $1 and endorser_user_id = $2',
    [owner.id, actor.id],
  );
  assert.equal(endorsements.length, 0);
  const { rows: recommendations } = await pool.query(
    'select 1 from recommendation_requests where requester_user_id = $1 and author_user_id = $2',
    [actor.id, owner.id],
  );
  assert.equal(recommendations.length, 0);
  const { rows: notifications } = await pool.query(
    "select 1 from notifications where user_id = $1 and notification_type = 'endorsement'",
    [owner.id],
  );
  assert.equal(notifications.length, 0);
});

test('public profile handles exclude endorsements for skills no longer listed', async () => {
  const member = await seedUser();
  const other = await seedUser();
  await pool.query(
    `update users
     set public_profile_indexable = true,
         privacy = privacy || '{"searchEngineIndexing": true, "discoverable": true}'::jsonb
     where id = $1`,
    [member.id],
  );
  await pool.query("update profiles set skills = array['Kept'] where user_id = $1", [member.id]);
  await pool.query(
    `insert into skill_endorsements (owner_user_id, endorser_user_id, skill)
     values ($1, $2, 'Kept'), ($1, $2, 'Removed')`,
    [member.id, other.id],
  );
  const { rows: [row] } = await pool.query('select handle from users where id = $1', [member.id]);
  const result = await call(origin, 'GET', `/api/v2/p/${encodeURIComponent(row.handle)}`);
  assert.equal(result.status, 200, JSON.stringify(result.payload));
  assert.deepEqual(result.payload.data.endorsements.map((e) => e.skill), ['Kept']);
  assert.equal(result.payload.data.endorsements[0].endorsementCount, 1);
});

test('connection lists apply profile visibility and hide pending members', async (t) => {
  const first = await seedUser();
  const second = await seedUser();
  const token = await signIn(origin, first.email);
  const { rows: [connection] } = await pool.query(
    `insert into connections (requester_id, recipient_id, status, responded_at)
     values ($1, $2, 'accepted', now()) returning id`,
    [first.id, second.id],
  );
  t.after(() => pool.query('delete from connections where id = $1', [connection.id]));
  const listIds = async () => {
    const response = await call(origin, 'GET', '/api/v1/connections?status=accepted&limit=50', { token });
    assert.equal(response.status, 200, JSON.stringify(response.payload));
    return response.payload.data.map((row) => row.id);
  };

  assert.ok((await listIds()).includes(connection.id));
  await pool.query("update users set verification_status = 'pending' where id = $1", [second.id]);
  assert.ok(!(await listIds()).includes(connection.id));
  await pool.query("update users set verification_status = 'verified' where id = $1", [second.id]);
  await pool.query(
    `update users set privacy = privacy || '{"discoverable": false}'::jsonb where id = $1`,
    [second.id],
  );
  assert.ok(!(await listIds()).includes(connection.id));
  await pool.query(
    `update users set privacy = privacy || '{"discoverable": true, "networkOnly": true}'::jsonb where id = $1`,
    [second.id],
  );
  assert.ok((await listIds()).includes(connection.id));
});

test('administrator suspensions advance auth epochs on both moderation paths', async (t) => {
  const statusMember = await seedUser();
  const statusToken = await signIn(origin, statusMember.email);
  const suspended = await call(origin, 'PATCH', `/api/v1/admin/users/${statusMember.id}/status`, {
    token: adminToken, body: { status: 'suspended' },
  });
  assert.equal(suspended.status, 200, JSON.stringify(suspended.payload));
  const blocked = await call(origin, 'GET', '/api/v2/me/settings', { token: statusToken });
  assert.equal(blocked.status, 403, JSON.stringify(blocked.payload));
  assert.equal(blocked.payload.error.code, 'account_suspended');
  assert.equal((await call(origin, 'PATCH', `/api/v1/admin/users/${statusMember.id}/status`, {
    token: adminToken, body: { status: 'active' },
  })).status, 200);
  const stale = await call(origin, 'GET', '/api/v2/me/settings', { token: statusToken });
  assert.equal(stale.status, 401, JSON.stringify(stale.payload));
  assert.equal(stale.payload.error.code, 'session_revoked');
  await signIn(origin, statusMember.email);

  const reportMember = await seedUser();
  const reportToken = await signIn(origin, reportMember.email);
  const { rows: [report] } = await pool.query(
    `insert into reports (reporter_id, target_type, target_id, reason)
     values ($1, 'user', $2, 'spam') returning id`,
    [viewer.id, reportMember.id],
  );
  t.after(() => pool.query('delete from reports where id = $1', [report.id]));
  const actioned = await call(origin, 'PATCH', `/api/v1/admin/reports/${report.id}`, {
    token: adminToken, body: { action: 'action', suspendUser: true },
  });
  assert.equal(actioned.status, 200, JSON.stringify(actioned.payload));
  const reportBlocked = await call(origin, 'GET', '/api/v2/me/settings', { token: reportToken });
  assert.equal(reportBlocked.status, 403, JSON.stringify(reportBlocked.payload));
  assert.equal(reportBlocked.payload.error.code, 'account_suspended');
  assert.equal((await call(origin, 'PATCH', `/api/v1/admin/users/${reportMember.id}/status`, {
    token: adminToken, body: { status: 'active' },
  })).status, 200);
  const reportStale = await call(origin, 'GET', '/api/v2/me/settings', { token: reportToken });
  assert.equal(reportStale.status, 401, JSON.stringify(reportStale.payload));
  assert.equal(reportStale.payload.error.code, 'session_revoked');
});

test('opportunity edits wait on the row lock and cannot revive a concurrently hidden post', async (t) => {
  const poster = await seedUser({ role: 'alumni' });
  const token = await signIn(origin, poster.email);
  const created = await call(origin, 'POST', '/api/v1/opportunities', {
    token,
    body: { type: 'job', title: `Original ${Date.now()}`, description: 'Role description' },
  });
  assert.equal(created.status, 201, JSON.stringify(created.payload));
  const opportunityId = created.payload.opportunity.id;
  t.after(() => pool.query('delete from opportunities where id = $1', [opportunityId]));

  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let lockHeld;
  const lockReady = new Promise((resolve) => { lockHeld = resolve; });
  const holder = tx(async (transaction) => {
    const row = await transaction.one('select id from opportunities where id = $1 for update', [opportunityId]);
    assert.ok(row);
    await transaction.run("update opportunities set status = 'hidden' where id = $1", [opportunityId]);
    lockHeld();
    await gate;
  });
  await lockReady;
  const request = call(origin, 'PATCH', `/api/v1/opportunities/${opportunityId}`, {
    token, body: { title: 'Changed title', status: 'active' },
  });
  try {
    await waitForAnyLockWaiter();
  } finally {
    release();
  }
  await holder;
  const result = await request;
  assert.equal(result.status, 403, JSON.stringify(result.payload));
  const { rows: [saved] } = await pool.query(
    'select title, status from opportunities where id = $1',
    [opportunityId],
  );
  assert.equal(saved.title, created.payload.opportunity.title);
  assert.equal(saved.status, 'hidden');
});

test('media uploads serialize quota checks per account', async () => {
  const member = await seedUser();
  const token = await signIn(origin, member.email);
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let lockHeld;
  const lockReady = new Promise((resolve) => { lockHeld = resolve; });
  const holder = tx(async (transaction) => {
    await transaction.run(
      "select pg_advisory_xact_lock(hashtextextended('media-quota:' || $1::text, 0))",
      [member.id],
    );
    lockHeld();
    await gate;
  });
  await lockReady;
  const bytes = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.alloc(24),
  ]);
  const request = fetch(`${origin}/api/v2/media/uploads?altText=Race%20photo`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/png' },
    body: bytes,
  });
  try {
    await waitForAdvisoryWaiter();
  } finally {
    release();
  }
  await holder;
  const response = await request;
  const payload = await response.json();
  assert.equal(response.status, 201, JSON.stringify(payload));
  assert.equal(payload.data.byteSize, bytes.length);
  assert.equal(payload.data.contentType, 'image/png');
  await pool.query('delete from media_assets where owner_user_id = $1', [member.id]);
});

test('group post feeds hide pending, administrative and unverified member authors', async (t) => {
  const member = await seedUser({ role: 'student' });
  const pendingAuthor = await seedUser({ role: 'student' });
  const adminAuthor = await seedUser({ role: 'admin' });
  await pool.query("update users set verification_status = 'pending' where id = $1", [pendingAuthor.id]);
  const groupId = randomUUID();
  const programme = `Moderation ${groupId.slice(0, 8)}`;
  await pool.query(
    `insert into groups (id, name, programme, graduation_year) values ($1, $2, $3, 2020)`,
    [groupId, `Batch ${programme}`, programme],
  );
  await pool.query(
    `insert into group_members (group_id, user_id) values ($1, $2), ($1, $3), ($1, $4)`,
    [groupId, member.id, pendingAuthor.id, adminAuthor.id],
  );
  await pool.query(
    `insert into group_posts (group_id, author_id, body)
     values ($1, $2, 'visible post'), ($1, $3, 'pending post'), ($1, $4, 'admin post')`,
    [groupId, member.id, pendingAuthor.id, adminAuthor.id],
  );
  t.after(() => pool.query('delete from groups where id = $1', [groupId]));
  const token = await signIn(origin, member.email);
  const result = await call(origin, 'GET', `/api/v1/groups/${groupId}/posts?limit=20`, { token });
  assert.equal(result.status, 200, JSON.stringify(result.payload));
  assert.deepEqual(result.payload.data.map((post) => post.body), ['visible post']);
});
