begin;
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
revoke all on public.invitations,public.rsvps from public,anon;
revoke insert,update,delete,truncate on public.rsvps from authenticated;
grant select on public.invitations,public.rsvps to authenticated;
drop policy if exists prabu_private_invites on public.invitations;
create policy prabu_private_invites on public.invitations as restrictive for select
 to anon,authenticated using (owner_id=(select auth.uid()));
drop policy if exists prabu_private_replies on public.rsvps;
create policy prabu_private_replies on public.rsvps as restrictive for select
 to anon,authenticated using (exists(select 1 from public.invitations i
 where i.id=rsvps.invitation_id and i.owner_id=(select auth.uid())));
notify pgrst,'reload schema';
commit;
