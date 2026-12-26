'use client';

import {textileIds,textiles} from '@/lib/royal';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import InvitationTemplate, { THEMES, type InvitationConfig } from '@/components/InvitationTemplate';
import { RoyalAtmosphere } from '@/components/RoyalScene';
import { nextDemoDate, sample, DEFAULT_GALLERY, DEFAULT_PHOTO } from '@/lib/sample';
import HomeAccount from '@/components/HomeAccount';
import './home.css';

type Theme = InvitationConfig['theme'];
const collection: {id:Theme; name:string; art:string; group:string}[] = [
  ...textileIds.map(id=>({id,name:textiles[id].name,art:textiles[id].art,group:'Tradisional'})),
  {id:'kai',name:'Satu Tujuan',art:'/kai/peron.jpg',group:'Profesi'},
  {id:'prabumulih',name:'Puspa Prabumulih',art:'/prabumulih/fajar.jpg',group:'Tradisional'},
  {id:'kemuning',name:'Kemuning',art:'/kemuning/cover.jpg',group:'Natural'},
  {id:'batak',name:'Ulos Toba',art:'/batak.jpg',group:'Tradisional'},
  {id:'sunda',name:'Sekar Sunda',art:'/sunda.jpg',group:'Tradisional'},
  {id:'musi',name:'Senja Musi',art:'/musi.jpg',group:'Tradisional'},
  {id:'royal',name:'Royal Javanese',art:'/pendopo.webp',group:'Tradisional'},
  {id:'joglo',name:'Taman Joglo',art:'/joglo.webp',group:'Tradisional'},
  {id:'sage',name:'Minimalist Sage',art:DEFAULT_GALLERY[2],group:'Natural'},
  {id:'gold',name:'Classic Gold',art:DEFAULT_PHOTO,group:'Klasik'},
  {id:'garden',name:'Garden',art:DEFAULT_GALLERY[1],group:'Natural'},
  {id:'rose',name:'Romantic Rose',art:DEFAULT_GALLERY[0],group:'Klasik'},
  {id:'dark',name:'Luxury Dark',art:DEFAULT_GALLERY[3],group:'Klasik'},
];
const questions = [
  ['Kapan undangan bisa dibagikan?', 'Setelah undangan berhasil disimpan, tautannya langsung bisa dibuka. Cek dulu nama, waktu, dan lokasi sebelum membagikannya.'],
  ['Bagaimana cara menyapa setiap tamu dengan namanya?', 'Setelah membuat undangan, masukkan nama tamu di kolom tautan, lalu salin dan kirim lewat WhatsApp. Ulangi untuk tamu berikutnya.'],
  ['Bisa pakai musik dan foto sendiri?', 'Bisa. Unggah foto sampul dan album di editor. Di bagian Musik, pilih lagu MP3 sendiri atau gunakan melodi bawaan. Demo di sini tanpa suara.'],
  ['Apakah tamu perlu memasang aplikasi?', 'Cukup buka tautan di browser HP atau komputer. Tamu bisa mengirim ucapan dan konfirmasi kehadiran jika fitur RSVP diaktifkan.'],
];
const admin='https://wa.me/6282282948311?text=Halo%20Admin%20UndanganPrabu%2C%20saya%20ingin%20bertanya%20tentang%20undangan.';
const editor=(id:Theme)=>'/editor?theme='+id;

function Arrow(){
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 13 13 3M4 3h9v9"/></svg>;
}

function Brand(){
  return <a className="signature" href="#awal"><span aria-hidden="true"/>Undangan<b>Prabu</b></a>;
}

