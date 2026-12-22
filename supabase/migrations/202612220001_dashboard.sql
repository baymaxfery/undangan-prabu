begin;
alter table public.invitations add column owner_id uuid references auth.users(id) on delete set null;
create index invitations_owner on public.invitations(owner_id);
create unique index if not exists invitations_slug_dashboard on public.invitations(slug);
alter table public.invitations enable row level security;
revoke insert, update, delete, truncate on public.invitations from public, anon, authenticated;
grant select on public.invitations to authenticated;
grant insert(slug,status,config,owner_id), update(config) on public.invitations to authenticated;
create policy own_read on public.invitations for select to authenticated using (owner_id = (select auth.uid()));
create policy own_insert on public.invitations for insert to authenticated with check (owner_id = (select auth.uid()));
create policy enforce_insert on public.invitations as restrictive for insert with check
 (owner_id = (select auth.uid()) and status='active' and slug ~ '^[a-z0-9-]+$' and slug not in ('dashboard','editor','api','admin','login'));
create policy own_update on public.invitations for update to authenticated using (owner_id = (select auth.uid()));
create policy enforce_update on public.invitations as restrictive for update using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.rsvps to authenticated;
create policy own_responses on public.rsvps for select to authenticated using
 (exists(select 1 from public.invitations i where i.id=invitation_id and i.owner_id=(select auth.uid())));
create table public.invitation_guests (
 id uuid primary key default gen_random_uuid(),
 slug text not null references public.invitations(slug) on delete cascade,
 name text not null check(length(trim(name)) between 1 and 100),
 phone text not null default '' check(phone='' or phone ~ '^[1-9][0-9]{7,14}$')
);
create index guests_slug on public.invitation_guests(slug);
alter table public.invitation_guests enable row level security;
revoke all on public.invitation_guests from public, anon, authenticated;
grant select, insert, update(name,phone), delete on public.invitation_guests to authenticated;
create policy manage_guests on public.invitation_guests to authenticated using
 (exists(select 1 from public.invitations i where i.slug=invitation_guests.slug and i.owner_id=(select auth.uid())));
commit;
