import type { Metadata } from 'next';
import { brand, site } from '@/lib/site';
import LandingPage from './LandingPage';

const title = 'Undangan Prabu | Buat Undangan Pernikahan Digital';
const description = 'Pilih tema undangan pernikahan, tambahkan foto dan musik, lalu bagikan lewat WhatsApp. Kelola daftar tamu dan pantau konfirmasi kehadiran di satu tempat.';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: site },
  robots: { index: true, follow: true },
  openGraph: {
    title, description, siteName: brand, url: site, locale: 'id_ID', type: 'website',
    images: [{ url: site + '/undangan.jpg', width: 720, height: 900, alt: 'Ilustrasi pengantin Undangan Prabu' }],
  },
};

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: brand, url: site, inLanguage: 'id-ID', publisher: { '@id': site + '/#brand' } },
    { '@type': 'Organization', '@id': site + '/#brand', name: brand, url: site, logo: site + '/logo-prabu.png' },
  ],
};

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <LandingPage />
  </>;
}
