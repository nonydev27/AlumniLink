import { clean } from '../../utils/text.js';

/**
 * Makes sure the "<programme> - Class of <year>" group exists, that the user belongs
 * to it, and that they belong to no other batch group. Idempotent.
 */
export async function ensureBatchGroup(d, userId, programme, year) {
  const prog = clean(programme);
  if (!prog || !year) return;
  await d.run(
    `insert into groups (kind, name, programme, graduation_year) values ('batch', $1, $2, $3) on conflict do nothing`,
    [`${prog} \u2013 Class of ${year}`, prog, year],
  );
  await d.run(
    `insert into group_members (group_id, user_id)
       select g.id, $1 from groups g where lower(g.programme) = lower($2) and g.graduation_year = $3
     on conflict do nothing`,
    [userId, prog, year],
  );
  await d.run(
    `delete from group_members gm using groups g
      where gm.user_id = $1 and g.id = gm.group_id and g.kind = 'batch'
        and (lower(g.programme) <> lower($2) or g.graduation_year <> $3)`,
    [userId, prog, year],
  );
}
