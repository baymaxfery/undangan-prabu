'use client';

import {textile} from '@/lib/royal';
import ChatCard from '@/components/ChatCard';
import { sharePhoto } from '@/lib/sharePhoto';
import Image from 'next/image';
import Link from 'next/link';
import Crop from './Crop';
import MapLink from '@/components/MapLink';
import { get, set, del } from 'idb-keyval';
import './studio.css';
import './workspace.css';
import { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { nextDemoDate, sample, DEFAULT_PHOTO, DEFAULT_GALLERY } from '@/lib/sample';
import { account } from '@/lib/supabase';
import InvitationTemplate, { THEMES } from '@/components/InvitationTemplate';
import type { InvitationConfig } from '@/components/InvitationTemplate';

// GANTI NOMOR WHATSAPP ANDA DI SINI (Awali dengan 62, contoh: 6281234567890)
const ADMIN_WHATSAPP = '6282282948311';

interface GalleryItem {
  url: string;
  file?: File;
}

import SignIn from '@/components/SignIn';
const tabs=['design','photos','couple','event','gallery','story','music','rsvp','gift'] as const;
const labels=['Tema','Foto','Pasangan','Acara','Galeri','Cerita','Musik','RSVP','Hadiah'];
const titles=['Pilih tema','Foto utama','Kedua mempelai','Jadwal & lokasi','Galeri foto','Kisah kalian','Musik latar','Tamu & kehadiran','Amplop digital'];
const paths=[
'M3 3h7v10H3z M14 3h7v6h-7z M3 17h7v4H3z M14 13h7v8h-7z',
'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h.1',
'M12 21 4 13C-3 5 7 0 12 7 17 0 27 5 20 13Z',
'M4 5h16v16H4z M8 3v5 M16 3v5 M4 11h16 M9 15h2',
'M6 3h15v14H6z M3 7v14h14 M6 14l5-5 4 4 2-2 4 4',
'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
'M9 17a3 3 0 1 1-3-3h3V5l11-2v12a3 3 0 1 1-3-3h3',
'M3 4h18v13H9l-5 4v-4H3z M8 10l3 3 5-6',
'M4 10v11h16V10 M2 7h20v4H2z M12 7v14 M12 7C1 7 7-4 12 7 17-4 23 7 12 7'];
const targets=['.cover-panel','.portrait:not([hidden]),.pengantin','.pengantin,.couple','.agenda,.event-card','.kenangan,.album','.kisah,.story-line','.cover-panel','.rsvp-card','.gift-card'];
type Change={key:keyof InvitationConfig|'slug'|'guest'; from:InvitationConfig[keyof InvitationConfig]; to:InvitationConfig[keyof InvitationConfig]};
type Portrait = 'groomPhoto' | 'bridePhoto';
type Portraits = Partial<Record<Portrait, File>>;
type Draft = {
  portraits?: Portraits;
  config: InvitationConfig;
  slug:string;
  guestNamePreview:string;
  photoFile:File|null;
  galleryItems:GalleryItem[];
  musicFile:File|null;
};

function Listen({file,url}:{file:File|null;url:string}){
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(()=>{
    const src=file?URL.createObjectURL(file):url;
    if(audio.current) audio.current.src=src;
    return ()=>{if(file) URL.revokeObjectURL(src)};
  },[file,url]);
  return <audio className="w-full" ref={audio} controls preload="none"/>;
}

export default function StudioEditorPage() {
  return <Suspense fallback={<p>Memuat editor…</p>}><Studio /></Suspense>;
}

function Studio() {
  const edit=useSearchParams().get('edit') || '';
  const [draftKey,setKey]=useState('');
  const [owner,setOwner]=useState('');
  const [draftId,setId]=useState('');
  const [loginNeeded,askLogin]=useState(false);
  const login=useRef<HTMLDialogElement>(null);
  const pending=useRef(false);
  const [initial,baseline]=useState<InvitationConfig|null>(null);
  const [theme] = useState(useSearchParams().get('theme'));
  const [ready,setReady]=useState(false);
  const [status,setStatus]=useState('Memuat draf…');
  const [crop,setCrop]=useState<{file:File;index?:number;portrait?:Portrait}|null>(null);
  const [full,setFull]=useState(false);
  const screen=useRef<HTMLDialogElement>(null);

  const keys = Object.keys(THEMES) as InvitationConfig['theme'][];
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('design');
  const [slug, setSlug] = useState('andi-sinta');
  const [guestNamePreview, setGuestNamePreview] = useState('Bpk. Budi Santoso & Partner');
  const [showCoverPreview, setShowCoverPreview] = useState(true);

  const [portraits,setPortraits]=useState<Portraits>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState(DEFAULT_PHOTO);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(
    DEFAULT_GALLERY.map((url) => ({ url }))
  );
  const [musicFile, setMusicFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [guestLinkInput, setGuestLinkInput] = useState('Pak Budi');

  const [config, setConfig] = useState<InvitationConfig>({
    theme: keys.find(key => key === theme) ?? 'royal',
    ...sample,
  });

  const step=tabs.indexOf(activeTab);
  const monitor=useRef<HTMLElement>(null);
  const [compact,collapse]=useState(false);
  const [past,remember]=useState<Change[]>([]);
  const [future,redo]=useState<Change[]>([]);
  function rewind(forward:boolean){
    const action=(forward?future:past).at(-1);
    if(!action)return;
    const value=forward?action.to:action.from;
    if(action.key==='slug')setSlug(String(value));
    else if(action.key==='guest')setGuestNamePreview(String(value));
    else setConfig(prev=>({...prev,[action.key]:value}));
    remember(forward?[...past,action]:past.slice(0,-1));
    redo(forward?future.slice(0,-1):[...future,action]);
  }
  function go(i:number){
    setActiveTab(tabs[i]);
    setShowCoverPreview(i===0||i===6);
    document.querySelector('.work')?.scrollTo(0,0);
    document.querySelectorAll('.studio-nav button')[i]?.scrollIntoView({block:'nearest',inline:'nearest'});
    window.scrollTo(0,0);
  }
  useEffect(()=>{
    if(!ready||full||showCoverPreview)return;
    const id=requestAnimationFrame(()=>{
      const view=monitor.current?.querySelector('.overflow-y-auto');
      const item=view?.querySelector(targets[step]);
      if(view)view.scrollTop=item?view.scrollTop+(item.getBoundingClientRect().top-view.getBoundingClientRect().top)*view.clientHeight/view.getBoundingClientRect().height:0;
    });
    return ()=>cancelAnimationFrame(id);
  },[ready,full,step,showCoverPreview,config.showGift,config.showRsvp,config.showGallery,config.showStory,compact]);

  useEffect(()=>{
    let alive=true;
    async function load(){
      const params=new URLSearchParams(location.search);
      const callback=location.hash.includes('access_token=');
      const {data:{session}}=await account().auth.getSession();
      const uid=session?.user.id||'';
      if(!uid || (await account().auth.getUser()).data.user?.id!==uid){
        if(alive)askLogin(true);
        return;
      }
      const back=callback&&uid?localStorage.getItem('prabu-return'):null;
      if(back?.startsWith('start:')){
        localStorage.removeItem('prabu-return');
        const choice=back.slice(6);
        if(Object.hasOwn(THEMES,choice)){
          location.replace('/editor?theme='+encodeURIComponent(choice));
          return;
        }
      }
      if(back?.startsWith('edit:')){
        localStorage.removeItem('prabu-return');
        location.replace('/editor?edit='+encodeURIComponent(back.slice(5)));
        return;
      }
      const prefix='prabu8:'+uid+':';
      const last=prefix+'last';
      const requested=(back?.startsWith('start:')?null:back)||params.get('draft')||(!params.has('new')&&localStorage.getItem(last));
      const id=requested && /^[a-f0-9-]{36}$/.test(requested)?requested:crypto.randomUUID();
      const key=prefix+(edit?'edit:'+edit:'new:'+id);
      let base:InvitationConfig={...sample,eventDate:nextDemoDate(),theme:'royal'};
      if(edit){
        const {data}=await account().from('invitations').select('config').eq('owner_id',uid).eq('slug',edit).single();
        if(!data)throw Error();
        base={...base,...data.config};
      }
      let d=await get<Draft>(key);
      if(!alive)return;
      if(back&&!edit&&!back.startsWith('start:')){
        const source='prabu8:visitor:new:'+id;
        const old=await get<Draft>(source);
        if(old&&!d){
          await set(key,old);
          await del(source);
          d=old;
        }
        localStorage.removeItem('prabu-return');
      }
      if(!alive)return;
      if(!edit){
        localStorage.setItem(last,id);
        window.history.replaceState(null,'','/editor?draft='+id);
      }
      const c=d?{...d.config,...(edit?{showGift:base.showGift,bankName:base.bankName,bankNo:base.bankNo,bankOwner:base.bankOwner}:{})}:base;
      if(!edit&&theme&&Object.hasOwn(THEMES,theme))c.theme=theme as InvitationConfig['theme'];
      setPortraits(d?.portraits||{});
      for(const field of ['groomPhoto','bridePhoto'] as const){
        const file=d?.portraits?.[field];
        if(file)c[field]=URL.createObjectURL(file);
      }
      baseline(base);
      setOwner(uid);
      setId(id);
      setKey(key);
      setConfig(c);
      setSlug(edit||d?.slug||'andi-sinta');
      if(d)setGuestNamePreview(d.guestNamePreview);
      setPhotoFile(d?.photoFile||null);
      setPhotoPreview(d?.photoFile?URL.createObjectURL(d.photoFile):c.coverPhoto||'');
      setMusicFile(d?.musicFile||null);
      const photos:GalleryItem[]=d?.galleryItems||(c.galleryPhotos||[]).map(url=>({url}));
      setGalleryItems(photos.map(item=>item.file?{...item,url:URL.createObjectURL(item.file)}:item));
      setStatus(edit?'Perubahan diterapkan saat disimpan':'Menyiapkan draf…');
      setReady(true);
    }
    load().catch(()=>{if(alive)setStatus('Gagal membuka draf. Periksa akun, koneksi dan izin penyimpanan browser.')});
    return ()=>{alive=false};
  },[theme,edit]);

  const dirty=!!(ready&&!createdSlug&&edit&&(config!==initial||photoFile||musicFile||
    JSON.stringify(galleryItems.map(item=>item.url))!==JSON.stringify(initial?.galleryPhotos||[])));
  useEffect(()=>{
    if(!ready||createdSlug||!draftKey||(edit&&!dirty))return;
    let alive=true;
    pending.current=true;
    const draft:Draft={portraits,slug,guestNamePreview,photoFile,galleryItems,musicFile,
      config:{...config,showGift:false,bankName:'',bankNo:'',bankOwner:''}};
    set(draftKey,draft).then(()=>{if(alive){
      pending.current=false;
      setStatus(edit?'Draf lokal tersimpan · belum diterbitkan':'Draf tersimpan di perangkat ini')
    }}).catch(()=>{if(alive)setStatus('Draf gagal disimpan')});
    return ()=>{alive=false};
  },[draftKey,dirty,edit,ready,createdSlug,slug,guestNamePreview,photoFile,galleryItems,musicFile,config,portraits]);

  useEffect(()=>{
    if(!ready||createdSlug)return;
    function warn(e:BeforeUnloadEvent){
      if(dirty||pending.current||config.showGift){e.preventDefault();e.returnValue=true}
    }
    function leave(e:MouseEvent){
      const link=e.target instanceof Element?e.target.closest('a'):null;
      if(link&&link.target!=='_blank'&&(dirty||pending.current||config.showGift)&&
        !confirm('Keluar dari editor? Perubahan belum diterbitkan. Data rekening tidak disimpan dalam draf.')){
        e.preventDefault();e.stopPropagation()
      }
    }
    window.addEventListener('beforeunload',warn);
    document.addEventListener('click',leave,true);
    const {data:{subscription}}=account().auth.onAuthStateChange((event,s)=>{
      if(event==="INITIAL_SESSION" && s?.user.id===owner)return;
      if(owner&&owner!==s?.user.id){setReady(false);askLogin(!s);setStatus('Akun berubah. Silakan buka ulang editor.')}
      if(!owner&&s){
        setReady(false);
        login.current?.close();
        setStatus('Login berhasil. Lanjutkan di tab dari email.');
      }
    });
    return ()=>{subscription.unsubscribe();window.removeEventListener('beforeunload',warn);document.removeEventListener('click',leave,true)};
  },[dirty,ready,createdSlug,config.showGift,owner,draftId]);

  function changePortrait(field:Portrait,file?:File,url?:string){
    const old=config[field];
    if(old?.startsWith('blob:')) URL.revokeObjectURL(old);
    setPortraits(prev=>({...prev,[field]:file}));
    updateField(field,url);
  }

  function applyCrop(file?:File){
    if(file && crop){
      const url=URL.createObjectURL(file);
      if(crop.portrait){
        changePortrait(crop.portrait,file,url);
      }else if(crop.index===undefined){
        if(photoFile) URL.revokeObjectURL(photoPreview);
        if(textile(config.theme))setConfig(prev=>({...prev,useIllustration:false}));
        setPhotoFile(file);
        setPhotoPreview(url);
      }else{
        URL.revokeObjectURL(galleryItems[crop.index].url);
        setGalleryItems(items=>items.map((item,i)=>i===crop.index?{file,url}:item));
      }
    }
    setCrop(null);
  }

  function updateField<K extends keyof InvitationConfig>(key: K, value: InvitationConfig[K]) {
    if(key!=='bridePhoto' && key!=='groomPhoto'){
      remember(old=>[...old.slice(-49),{key,from:config[key],to:value}]);
      redo([]);
    }
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if(file) setCrop({file});
    e.target.value='';
  }

  function addPhotos(list:FileList|null) {
    const files = Array.from(list || []).filter(file=>file.type.startsWith('image/'));
    const newItems = files.map((file) => ({
      url: URL.createObjectURL(file),
      file,
    }));
    setGalleryItems((prev) => [...prev, ...newItems]);
  }

  function removeGalleryItem(index: number) {
    if(galleryItems[index].file) URL.revokeObjectURL(galleryItems[index].url);
    setGalleryItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function uploadToSupabase(file: File, prefix: string): Promise<string> {
    const supabase = account();
    const ext = file.name.split('.').pop() || 'bin';
    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(fileName, file);
    if (error) throw new Error('Gagal upload file: ' + error.message);
    const { data } = supabase.storage.from('media').getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handlePublish() {
    if(!/^[a-z0-9-]+$/.test(slug)){go(0);alert('Gunakan huruf kecil, angka, atau tanda hubung untuk tautan.');return}
    if(![config.groomName,config.brideName,config.eventDate,config.eventLocation,...(config.showResepsi?[config.resepsiLocation,config.resepsiTime]:[])].every(v=>v.trim())){
      go(!config.groomName.trim()||!config.brideName.trim()?2:3);alert('Lengkapi nama mempelai, waktu, dan lokasi acara.');return;
    }
    if(config.showMusic && config.musicMode==='custom' && !musicFile && !config.musicUrl){
      go(6);alert('Pilih file musik terlebih dahulu.');return;
    }
    if (config.showGift && (!config.bankName.trim() || !config.bankOwner.trim() || !config.bankNo.trim())) {
      go(8);
      alert('Lengkapi nama bank, nomor rekening, dan nama pemilik atau matikan Amplop Digital.');
      return;
    }
    setLoading(true);
    try {
      const {data:{session}}=await account().auth.getSession();
      if(!session){
        if(pending.current){alert('Pastikan draf berhasil disimpan sebelum masuk.');return}
        login.current?.showModal();
        return;
      }
      if(owner!==session.user.id){
        alert('Sesi telah berubah. Lanjutkan di tab yang terbuka setelah login.');
        return;
      }
      const profilePhotos:Partial<Record<Portrait,string>>={};
      for(const field of ['groomPhoto','bridePhoto'] as const){
        const file=portraits[field];
        if(file)profilePhotos[field]=await uploadToSupabase(file,'cover');
      }
      let sharePhotoUrl = config.sharePhotoUrl;
      let finalPhotoUrl = config.coverPhoto;
      if (photoFile) {
        finalPhotoUrl = await uploadToSupabase(photoFile, 'cover');
        sharePhotoUrl = undefined;
        try {
          const preview = await sharePhoto(photoFile);
          if (preview) sharePhotoUrl = await uploadToSupabase(preview, 'cover');
        } catch {
          // Preview generation is optional. Use the new original, never the previous cover.
          console.warn('Pratinjau akan memakai foto sampul asli.');
        }
      }

      const finalGalleryUrls: string[] = [];
      for (const item of config.showGallery ? galleryItems : []) {
        if (item.file) {
          finalGalleryUrls.push(await uploadToSupabase(item.file, 'gallery'));
        } else {
          finalGalleryUrls.push(item.url);
        }
      }

      let finalMusicUrl = config.musicUrl || '';
      if (config.showMusic && config.musicMode === 'custom' && !config.musicUrl && musicFile) {
        finalMusicUrl = await uploadToSupabase(musicFile, 'music');
      }

      let chatPhoto=config.chatPhoto;
      if(chatPhoto?.startsWith('data:image/jpeg;base64,')){
        const blob=await (await fetch(chatPhoto)).blob();
        chatPhoto=await uploadToSupabase(new File([blob],'chat.jpg',{type:'image/jpeg'}),'cover');
      }
      const chatVersion=Date.now().toString(36);
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { Authorization:'Bearer '+session.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug, edit:!!edit,
          config: {
            ...config,
            ...(!config.showGift && { bankName: '', bankNo: '', bankOwner: '' }),
            ...profilePhotos, chatPhoto, chatVersion,
            coverPhoto: finalPhotoUrl,
            sharePhotoUrl,
            shareSquare: photoFile ? Boolean(sharePhotoUrl) : config.shareSquare,
            galleryPhotos: finalGalleryUrls,
            musicUrl: config.showMusic ? finalMusicUrl : '',
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan');

      pending.current=false;
      setConfig(prev=>({...prev,chatVersion,chatPhoto}));
      setCreatedSlug(data.slug);
      await del(draftKey).catch(()=>alert('Undangan tersimpan, namun salinan lokal belum terhapus.'));
      if(!edit&&localStorage.getItem('prabu8:'+owner+':last')===draftId)localStorage.removeItem('prabu8:'+owner+':last');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }

  const waHelpUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(
    'Halo Admin UndanganPrabu, saya sedang mencoba membuat undangan website.'
  )}`;

  const checks=[/^[a-z0-9-]+$/.test(slug),!!config.groomName.trim(),!!config.brideName.trim(),!!config.eventDate,!!config.eventLocation.trim(),
    ...(config.showResepsi?[!!config.resepsiTime.trim(),!!config.resepsiLocation.trim()]:[]),
    ...(config.showGift?[!!config.bankName.trim(),!!config.bankNo.trim(),!!config.bankOwner.trim()]:[]),
    ...(config.showMusic&&config.musicMode==='custom'?[!!(musicFile||config.musicUrl)]:[])];
  const complete=checks.filter(Boolean).length;
  if(loginNeeded)return <main className="studio grid place-items-center"><section className="login-box"><h2>Masuk ke studio</h2><SignIn draft={edit?'edit:'+edit:'start:'+(theme||'')}/><Link className="block mt-5 underline" href="/">Kembali ke beranda</Link></section></main>;
  if(!ready) return <p className="p-8">{status} <Link href="/dashboard">Dashboard</Link></p>;
  const preview = <InvitationTemplate
    key={showCoverPreview?'cover':'inside'}
    preview={{skipGate:!full && step!==0 && step!==6,opened:!showCoverPreview,open:()=>setShowCoverPreview(false)}}
    invitationId="" initialRsvps={[]} guestName={guestNamePreview}
    config={{...config,coverPhoto:photoPreview,galleryPhotos:galleryItems.map(item=>item.url)}}/>;
  const toggle=<button onClick={()=>setShowCoverPreview(!showCoverPreview)}>{showCoverPreview?'Lihat isi':'Lihat sampul'}</button>;
  return (
    <div className="studio">
      <dialog className="login-box" ref={login}><h2>Satu langkah lagi</h2><SignIn draft={draftId}/><button onClick={()=>login.current?.close()}>Kembali ke editor</button></dialog>
      {crop && <Crop file={crop.file} close={applyCrop}/>}
      <header className="studio-head">
        <Link href="/dashboard" className="wordmark" aria-label="Kembali ke dashboard">Prabu <b>Studio</b></Link>
        <div>
          <a href={waHelpUrl} target="_blank" rel="noreferrer">Bantuan</a>
          <button className="outline-preview" onClick={()=>{setFull(true);screen.current?.showModal()}}>Pratinjau</button>
          <button className="pine" onClick={handlePublish} disabled={loading}>{loading?'Menyimpan…':edit?'Simpan':'Terbitkan'}</button>
        </div>
      </header>
      <dialog ref={screen} className="whole" onClose={()=>setFull(false)} aria-label="Pratinjau layar penuh">
        <div className="preview-bar">{toggle}<button onClick={()=>screen.current?.close()}>Kembali ke editor　×</button></div>
        <div className="frame">{full && preview}</div>
      </dialog>
      <main className={'desk'+(compact?' folded':'')}>
        <nav className="studio-nav" aria-label="Bagian undangan">
          <strong>STUDIO V2</strong>
          {tabs.map((key,i)=><button key={key} aria-current={i===step?'step':undefined} onClick={()=>go(i)}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={paths[i]}/></svg>{labels[i]}</button>)}
          <div><small>Isian wajib · {complete}/{checks.length}</small><progress value={complete} max={checks.length} aria-label="Isian wajib terisi"/></div>
        </nav>
        <section className="work">
          <div className="studio-intro">
            <div className="toolrow"><small>Bagian {step+1} / {tabs.length}</small>
            <div><button title="Urungkan perubahan isian" disabled={!past.length} onClick={()=>rewind(false)}>↶</button>
            <button title="Ulangi perubahan isian" disabled={!future.length} onClick={()=>rewind(true)}>↷</button></div></div>
            <h1>{titles[step]}</h1>
            <div className="save-state"><span role="status">{status}</span>
              {edit?<><Link href="/dashboard">Dashboard</Link>{dirty&&<button onClick={async()=>{if(confirm('Buang draf dan muat versi terbit?')){await del(draftKey);setReady(false);setTimeout(()=>location.reload(),100)}}}>Buang draf</button>}</>:<button onClick={async()=>{
                if(!confirm('Hapus draf lokal beserta foto dan musik?'))return;
                try{await del(draftKey);setReady(false);setTimeout(()=>location.reload(),100)}catch{setStatus('Gagal menghapus draf')}
              }}>Mulai ulang</button>}
            </div>
          </div>
          <div className="paper">
          <div className="fields space-y-5">
          {activeTab==='design' && <div className='space-y-5'>
                <div>
                  <div className="chooser">{keys.map(key=>{
                    const royal= textile(key);
                    const otherArt:Partial<Record<InvitationConfig['theme'],string>>={
                      kai:'/kai/peron.jpg',prabumulih:'/prabumulih/fajar.jpg',kemuning:'/kemuning/cover.jpg',
                      batak:'/batak.jpg',sunda:'/sunda.jpg',musi:'/musi.jpg',royal:'/pendopo.webp',joglo:'/joglo.webp'
                    };
                    const art=royal?.art||otherArt[key];
                    return (
                    <button key={key} aria-pressed={config.theme===key} onClick={()=>{updateField('theme',key);setShowCoverPreview(true)}}>
                      <span style={{backgroundColor:THEMES[key].bg,color:THEMES[key].text}}>
                        {art? <Image src={art} alt="" fill unoptimized className="object-cover"/>:<i style={{borderColor:THEMES[key].accent}}>A &amp; S</i>}
                      </span>
                      {royal?.name || ({kai:'Satu Tujuan',prabumulih:'Puspa Prabumulih',kemuning:'Kemuning',batak:'Ulos Toba',sunda:'Sekar Sunda',royal:'Royal Javanese',sage:'Minimalist Sage',gold:'Classic Gold',rose:'Romantic Rose',dark:'Luxury Dark',garden:'Garden',joglo:'Taman Joglo',musi:'Senja Musi'} as Partial<Record<InvitationConfig['theme'],string>>)[key]}
                    </button>);})}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Tautan undangan</label>
                    <input
                      type="text"
                      disabled={!!edit} value={slug}
                      onChange={e=>{const to=e.target.value;remember(old=>[...old.slice(-49),{key:'slug',from:slug,to}]);redo([]);setSlug(to)}}
                      className="w-full mt-1 border rounded-xl px-3 py-2 text-sm"
                      placeholder="andi-sinta"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500">Gaya Huruf Judul</label>
                    <select
                      value={config.font}
                      onChange={(e) => updateField('font', e.target.value as InvitationConfig['font'])}
                      className="w-full mt-1 border rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="font-script">Klasik Sambung</option>
                      <option value="font-serif-elegant">Elegan Serif</option>
                      <option value="font-modern">Modern Bersih</option>
                    </select>
                  </div>
                </div>
          </div>}
          {activeTab==='photos' && <div className='space-y-5'>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Foto sampul</label>
                  <p className="text-xs mt-1">{textile(config.theme)?'Unggah foto atau ilustrasi pasangan untuk mengganti gambar utama setelah tirai terangkat.':'Foto bersama tampil setelah undangan dibuka. Tambahkan potret pribadi untuk masing-masing mempelai jika diinginkan.'}</p>
                  <input
                    type="file"
                    accept="image/*"
                    onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const file=e.dataTransfer.files[0];if(file?.type.startsWith('image/'))setCrop({file})}}
                    aria-label="Foto sampul"  onChange={handlePhotoChange}
                    className="block w-full mt-1 text-xs border border-dashed rounded-xl p-3"
                  />
                </div>

                {textile(config.theme) && photoPreview && photoPreview!==DEFAULT_PHOTO &&
                  <fieldset className="space-y-2 rounded-xl border p-3 text-sm">
                    <legend>Gambar setelah tirai terbuka</legend>
                    {[false,true].map(use=><label key={String(use)} className="flex items-center gap-2">
                      <input type="radio" name="royalImage" checked={!!config.useIllustration===use}
                        onChange={()=>updateField('useIllustration',use)}/>
                      {use?'Ilustrasi bawaan tema':'Foto atau ilustrasi unggahan'}
                    </label>)}
                    <p className="text-xs">Foto tetap tersimpan. Atur thumbnail WhatsApp secara terpisah di bawah.</p>
                  </fieldset>}
                {(['groomPhoto','bridePhoto'] as const).map(field=>
                  <div key={field}>
                    <label className="block text-sm">Foto mempelai {field==='groomPhoto'?'pria':'wanita'}
                      <input type="file" accept="image/*" className="block w-full mt-1 text-xs border border-dashed rounded-xl p-3"
                        onChange={e=>{const file=e.target.files?.[0];if(file)setCrop({file,portrait:field});e.target.value=''}}/>
                    </label>
                    {config[field]&&<div className="flex items-center gap-3 mt-2">
                      <Image unoptimized src={config[field]} width={56} height={70} alt="Potret mempelai"/>
                      <button type="button" className="underline" onClick={()=>changePortrait(field)}>Hapus foto</button>
                    </div>}
                  </div>)}
                {photoFile && <button className="text-sm underline" onClick={()=>setCrop({file:photoFile})}>Potong lagi · {photoFile.name}</button>}
                <ChatCard config={config} cover={photoPreview} gallery={galleryItems.map(item=>item.url)}
                  change={patch=>setConfig(prev=>({...prev,...patch}))}/>
          </div>}
          {activeTab==='couple' && <div className='space-y-5'>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border space-y-2">
                    <p className="text-xs font-bold text-indigo-600 uppercase">Mempelai Pria</p>
                    <input
                      type="text"
                      aria-label="Nama mempelai pria" value={config.groomName}
                      onChange={(e) => updateField('groomName', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
                      placeholder="Nama Mempelai Pria"
                    />
                    <input
                      type="text"
                      value={config.groomParents}
                      onChange={(e) => updateField('groomParents', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-xs bg-white"
                      placeholder="Nama Orang Tua"
                    />
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border space-y-2">
                    <p className="text-xs font-bold text-indigo-600 uppercase">Mempelai Wanita</p>
                    <input
                      type="text"
                      aria-label="Nama mempelai wanita" value={config.brideName}
                      onChange={(e) => updateField('brideName', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
                      placeholder="Nama Mempelai Wanita"
                    />
                    <input
                      type="text"
                      value={config.brideParents}
                      onChange={(e) => updateField('brideParents', e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-xs bg-white"
                      placeholder="Nama Orang Tua"
                    />
                  </div>
                </div>
          </div>}
          {activeTab==='event' && <div className='space-y-5'>
                <div className="border rounded-xl p-4 space-y-3">
                  <p className="text-sm font-bold">Acara 1 (Akad / Pemberkatan)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="datetime-local"
                      aria-label="Tanggal dan waktu acara" value={config.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={config.eventLocation}
                      onChange={(e) => updateField('eventLocation', e.target.value)}
                      placeholder="Lokasi Akad"
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <MapLink address={config.eventLocation}/>
                </div>

                <div className="border rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold">Acara 2 (Resepsi)</p>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={config.showResepsi}
                        onChange={(e) => updateField('showResepsi', e.target.checked)}
                      />
                      Tampilkan Resepsi
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={config.resepsiTime}
                      onChange={(e) => updateField('resepsiTime', e.target.value)}
                      placeholder="Jam Resepsi"
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={config.resepsiLocation}
                      onChange={(e) => updateField('resepsiLocation', e.target.value)}
                      placeholder="Lokasi Resepsi"
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <MapLink address={config.resepsiLocation}/>
                </div>
          </div>}
          {activeTab==='gallery' && <div className='space-y-5'>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold">Album / Galeri Foto</label>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={config.showGallery ?? true}
                        onChange={(e) => updateField('showGallery', e.target.checked)}
                      />
                      Aktifkan Album
                    </label>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    aria-label="Tambah foto galeri" onChange={e=>{addPhotos(e.target.files);e.target.value=''}}
                    onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();addPhotos(e.dataTransfer.files)}}
                    className="block w-full text-xs border border-dashed rounded-xl p-3 mb-3"
                  />
                  <div className="grid grid-cols-4 gap-2">
                    {galleryItems.map((item, idx) => (
                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border">
                        {item.file && <button className="absolute z-10 bottom-0 inset-x-0 bg-black/75 text-white text-xs py-2" onClick={()=>setCrop({file:item.file!,index:idx})}>Potong</button>}
                        <Image fill unoptimized src={item.url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeGalleryItem(idx)}
                          className="absolute top-1 right-1 bg-red-600 text-white w-5 h-5 rounded-full text-xs"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
          </div>}
          {activeTab==='story' && <div className='space-y-5'>
                <div>
                  <label className="text-xs font-semibold text-slate-500">Kutipan / Doa Pembuka</label>
                  <textarea
                    rows={2}
                    value={config.quote}
                    onChange={(e) => updateField('quote', e.target.value)}
                    className="w-full mt-1 border rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div className="pt-4 border-t space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold">Cerita Cinta (Love Story)</label>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={config.showStory ?? true}
                        onChange={(e) => updateField('showStory', e.target.checked)}
                      />
                      Aktifkan Cerita
                    </label>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border space-y-2">
                    <input
                      type="text"
                      value={config.story1Title || ''}
                      onChange={(e) => updateField('story1Title', e.target.value)}
                      className="w-full text-xs font-bold bg-white border rounded-lg px-2.5 py-1.5"
                    />
                    <textarea
                      rows={2}
                      value={config.story1Desc || ''}
                      onChange={(e) => updateField('story1Desc', e.target.value)}
                      className="w-full text-xs bg-white border rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border space-y-2">
                    <input
                      type="text"
                      value={config.story2Title || ''}
                      onChange={(e) => updateField('story2Title', e.target.value)}
                      className="w-full text-xs font-bold bg-white border rounded-lg px-2.5 py-1.5"
                    />
                    <textarea
                      rows={2}
                      value={config.story2Desc || ''}
                      onChange={(e) => updateField('story2Desc', e.target.value)}
                      className="w-full text-xs bg-white border rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                </div>
          </div>}
          {activeTab==='music' && <div className='space-y-5'>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold">Musik Latar Undangan</label>
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={config.showMusic ?? true}
                        onChange={(e) => updateField('showMusic', e.target.checked)}
                      />
                      Aktifkan Musik
                    </label>
                  </div>
                  {config.showMusic && <>
                    <select aria-label="Pilih musik" value={config.musicMode==='builtin'?'builtin':config.musicUrl||'custom'}
                      onChange={e=>{
                        const value=e.target.value;
                        setConfig(prev=>({...prev,musicMode:value==='builtin'?'builtin':'custom',musicUrl:value.startsWith('/')?value:''}));
                      }} className="w-full border rounded-xl px-3 py-2 text-sm">
                      <option value="builtin">Melodi bawaan</option>
                      <option value="/senja.mp3">Senja di Pendopo</option>
                      <option value="/embun.mp3">Embun Pagi</option>
                      <option value="custom">Unggah MP3 sendiri</option>
                    </select>
                    {config.musicMode==='custom' && !config.musicUrl && <>
                      <input type="file" accept="audio/mpeg,.mp3" onChange={e=>setMusicFile(e.target.files?.[0]||null)} />
                      {musicFile && <p>{musicFile.name}</p>}
                    </>}
                    {config.musicMode==='custom' && (config.musicUrl||musicFile) &&
                      <Listen file={config.musicUrl?null:musicFile} url={config.musicUrl||''}/>}
                  </>}
                </div>
          </div>}
          {activeTab==='rsvp' && <div className='space-y-5'>
                <div className="pt-4 border-t space-y-2">
                  <label className="block text-sm font-semibold">
                    Dikirim Untuk Siapa? (Simulasi Nama Tamu)
                  </label>
                  <input
                    type="text"
                    value={guestNamePreview}
                    onChange={e=>{const to=e.target.value;remember(old=>[...old.slice(-49),{key:'guest',from:guestNamePreview,to}]);redo([]);setGuestNamePreview(to);setShowCoverPreview(true)}}
                    className="w-full border rounded-xl px-3 py-2 text-sm"
                    placeholder="Bpk. Budi Santoso"
                  />
                </div>
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={config.showRsvp}
                        onChange={(e) => updateField('showRsvp', e.target.checked)}
                      />
                      Aktifkan Form RSVP & Ucapan
                    </label>
          </div>}
          {activeTab==='gift' && <div className='space-y-5'>
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={config.showGift}
                        onChange={(e) => updateField('showGift', e.target.checked)}
                      />
                      Aktifkan Amplop Digital
                    </label>
                  {config.showGift && <p className="text-xs">Demi privasi, data rekening tidak tersimpan di draf. Isi ulang setelah memuat ulang halaman.</p>}
                  {config.showGift && (
                    <div className="grid sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border">
                      <input
                        type="text"
                        value={config.bankName}
                        onChange={(e) => updateField('bankName', e.target.value)}
                        placeholder="Bank"
                        className="border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                      <input
                        type="text"
                        value={config.bankNo}
                        onChange={(e) => updateField('bankNo', e.target.value)}
                        placeholder="No Rekening"
                        className="border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                      <input
                        type="text"
                        value={config.bankOwner}
                        onChange={(e) => updateField('bankOwner', e.target.value)}
                        placeholder="Atas Nama"
                        className="border rounded-lg px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                  )}
          </div>}
          </div>
          <div className="step-end"><button disabled={!step} onClick={()=>go(step-1)}>Kembali</button>
            <span>{complete}/{checks.length} wajib terisi</span>
            {step<tabs.length-1?<button className="pine" onClick={()=>go(step+1)}>Lanjut →</button>:
              <button className="pine" disabled={loading} onClick={handlePublish}>{edit?'Simpan':'Terbitkan'}</button>}
          </div>
          </div>
        </section>
        <aside ref={monitor} className="monitor">
          <div className="preview-bar"><small>Pratinjau langsung</small><button className="fold" onClick={()=>collapse(!compact)}>{compact?'Tampilkan':'Lipat'}</button>{toggle}</div>
          <div className="frame" onClick={e=>{
            if(!(e.target instanceof Element)||e.target.closest('a,button,select,textarea,input'))return;
            const target=e.target;
            const index=target.closest('.pengantin img')?1:target.closest('.pengantin')?2:
              targets.findIndex(sel=>target.closest(sel));
            if(index>=0)go(index);
          }}>{!full && preview}</div>
          <p>Klik bagian undangan untuk mengeditnya.</p>
        </aside>
      </main>

      {/* MODAL SUKSES + GENERATOR LINK TAMU */}
      {createdSlug && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-emerald-600 text-center">Undangan tersimpan</h3>
            <Link className="block text-center underline" href="/dashboard">Kelola tamu di Dashboard</Link>

            <div className="bg-slate-50 border rounded-xl p-3 space-y-2">
              <label className="block text-xs font-semibold text-slate-600">
                Tautan umum dengan sapaan. Untuk RSVP terhitung per tamu, bagikan dari Dashboard.
              </label>
              <input
                type="text"
                value={guestLinkInput}
                onChange={(e) => setGuestLinkInput(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-xs bg-white"
                placeholder="Misal: Pak Budi"
              />
              <div className="bg-white border p-2.5 rounded-lg text-[11px] font-mono break-all">
                {`${window.location.origin}/${createdSlug}?v=28-${config.chatVersion}&to=${encodeURIComponent(guestLinkInput || 'Tamu Spesial')}`}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  const link = `${window.location.origin}/${createdSlug}?v=28-${config.chatVersion}&to=${encodeURIComponent(guestLinkInput || 'Tamu Spesial')}`;
                  navigator.clipboard.writeText(link);
                  alert('Link tamu berhasil disalin!');
                }}
                className="w-1/2 py-2.5 rounded-xl border text-xs font-semibold"
              >
                Salin Link Tamu
              </button>
              <a
                href={`/${createdSlug}?v=28-${config.chatVersion}&to=${encodeURIComponent(guestLinkInput || 'Tamu Spesial')}`}
                target="_blank"
                rel="noreferrer"
                className="w-1/2 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold text-center"
              >
                Buka Undangan
              </a>
            </div>

            <a
              href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(
                `Halo Admin, saya sudah membuat undangan: ${window.location.origin}/${createdSlug}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="block text-center text-xs text-emerald-600 font-semibold hover:underline"
            >
              Chat Admin via WhatsApp
            </a>
            <button
              onClick={() => location.replace("/dashboard")}
              className="block w-full text-center text-xs text-slate-400 hover:text-slate-600"
            >
              Ke Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}