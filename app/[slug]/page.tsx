import { previewFile, mediaPath } from '@/lib/chatImage';
import { site } from '@/lib/site';
import { cache } from 'react';
import { DEFAULT_PHOTO } from '@/lib/sample';
import { notFound } from 'next/navigation';
import { getSupabase } from '@/lib/supabase';
import InvitationTemplate from '@/components/InvitationTemplate';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
};

const loadInvitation = cache(async (slug: string) => {
  const { data, error } = await getSupabase().from('invitations')
    .select('id,status,config').eq('slug', slug).maybeSingle();
  if (error) throw new Error('Undangan gagal dimuat');
  return data;
});


function publicPhoto(value?: string) {
  if (!value || !URL.canParse(value)) return;
  const url = new URL(value);
  if (url.protocol === 'https:' && !url.username && !url.password &&
      url.origin === new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin &&
      url.pathname.startsWith('/storage/v1/object/public/media/')) return url.href;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await loadInvitation(slug);
  if (invitation?.status !== 'active') {
    return { title: 'Undangan Prabu', robots: { index: false } };
  }

  const cfg = invitation.config;
  const names = [cfg.groomName, cfg.brideName].filter(Boolean).join(' & ');
  const title = 'Undangan Pernikahan ' + names;
  // The editor stores a local calendar date. Avoid shifting it across time zones.
  const date = new Date(String(cfg.eventDate).slice(0, 10) + 'T00:00:00Z');
  const day = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('id-ID', {
    dateStyle: 'full', timeZone: 'UTC',
  });
  const description = [day, 'Kami mengundang Anda untuk hadir dan memberikan doa restu di hari bahagia kami.'].filter(Boolean).join(' · ');
  const artwork: Record<string,[string,number,number]> = {
    kemuning:['kemuning/cover',627,627],
    batak:['batak',627,1254], sunda:['sunda',627,1254],
    musi:['musi',900,1279], joglo:['taman',720,1151],
  };
  const [art,width,height] = Object.hasOwn(artwork,cfg.theme)
    ? artwork[cfg.theme] : ['undangan',720,900];
  const preview = publicPhoto(cfg.sharePhotoUrl);
  const photo = cfg.coverPhoto && cfg.coverPhoto !== DEFAULT_PHOTO
    ? preview ?? publicPhoto(cfg.coverPhoto) : undefined;
  const file = photo ? new URL(photo).pathname.slice(mediaPath.length) : '';
  const local = previewFile.test(file);
  const image = local ? site+'/preview/'+file : photo || site+'/'+art+'.jpg';
  const dimensions = !photo ? {width,height} :
    preview && cfg.shareSquare ? {width:600,height:600} : {};
  return {
    title, description,
    openGraph: {
      title, description, type: 'website', locale: 'id_ID', siteName: 'Undangan Prabu',
      url: site + '/' + encodeURIComponent(slug),
      images: [{ url: image, secureUrl:image, alt: title, ...dimensions, type:local || !photo ? "image/jpeg" : undefined }],
    },
  };
}

export default async function PublicInvitationPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { to } = await searchParams;
  const supabase = getSupabase();

  const invitation = await loadInvitation(slug);

  if (!invitation) {
    notFound();
  }

  if (invitation.status !== 'active') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50">
        <h1 className="text-xl font-bold text-slate-800">Undangan Belum Aktif</h1>
        <p className="text-sm text-slate-500 mt-2">
          Undangan ini sedang menunggu penyelesaian pembayaran oleh pembuatnya.
        </p>
      </div>
    );
  }

  const { data: rsvps } = await supabase
    .from('rsvps')
    .select('*')
    .eq('invitation_id', invitation.id)
    .order('created_at', { ascending: false });

  return (
    <InvitationTemplate
      invitationId={invitation.id}
      config={invitation.config}
      guestName={to || 'Bapak/Ibu/Saudara/i'}
      initialRsvps={rsvps || []}
    />
  );
}