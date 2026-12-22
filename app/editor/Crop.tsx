import { useEffect, useRef, useState } from 'react';

export default function Crop({file,close}:{file:File;close:(result?:File)=>void}){
  const modal=useRef<HTMLDialogElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [image,setImage]=useState<HTMLImageElement>();
  const [zoom,setZoom]=useState(1);
  const [x,setX]=useState(50);
  const [y,setY]=useState(50);
  const [error,setError]=useState(false);
  useEffect(()=>{
    modal.current?.showModal();
    const src=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>setImage(img);
    img.onerror=()=>setError(true);
    img.src=src;
    return ()=>URL.revokeObjectURL(src);
  },[file]);
  useEffect(()=>{
    if(!image || !canvas.current) return;
    const ctx=canvas.current.getContext('2d');
    const scale=Math.max(960/image.width,1200/image.height)*zoom;
    const w=image.width*scale,h=image.height*scale;
    ctx?.clearRect(0,0,960,1200);
    ctx?.drawImage(image,(960-w)*x/100,(1200-h)*y/100,w,h);
  },[image,zoom,x,y]);
  return <dialog className="cropper" ref={modal} onCancel={()=>close()}>
    <h2>Atur foto</h2>
    {error ? <p>Foto gagal diproses. Coba JPG atau PNG.</p> : <>
      <canvas ref={canvas} width={960} height={1200}/>
      <label>Perbesar<input type="range" min="1" max="4" step=".01" value={zoom} onChange={e=>setZoom(+e.target.value)}/></label>
      <label>Horizontal<input type="range" value={x} onChange={e=>setX(+e.target.value)}/></label>
      <label>Vertikal<input type="range" value={y} onChange={e=>setY(+e.target.value)}/></label>
    </>}
    <div className="flex justify-between mt-4">
      <button onClick={()=>close()}>Batal</button>
      <button className="pine" onClick={()=>close(file)}>Pakai asli</button>
      <button className="pine" disabled={!image||error} onClick={()=>canvas.current?.toBlob(blob=>{
        if(blob) close(new File([blob],'foto.webp',{type:blob.type}));
        else setError(true);
      },'image/webp',.9)}>Potong</button>
    </div>
  </dialog>;
}
