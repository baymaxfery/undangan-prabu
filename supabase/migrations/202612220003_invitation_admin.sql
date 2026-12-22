create schema if not exists prabu_private;
revoke all on schema prabu_private from public, anon, authenticated;
create table prabu_private.invitation_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table prabu_private.invitation_admins enable row level security;
revoke all on prabu_private.invitation_admins from public, anon, authenticated;

create function public.is_invitation_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select from prabu_private.invitation_admins where user_id = auth.uid())
$$;

-- Unknown or malformed dates never qualify for deletion.
create function prabu_private.past_event(value text) returns date
language plpgsql stable set search_path = '' as $$
declare d date;
begin
  if value ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}(T|$)' then
    d := left(value,10)::date;
    if d < (now() at time zone 'Asia/Jakarta')::date then return d; end if;
  end if;
  return null;
exception when data_exception then return null;
end $$;

create function public.list_past_invitations()
returns table(id uuid, slug text, couple text, event_day date, revision text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_invitation_admin() then raise insufficient_privilege; end if;
  return query
    select i.id,i.slug,concat_ws(' & ',i.config->>'groomName',i.config->>'brideName'),
           prabu_private.past_event(i.config->>'eventDate'),i.xmin::text
    from public.invitations i
    where prabu_private.past_event(i.config->>'eventDate') is not null
    order by 4,i.slug;
end $$;

create function public.delete_past_invitation(p_id uuid,p_slug text,p_revision text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_invitation_admin() then raise insufficient_privilege; end if;
  delete from public.invitations i
  where i.id=p_id and i.slug=p_slug and i.xmin::text=p_revision
    and prabu_private.past_event(i.config->>'eventDate') is not null;
  return found;
end $$;

revoke all on function public.is_invitation_admin(),public.list_past_invitations(),
 public.delete_past_invitation(uuid,text,text) from public, anon, authenticated;
grant execute on function public.is_invitation_admin(),public.list_past_invitations(),
 public.delete_past_invitation(uuid,text,text) to authenticated;
