import { PAIR_MATCH } from './sql.js';

export const activeConnection = (d, a, b) =>
  d.one(
    `select c.id, c.requester_id, c.recipient_id, c.status, c.kind from connections c
      where ${PAIR_MATCH('$1', '$2')} and c.status in ('pending', 'accepted') limit 1`,
    [a, b],
  );

export const isConnected = async (d, a, b) =>
  Boolean(await d.one(
    `select 1 as ok from connections c where ${PAIR_MATCH('$1', '$2')} and c.status = 'accepted' limit 1`,
    [a, b],
  ));

export const isBlocked = async (d, a, b) =>
  Boolean(await d.one(
    `select 1 as ok from blocks where (blocker_id = $1 and blocked_id = $2) or (blocker_id = $2 and blocked_id = $1) limit 1`,
    [a, b],
  ));

/**
 * End any active or paused mentorship between two people. Clearing paused_at is
 * required by the mentorship state constraint when a paused one is completed.
 */
export const endMentorships = (d, a, b) =>
  d.all(
    `update mentorships set status = 'completed', paused_at = null, completed_at = now(),
            completion_requested_by = null, updated_at = now()
      where status in ('active', 'paused')
        and ((mentor_id = $1 and mentee_id = $2) or (mentor_id = $2 and mentee_id = $1))
      returning id`,
    [a, b],
  );

/**
 * Serialize mutations involving a pair of users inside a transaction. This
 * prevents a concurrent connection request, acceptance, or message from
 * escaping a block (or a block from racing an in-flight social action).
 */
export const lockUserPair = (d, a, b) =>
  d.run(
    `select pg_advisory_xact_lock(
       hashtextextended(
         least($1::uuid, $2::uuid)::text || ':' || greatest($1::uuid, $2::uuid)::text,
         0
       )
     )`,
    [a, b],
  );
