import { Router } from 'express';
import { db } from '../../db.js';
import { authenticate, requireVerifiedUnlessSelf } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { notFound } from '../../utils/errors.js';
import { asyncHandler } from '../../utils/http.js';
import { idParam } from '../../utils/schemas.js';
import { CONN_LATERAL, NOT_BLOCKED, PROFILE_COLS, USER_COLS, profileVisibleTo } from '../shared/sql.js';
import { connectionState, toPublicProfile } from '../shared/serializers.js';
import { scheduleProfileView } from '../v2/analytics/analytics.service.js';

export const usersRoutes = Router();
usersRoutes.use(authenticate);

// Another person's profile, filtered by their privacy settings.
usersRoutes.get('/:id', validate({ params: idParam }), requireVerifiedUnlessSelf, asyncHandler(async (req, res) => {
  const me = req.user;
  const row = await db.one(
    `select ${USER_COLS}, ${PROFILE_COLS}, u.status, u.deactivated_at,
            conn.id as connection_id, conn.status as connection_status, conn.requester_id as connection_requester_id
       from users u
       join profiles p on p.user_id = u.id
       ${CONN_LATERAL('$1', 'u.id')}
      where u.id = $2 and ${NOT_BLOCKED('$1', 'u.id')}`,
    [me.id, req.valid.params.id],
  );

  const isSelf = row?.id === me.id;
  const isAdmin = me.role === 'admin';
  const connected = row?.connectionStatus === 'accepted';
  if (!profileVisibleTo(row, me, connected, { admin: isAdmin })) throw notFound("We couldn't find this person.");

  scheduleProfileView(res, row.id, me.id);
  res.json({
    user: { ...toPublicProfile(row, { viewer: me, connected }), connection: isSelf ? null : connectionState(me.id, row) },
  });
}));
