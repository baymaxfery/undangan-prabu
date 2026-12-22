-- Keep the older past-event RPCs available to existing dashboards.
create function public.list_active_invitations()
returns table(id uuid, slug text, couple text, event_day text, revision text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_invitation_admin() then raise insufficient_privilege; end if;
  return query
    select i.id, i.slug, concat_ws(' & ',i.config->>'groomName',i.config->>'brideName'),
           left(i.config->>'eventDate',10), i.xmin::text
    from public.invitations i where i.status='active'
    order by i.created_at desc, i.id;
end $$;

create function public.delete_active_invitation(p_id uuid,p_slug text,p_revision text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_invitation_admin() then raise insufficient_privilege; end if;
  delete from public.invitations i
    where i.id=p_id and i.slug=p_slug and i.status='active' and i.xmin::text=p_revision;
  return found;
end $$;

revoke all on function public.list_active_invitations(), public.delete_active_invitation(uuid,text,text)
  from public, anon, authenticated;
grant execute on function public.list_active_invitations(), public.delete_active_invitation(uuid,text,text)
  to authenticated;
