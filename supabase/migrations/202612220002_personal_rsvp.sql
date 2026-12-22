-- The guest UUID stays private. Only the unrelated public response ID appears in rsvps.
alter table public.invitation_guests add column response_id uuid unique references public.rsvps(id) on delete set null;
revoke insert on public.invitation_guests from authenticated;
grant insert(slug,name,phone) on public.invitation_guests to authenticated;

create function public.reply_to_guest(p_guest uuid,p_invitation uuid,p_attendance text,p_message text)
returns public.rsvps language plpgsql security definer set search_path='' as $$
declare
  guest public.invitation_guests;
  reply public.rsvps;
begin
  if p_attendance is null or p_attendance not in ('hadir','tidak_hadir')
     or p_message is null or length(trim(p_message)) not between 1 and 2000 then
    raise exception 'Jawaban tidak valid';
  end if;
  select g.* into strict guest from public.invitation_guests g
    join public.invitations i on i.slug=g.slug
    where g.id=p_guest and i.id=p_invitation and i.status='active'
      and i.config->>'showRsvp'='true' for update of g;
  if guest.response_id is null then
    insert into public.rsvps(invitation_id,guest_name,attendance,message)
      values(p_invitation,guest.name,p_attendance,trim(p_message)) returning * into reply;
    update public.invitation_guests set response_id=reply.id where id=guest.id;
  else
    update public.rsvps set guest_name=guest.name,attendance=p_attendance,message=trim(p_message),created_at=now()
      where id=guest.response_id and invitation_id=p_invitation returning * into strict reply;
  end if;
  return reply;
end $$;
revoke all on function public.reply_to_guest(uuid,uuid,text,text) from public;
grant execute on function public.reply_to_guest(uuid,uuid,text,text) to anon,authenticated;
