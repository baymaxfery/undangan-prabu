begin;
create or replace function public.read_public_invitation(p_slug text)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',i.id,'status',i.status,'config',(
   select coalesce(jsonb_object_agg(k,v),'{}'::jsonb)
   from jsonb_each(i.config::jsonb) as field(k,v)
   where k in ('theme','font','groomName','groomParents','brideName','brideParents',
    'eventDate','eventLocation','showResepsi','quote','coverPhoto','useIllustration',
    'groomPhoto','bridePhoto','sharePhotoUrl','chatPhoto','chatTitle','chatDescription',
    'shareSquare','showGallery','showStory','showMusic','showRsvp','showGift')
    or (k in ('resepsiTime','resepsiLocation') and i.config::jsonb->'showResepsi'='true'::jsonb)
    or (k in ('bankName','bankNo','bankOwner') and i.config::jsonb->'showGift'='true'::jsonb)
    or (k='galleryPhotos' and i.config::jsonb->'showGallery'='true'::jsonb)
    or (k in ('story1Title','story1Desc','story2Title','story2Desc') and i.config::jsonb->'showStory'='true'::jsonb)
    or (k in ('musicMode','musicUrl') and i.config::jsonb->'showMusic'='true'::jsonb)
 ))
 from public.invitations i where i.slug=p_slug and i.status='active'
$$;
create or replace function public.submit_public_rsvp(p_invitation uuid,p_name text,p_attendance text,p_message text)
returns public.rsvps language plpgsql security definer set search_path='' as $$
declare reply public.rsvps;
begin
 if coalesce(length(trim(p_name)),0) not between 1 and 100
 or coalesce(length(trim(p_message)),0) not between 1 and 2000
 or coalesce(p_attendance,'') not in ('hadir','tidak_hadir')
 or not exists(select 1 from public.invitations i where i.id=p_invitation
 and i.status='active' and i.config::jsonb->'showRsvp'='true'::jsonb)
 then raise exception 'Jawaban tidak valid'; end if;
 insert into public.rsvps(invitation_id,guest_name,attendance,message)
 values(p_invitation,trim(p_name),p_attendance,trim(p_message)) returning * into reply;
 return reply;
end $$;
revoke all on function public.read_public_invitation(text),public.submit_public_rsvp(uuid,text,text,text) from public;
grant execute on function public.read_public_invitation(text),public.submit_public_rsvp(uuid,text,text,text) to anon,authenticated;
notify pgrst,'reload schema';
commit;
