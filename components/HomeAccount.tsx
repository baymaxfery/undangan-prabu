'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import type {User} from '@supabase/supabase-js';
import {account} from '@/lib/supabase';

function Invitations({uid}:{uid:string}) {
  const [links, setLinks] = useState<string[]>([]);
  const [status, setStatus] = useState('Memuat undangan…');
  useEffect(()=>{
    let live=true;
    async function load(){
      const {data,error}=await account().from('invitations').select('slug')
        .eq('owner_id',uid).order('slug');
      if(!live)return;
      setLinks((data??[]).map(row=>row.slug));
      setStatus(error?'Gagal memuat undangan.':data?.length?'Pilih untuk mengedit':'Belum ada undangan terbit.');
    }
    load().catch(()=>{if(live)setStatus('Gagal memuat undangan.')});
    return ()=>{live=false};
  },[uid]);
  return <div className="profile-links" id="my-links">
    <p role="status">{status}</p>
    {links.map(slug=><Link key={slug} href={'/editor?edit='+encodeURIComponent(slug)}>/{slug}</Link>)}
    <Link href="/editor?new=1">+ Buat baru</Link>
  </div>
}

export default function HomeAccount({closeNav}:{closeNav:()=>void}){
  const [user,setUser]=useState<User|null>(null);
  const [open,setOpen]=useState(false);
  const [showList,list]=useState(false);
  const [failed,setFailed]=useState('');
  const [error,say]=useState('');
  const panel=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);

  useEffect(()=>{
    if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)return;
    const {data:{subscription}}=account().auth.onAuthStateChange((event,session)=>{
      setUser(session?.user??null);
      if(event==='SIGNED_OUT'){setOpen(false);list(false);say('')}
    });
    return ()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(!open)return;
    function outside(e:Event){
      if(!panel.current?.contains(e.target as Node))setOpen(false);
    }
    function escape(e:KeyboardEvent){
      if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}
    }
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    document.addEventListener('keydown',escape);
    return ()=>{
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('focusin',outside);
      document.removeEventListener('keydown',escape);
    }
  },[open]);

  if(!user)return <Link className="home-login" href="/dashboard">Masuk</Link>;
  const name=String(user.user_metadata?.full_name||user.user_metadata?.name||user.email?.split('@')[0]||'Pelanggan');
  const photo=String(user.user_metadata?.avatar_url||user.user_metadata?.picture||'');
  const initials=name.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return <div className="home-account" ref={panel}>
    <button className="profile-toggle" ref={trigger} aria-label={'Profil '+name} aria-expanded={open} aria-controls="account-panel"
      onClick={()=>{closeNav();list(false);setOpen(!open)}}>
      {/^https:\/\/lh\d+\.googleusercontent\.com\//.test(photo)&&photo!==failed?
        <Image alt="" src={photo} width={36} height={36} unoptimized referrerPolicy="no-referrer" onError={()=>setFailed(photo)}/>:initials}
    </button>
    {open&&<div id="account-panel" className="profile-panel">
      <div><strong>{name}</strong><p>{user.email}</p></div>
      <Link href="/dashboard">Dashboard</Link>
      <button aria-expanded={showList} aria-controls="my-links" onClick={()=>list(!showList)}>Undangan saya <span aria-hidden="true">{showList?'−':'+'}</span></button>
      {showList&&<Invitations uid={user.id} key={user.id}/>}
      <button className="profile-out" onClick={async()=>{
        try{
          const {error}=await account().auth.signOut({scope:'local'});
          if(error)throw error;
          location.replace('/');
        }catch{say('Gagal keluar. Silakan coba lagi.')}
      }}>Keluar</button>
      {error&&<p role="alert">{error}</p>}
    </div>}
  </div>
}
