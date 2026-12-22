import type { InvitationConfig } from '@/components/InvitationTemplate';

export const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80';

export const DEFAULT_GALLERY = [
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=500&q=80',
];

export const sample: Omit<InvitationConfig,'theme'> = {
    font: 'font-script',
    groomName: 'Andi Pratama',
    groomParents: 'Putra dari Bpk. Hendra & Ibu Dewi',
    brideName: 'Sinta Maharani',
    brideParents: 'Putri dari Bpk. Santoso & Ibu Rina',
    eventDate: '',
    eventLocation: 'Masjid Agung Al-Azhar, Jakarta',
    showResepsi: true,
    resepsiTime: '11:00 - 14:00 WIB',
    resepsiLocation: 'Grand Ballroom Hotel Mulia, Jakarta',
    quote:
      'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup agar kamu merasa tenteram.',
    coverPhoto: DEFAULT_PHOTO,
    showGallery: true,
    galleryPhotos: DEFAULT_GALLERY,
    showStory: true,
    story1Title: '2022 • Pertama Bertemu',
    story1Desc: 'Berawal dari pertemuan singkat di acara seminar kampus, kami mulai bertukar cerita.',
    story2Title: '2025 • Momen Lamaran',
    story2Desc: 'Setelah 3 tahun bersama, kami memantapkan hati melangkah ke jenjang pernikahan.',
    showMusic: true,
    musicMode: 'builtin',
    musicUrl: '',
    showRsvp: true,
    showGift: false,
    bankName: '',
    bankNo: '',
    bankOwner: '',
};

// Sunday at least twelve weeks from today, using the Jakarta calendar.
export function nextDemoDate(now = Date.now()) {
  const day = new Date(now + 7 * 3600000);
  day.setUTCDate(day.getUTCDate()+84+(7-day.getUTCDay())%7);
  return day.toISOString().slice(0,10)+'T09:00';
}
