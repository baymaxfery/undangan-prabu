import AdatMotion from './AdatMotion';
import { useState } from 'react';
import Image from 'next/image';
import MapLink from './MapLink';
import type { InvitationConfig } from './InvitationTemplate';
import { RoyalAtmosphere } from './RoyalScene';
import './chapters.css';

function Album({ photos }: { photos:string[] }) {
  const [page, setPage] = useState(0);
  const index = page % photos.length;
  return <section className="kenangan">
    <h3>Galeri Kenangan</h3>
    <figure key={photos[index] + index}>
      <Image unoptimized src={photos[index]} width={600} height={740} alt={`Foto pernikahan ${index+1}`} />
      <figcaption aria-live="polite">{String(index+1).padStart(2,'0')}　/　{String(photos.length).padStart(2,'0')}</figcaption>
    </figure>
    {photos.length > 1 && <nav aria-label="Galeri foto">
      <button type="button" aria-label="Foto sebelumnya" onClick={()=>setPage((index+photos.length-1)%photos.length)}>←</button>
      {photos.map((src,i)=><button type="button" key={i} aria-label={`Lihat foto ${i+1}`} aria-pressed={i===index} onClick={()=>setPage(i)}>
        <Image unoptimized src={src} alt="" width={48} height={48}/>
      </button>)}
      <button type="button" aria-label="Foto berikutnya" onClick={()=>setPage((index+1)%photos.length)}>→</button>
    </nav>}
  </section>;
}

export default function RoyalChapters({config:c,date,countdown}: {
  config: InvitationConfig; date:string; countdown:Record<'d'|'h'|'m'|'s',string>;
}) {
  const time = c.eventDate?.match(/T(\d\d:\d\d)/)?.[1];
  return <div className="bab">
    <section className="pengantin">
      <small>Kedua mempelai</small>
      {(['groom','bride'] as const).map(role=>{
        const photo = c[`${role}Photo`] || (c.theme==='kemuning' ? `/kemuning/${role}.jpg` : undefined);
        const name = c[`${role}Name`];
        return <div key={role}>
          {role==='bride' && <em>&amp;</em>}
          {photo || c.theme==='musi'
            ? <Image className={photo?'custom':role} unoptimized src={photo||'/musi-pair.webp'} width={360} height={450} alt={name}/>
            : <span className="initial" aria-hidden="true">{name?.trim().charAt(0)}</span>}
          <h3>{name}</h3><p>{c[`${role}Parents`]}</p>
        </div>
      })}
    </section>
    <section className="janji">
      {c.quote && <blockquote>{c.quote}</blockquote>}
      <small>Menuju hari bahagia</small>
      <div className="jam">{[countdown.d,countdown.h,countdown.m,countdown.s].map((value,i)=>
        <div key={i}><strong key={value}>{value}</strong>{['Hari','Jam','Menit','Detik'][i]}</div>)}</div>
      <div className="agenda">
        <small>{date}</small>
        <h3>Akad / Pemberkatan</h3>
        {time && <b>{time}</b>}
        <p>{c.eventLocation}</p><MapLink address={c.eventLocation}/>
        {c.showResepsi && <><hr/><h3>Resepsi</h3><b>{c.resepsiTime}</b><p>{c.resepsiLocation}</p><MapLink address={c.resepsiLocation}/></>}
      </div>
    </section>
    {c.showStory && <section className="kisah">
      <h3>{c.theme==='kai'?'Perjalanan Kita':'Cerita Cinta'}</h3>
      {[[c.story1Title,c.story1Desc],[c.story2Title,c.story2Desc]].map(([title,desc],i)=>
        <article key={i}><em>0{i+1}</em><h4>{title}</h4><p>{desc}</p></article>)}
    </section>}
    {c.showGallery && !!c.galleryPhotos?.length && <Album photos={c.galleryPhotos}/>}
  </div>;
}

export function RoyalFarewell({names}:{names:string}) {
  return <footer className="pamit"><RoyalAtmosphere/><AdatMotion theme="flowers"/><small>Terima kasih atas doa restu Anda</small>
    <h3>{names}</h3><p>Undangan Prabu Digital</p></footer>;
}
