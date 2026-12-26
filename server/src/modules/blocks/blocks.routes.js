import { Router } from 'express';
import { z } from 'zod';
import { db, tx } from '../../db.js';
import { authenticate, requireRole, requireVerified } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { badRequest, notFound } from '../../utils/errors.js';
import { asyncHandler } from '../../utils/http.js';
import { userIdParam } from '../../utils/schemas.js';
import { lockUserPair } from '../shared/relations.js';
import { audit } from '../shared/audit.js';
import { CONN_LATERAL, PAIR_MATCH, VISIBLE_PROFILE } from '../shared/sql.js';

export const blocksRoutes = Router();
blocksRoutes.use(authenticate, requireRole('student', 'alumni'), requireVerified);

blocksRoutes.get('/', asyncHandler(async (req, res) => {
  const rows = await db.all(
    `select u.id, u.first_name, u.last_name, b.created_at
       from blocks b join users u on u.id = b.blocked_id where b.blocker_id = $1 order by b.created_at desc`,
    [req.user.id],
  );
  res.json({ data: rows });
}));

// Blocking is destructive: it ends any connection and hides both people from each other everywhere.
blocksRoutes.post('/', validate({ body: z.object({ userId: z.string().uuid() }) }), asyncHandler(async (req, res) => {
  const { userId } = req.valid.body;
  if (userId === req.user.id) throw badRequest("You can't block yourself.");
  await tx(async (t) => {
    await lockUserPair(t, req.user.id, userId);
    // Only visible members or people the blocker already has a relationship with
    // are valid targets. Unrelated hidden, administrator, and unknown IDs stay
    // indistinguishable so blocking cannot probe accounts or reveal names via GET /blocks.
    const target = await t.one(
      `select 1 as ok
         from users u
         ${CONN_LATERAL('$1', 'u.id')}
        where u.id = $2
          and u.role in ('student', 'alumni')
          and (
            ${VISIBLE_PROFILE('u.id', '$1', 'conn')}
            or exists (select 1 from blocks own where own.blocker_id = $1 and own.blocked_id = u.id)
            or exists (select 1 from connections c where ${PAIR_MATCH('$1', 'u.id')})
            or exists (select 1 from conversations cv
                        where cv.user_a = least($1::uuid, u.id)
                          and cv.user_b = greatest($1::uuid, u.id))
            or exists (select 1 from group_posts gp
                         join group_members mine on mine.group_id = gp.group_id
                        where mine.user_id = $1 and gp.author_id = u.id
                          and gp.status in ('visible', 'deleted'))
          )`,
      [req.user.id, userId],
    );
    if (!target) throw notFound("We couldn't find this person.");

    await t.run('insert into blocks (blocker_id, blocked_id) values ($1, $2) on conflict do nothing', [req.user.id, userId]);
    await t.run(
      `update connections c set status = 'cancelled', responded_at = now()
        where ${PAIR_MATCH('$1', '$2')} and c.status in ('pending', 'accepted')`,
      [req.user.id, userId],
    );
    // A block ends an active or paused mentorship; unblocking never restores it.
    // Clearing paused_at is required by the mentorship state constraint when a
    // paused relationship is moved to completed.
    const ended = await t.all(
      `update mentorships set status = 'completed', paused_at = null, completed_at = now(),
              completion_requested_by = null, updated_at = now()
        where status in ('active', 'paused')
          and ((mentor_id = $1 and mentee_id = $2) or (mentor_id = $2 and mentee_id = $1))
        returning id`,
      [req.user.id, userId],
    );
    if (ended.length) {
      await audit(t, req.user.id, 'block.end_mentorship', 'block', userId, { mentorshipIds: ended.map((m) => m.id) });
    }
  });
  res.status(204).end();
}));

blocksRoutes.delete('/:userId', validate({ params: userIdParam }), asyncHandler(async (req, res) => {
  await tx(async (t) => {
    await lockUserPair(t, req.user.id, req.valid.params.userId);
    await t.run('delete from blocks where blocker_id = $1 and blocked_id = $2', [req.user.id, req.valid.params.userId]);
  });
  res.status(204).end();
}));
