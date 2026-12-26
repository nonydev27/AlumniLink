-- Account deletion needs the ON DELETE SET NULL foreign-key actions on append-only
-- audit tables to succeed without erasing any audit record. Allow only the
-- narrow update that clears actor_id; every other mutation remains forbidden.

create or replace function forbid_audit_log_mutation() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE'
     and old.actor_id is not null
     and new.actor_id is null
     and (to_jsonb(new) - 'actor_id') = (to_jsonb(old) - 'actor_id') then
    return new;
  end if;
  raise exception 'audit_log is append-only';
end;
$$;

create or replace function prevent_institution_domain_audit_mutation() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE'
     and old.actor_id is not null
     and new.actor_id is null
     and (to_jsonb(new) - 'actor_id') = (to_jsonb(old) - 'actor_id') then
    return new;
  end if;
  raise exception 'institution domain audit records are append-only';
end;
$$;