export default function LandingPage(){
  const dialog=useRef<HTMLDialogElement>(null);
  const [date,setDate]=useState('');
  useEffect(()=>{
    const timer=setTimeout(()=>setDate(nextDemoDate()),0);
    return ()=>clearTimeout(timer);
  },[]);
  const label=date.slice(0,10).split('-').reverse().join(' · ');
  const [theme,setTheme]=useState<Theme>('royal');
  const [opened,setOpened]=useState(false);
  const [filter,setFilter]=useState('Semua');
  const [menu,setMenu]=useState(false);
  function demo(id:Theme){
    setTheme(id);
    setOpened(false);
    dialog.current?.showModal();
  }
  return <div className="beranda" id="awal">
    <header><div className="wrap">
      <Brand/>
      <nav data-open={menu} id="menu-prabu" onClick={()=>setMenu(false)}>
        <a href="#tema">Koleksi Tema</a><a href="#fitur">Cara Kerja</a>
        <a href="#harga">Harga</a><a href="#faq">FAQ</a>
      </nav>
      <div className="home-tools">
        <HomeAccount closeNav={()=>setMenu(false)}/>
      </div>
      <button className="toggle" aria-label="Menu" aria-expanded={menu} aria-controls="menu-prabu" onClick={()=>setMenu(!menu)}>{menu?'×':'☰'}</button>
    </div></header>
    <main>
      <section className="landscape">
        <div className="panorama"/>
        <div className="wrap introduction">
          <div className="words">
            <small>Undangan pernikahan digital</small>
            <h1>Hari istimewa,<br/><em>kisah berdua.</em></h1>
            <p>Rangkai foto, musik, dan cerita kalian dalam satu undangan. Sapa setiap tamu dengan namanya lewat WhatsApp.</p>
            <div className="actions">
              <a className="pill" href="#tema">Pilih Tema Gratis <span>↓</span></a>
              <button className="watch" onClick={()=>demo('royal')}><i aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M2 1 11 6 2 11Z"/></svg></i>Lihat Demo</button>
            </div>
          </div>
          <div className="stage">
            <button className="handset" onClick={()=>demo('royal')} aria-label="Buka demo Royal Javanese">
              <div className="screen">
                <span className="paint"/><span className="dusk"/>
                <span className="phone-type">THE WEDDING OF<strong>Andi &amp; Sinta</strong>{label}</span>
                <RoyalAtmosphere/>
                <span className="open-label">Buka Undangan</span>
              </div>
            </button>
          </div>
        </div>
      </section>
      <section className="wrap shelf" id="tema">
        <small>Koleksi tema</small>
        <h2>Pilih gaya <em>kalian</em></h2>
        <div className="filters">{['Semua','Profesi','Tradisional','Natural','Klasik'].map(group=>
          <button key={group} aria-pressed={filter===group} onClick={()=>setFilter(group)}>{group}</button>)}</div>
        <div className="catalog">{collection.filter(t=>filter==='Semua'||t.group===filter).map(t=>
          <article key={t.id}>
            <button className="swatch" style={{background:THEMES[t.id].bg,color:THEMES[t.id].text}} onClick={()=>demo(t.id)} aria-label={'Demo '+t.name}>
              <span style={{backgroundImage:'url('+t.art+')'}}/>
              <strong>Andi &amp; Sinta</strong>
              <i>{label}</i>
            </button>
            <h3>{t.name}</h3>
            <div><button onClick={()=>demo(t.id)}>Lihat demo</button><Link href={editor(t.id)}>Pakai tema <Arrow/></Link></div>
          </article>)}</div>
      </section>
      <section className="steps" id="fitur"><div className="wrap">
        <div className="vista" aria-hidden="true"><RoyalAtmosphere/></div>
        <div><small>Cara kerja</small><h2>Dari cerita ke <em>undangan</em></h2>
          {[
            ['Pilih tema','Buka demo dan lihat undangan dari sisi tamu.'],
            ['Masuk dan isi detail acara','Tambahkan foto, cerita, musik, jadwal akad, dan resepsi. Aktifkan RSVP atau amplop digital sesuai kebutuhan.'],
            ['Bagikan tautan','Periksa pratinjau, terbitkan, lalu kirim tautan pribadi ke setiap tamu.']
          ].map(([title,desc],i)=><article key={title}><b>0{i+1}</b><div><h3>{title}</h3><p>{desc}</p></div></article>)}
        </div>
      </div></section>
      <div className="wrap info">
        <section id="harga"><small>Harga</small><h2>Gratis <em>selama uji coba</em></h2>
          <p>Semua tema, album foto, musik, RSVP, dan tautan untuk tamu tanpa batas sudah termasuk.</p>
        </section>
        <section id="faq"><small>FAQ</small><h2>Sering <em>ditanyakan</em></h2>
          {questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
      </div>
    </main>
    <footer className="wrap"><Brand/><a href={admin} target="_blank" rel="noreferrer">Tanya admin via WhatsApp <Arrow/></a></footer>
    <dialog ref={dialog} aria-label="Demo undangan" onClose={()=>setOpened(false)}>
      <div className="toolbar"><b>{collection.find(t=>t.id===theme)?.name}</b><button onClick={()=>dialog.current?.close()} aria-label="Tutup demo">×</button></div>
      <div className="sample" key={theme+opened}>
        <InvitationTemplate config={{...sample,theme,eventDate:date}} guestName="Tamu Istimewa" invitationId="" initialRsvps={[]} preview={{opened,open:()=>setOpened(true)}}/>
      </div>
      <div className="toolbar"><button onClick={()=>setOpened(!opened)}>{opened?'Lihat sampul':'Lihat isi'}</button>
        <Link href={editor(theme)} className="pill" onClick={()=>dialog.current?.close()}>Pakai tema <Arrow/></Link></div>
    </dialog>
  </div>;
}
