'use client';
import {useEffect,useRef,useState} from 'react';
import type {InvitationConfig} from './InvitationTemplate';
import {chatArt,chatText} from '@/lib/chatImage';
import {DEFAULT_PHOTO} from '@/lib/sample';

type Props={config:InvitationConfig;cover:string;gallery:string[];
  change:(patch:Pick<InvitationConfig,'chatPhoto'|'chatTitle'|'chatDescription'>)=>void};

export default function ChatCard({config,cover,gallery,change}:Props){
  const modal=useRef<HTMLDialogElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [image,setImage]=useState<HTMLImageElement>();
  const [error,setError]=useState('');
  const [frame,setFrame]=useState(false);
  const [crop,setCrop]=useState([100,50,50]);
  const {title,description,names,day}=chatText(config);
  const art='/'+chatArt(config.theme)[0]+'.jpg';
  const auto=cover && cover!==DEFAULT_PHOTO ? (cover.startsWith('blob:')?cover:config.sharePhotoUrl||cover) : art;
  const sources=[['Ilustrasi tema',art],['Sampul',cover!==DEFAULT_PHOTO?cover:''],
    ['Mempelai pria',config.groomPhoto],['Mempelai wanita',config.bridePhoto],
    ...gallery.map((url,i)=>['Galeri '+(i+1),url])];
  async function open(src:string|File){
    setError('');
    const local=typeof src!=='string';
    if(local && (src.size>12*1024*1024 || !/^image\/(jpeg|png|webp)$/.test(src.type))){
      setError('Pilih JPG, PNG, atau WebP hingga 12 MB.');return;
    }
    const img=new Image();
    img.crossOrigin='anonymous';
    img.src=local?URL.createObjectURL(src):src;
    try{
      await img.decode();
      setImage(img);
      setCrop([100,50,50]);
      modal.current?.showModal();
    }catch{setError('Gambar gagal dibuka. Coba unggah file langsung.')}
    finally{if(local)URL.revokeObjectURL(img.src)}
  }
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d');
    if(!image||!ctx)return;
    const [zoom,x,y]=crop;
    const side=Math.min(image.naturalWidth,image.naturalHeight)*100/zoom;
    ctx.fillStyle='#fffaf0';
    ctx.fillRect(0,0,600,600);
    ctx.drawImage(image,(image.naturalWidth-side)*x/100,(image.naturalHeight-side)*y/100,side,side,0,0,600,600);
    if(!frame)return;
    const shade=ctx.createLinearGradient(0,325,0,600);
    shade.addColorStop(0,'transparent');
    shade.addColorStop(1,'#20100b');
    ctx.fillStyle=shade;
    ctx.fillRect(0,325,600,275);
    ctx.fillStyle=ctx.strokeStyle='#f9d790';
    ctx.strokeRect(17,17,566,566);
    ctx.strokeRect(22,22,556,556);
    // Repeated woven diamonds along the top and bottom borders.
    for(const row of [33,567])for(let i=33;i<=567;i+=12){
      ctx.save();ctx.translate(i,row);ctx.rotate(Math.PI/4);
      ctx.fillRect(-3,-3,6,6);ctx.restore();
    }
    ctx.textAlign='center';
    ctx.font='italic 48px Georgia, serif';
    ctx.fillStyle='#fff9ea';
    ctx.fillText(names,300,490,490);
    ctx.font='22px Georgia, serif';
    ctx.fillText(day,300,532,490);
  },[crop,frame,image,names,day]);
  return <section className="rounded-2xl border border-emerald-900/15 p-4 space-y-4 text-sm">
    <h3 className="font-semibold text-lg">Thumbnail WhatsApp</h3>
    <p>Gambar ini tampil saat tautan dibagikan ke publik. Sampul undangan tetap sama.</p>
    <div className="mx-auto max-w-72 overflow-hidden rounded-xl bg-emerald-950 text-white">
      <div role="img" aria-label="Pratinjau thumbnail" className="aspect-square bg-cover bg-center"
        style={{backgroundImage:'url("'+(config.chatPhoto||auto)+'")'}}/>
      <div className="p-3 space-y-1 break-words">
        <strong>{title}</strong><div className="text-xs text-emerald-50">{description}</div>
        <div className="text-xs opacity-75">undanganprabu.my.id</div>
      </div>
    </div>
    <label className="block">Unggah gambar khusus
      <input className="block w-full mt-2" type="file" accept="image/jpeg,image/png,image/webp"
        onChange={e=>{const file=e.target.files?.[0];if(file)void open(file);e.target.value=''}}/>
    </label>
    <p>Atau pilih foto untuk dipotong dan diberi bingkai</p>
    <div className="flex flex-wrap gap-2">
      {sources.map(([label,url])=>url && <button key={label} type="button" className="rounded-lg border px-3 py-2" onClick={()=>open(url)}>{label}</button>)}
    </div>
    {error&&<div role="alert">{error}</div>}
    {config.chatPhoto&&<button type="button" className="underline" onClick={()=>change({chatPhoto:undefined})}>Kembali ke gambar otomatis</button>}
    <label className="block">Judul tautan
      <input className="block w-full border p-2 rounded-lg" maxLength={90} placeholder={chatText({...config,chatTitle:''}).title} value={config.chatTitle||''} onChange={e=>change({chatTitle:e.target.value})}/>
    </label>
    <label className="block">Deskripsi tautan
      <textarea className="block w-full border p-2 rounded-lg" rows={3} maxLength={180} placeholder={chatText({...config,chatDescription:''}).description} value={config.chatDescription||''} onChange={e=>change({chatDescription:e.target.value})}/>
    </label>
    <small>Kosongkan untuk teks otomatis. Simpan undangan lalu bagikan tautan terbaru. Tampilan WhatsApp bisa berbeda.</small>
    <dialog ref={modal} onClose={()=>setImage(undefined)} className="m-auto rounded-2xl p-5 w-96 max-w-[94vw] backdrop:bg-black/60">
      <h3 className="font-semibold">Atur thumbnail</h3>
      <canvas ref={canvas} width={600} height={600} className="w-full my-3 rounded-lg"/>
      {['Zoom','Geser horizontal','Geser vertikal'].map((label,i)=><label key={label} className="block">{label}
        <input className="block w-full" type="range" min={i?0:100} max={i?100:300} value={crop[i]}
          onChange={e=>setCrop(crop.map((v,j)=>i===j?Number(e.target.value):v))}/>
      </label>)}
      <label className="block my-4"><input type="checkbox" checked={frame} onChange={e=>setFrame(e.target.checked)}/> Bingkai tenun emas · nama dan tanggal</label>
      <div className="flex justify-between">
        <button type="button" onClick={()=>modal.current?.close()}>Batal</button>
        <button type="button" className="bg-emerald-900 text-white rounded-lg px-4 py-2" onClick={()=>{
          change({chatPhoto:canvas.current!.toDataURL('image/jpeg',0.84)});
          modal.current?.close();
        }}>Pakai gambar</button>
      </div>
    </dialog>
  </section>
}
