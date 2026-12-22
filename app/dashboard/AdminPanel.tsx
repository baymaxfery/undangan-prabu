"use client";
import { useEffect, useState } from "react";
import { account } from "@/lib/supabase";

type Past = {id:string; slug:string; couple:string; event_day:string; revision:string};

export default function AdminPanel() {
  const [admin,setAdmin] = useState(false);
  const [open,setOpen] = useState(false);
  useEffect(()=>{
    let live=true;
    const client=account();
    const {data:{subscription}}=client.auth.onAuthStateChange((event)=>{
      if(event==="SIGNED_OUT") setAdmin(false);
    });
    client.rpc("is_invitation_admin").then(({data})=>{
      if(live) setAdmin(data===true);
    });
    return ()=>{live=false;subscription.unsubscribe()};
  },[]);
  if(!admin) return null;
  return <div className="past-panel">
    <button className="solid" aria-expanded={open} onClick={()=>setOpen(!open)}>
      {open?"Tutup panel admin":"Admin · Undangan lama"}
    </button>
    {open && <PastList/>}
  </div>;
}

function PastList(){
  const [rows,setRows]=useState<Past[]>([]);
  const [query,search]=useState("");
  const [message,say]=useState("Memuat undangan…");
  const [selected,select]=useState<Past|null>(null);
  const [typed,type]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    let live=true;
    account().rpc("list_past_invitations").then(({data,error})=>{
      if(!live)return;
      setRows(data||[]);
      say(error?"Gagal memuat daftar. Periksa akses admin.":data?.length?"":"Belum ada acara yang lewat.");
    });
    return ()=>{live=false};
  },[]);
  async function remove(item:Past){
    if(busy||typed!==item.slug)return;
    setBusy(true);
    try{
      const {data,error}=await account().rpc("delete_past_invitation",{
        p_id:item.id,p_slug:typed,p_revision:item.revision
      });
      if(error||data!==true){
        say("Penghapusan gagal atau data berubah. Muat ulang untuk memeriksa.");
        return;
      }
      location.reload();
    }catch{
      say("Muat ulang untuk memastikan status penghapusan.");
    }finally{setBusy(false)}
  }
  const filtered=rows.filter(r=>(r.couple+" "+r.slug).toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="past-list">
    <h2>Acara yang sudah lewat</h2>
    <p>Semua pelanggan · Sebelum hari ini (WIB) · Terlama dahulu</p>
    <input aria-label="Cari undangan lama" type="search" placeholder="Cari pasangan atau nama link" value={query}
      disabled={busy} onChange={e=>{search(e.target.value);select(null)}}/>
    <p role="status">{message||(!filtered.length?"Tidak ada hasil.":"")}</p>
    {filtered.map(item=><div key={item.id} className="past-item">
      <time dateTime={item.event_day}>{new Date(item.event_day+"T00:00:00Z").toLocaleDateString("id-ID",{dateStyle:"long",timeZone:"UTC"})}</time>
      <h3>{item.couple}</h3>
      <span>/{item.slug}</span>
      {selected!==item ? <button disabled={busy} onClick={()=>{select(item);type("")}}>Hapus</button> :
        <form onSubmit={e=>{e.preventDefault();void remove(item)}}>
          <p>Undangan, daftar tamu, dan RSVP akan dihapus permanen. File media tetap tersimpan.</p>
          <p>Ketik <b>{item.slug}</b> untuk konfirmasi.</p>
          <input autoFocus autoComplete="off" aria-label="Konfirmasi nama link" value={typed} disabled={busy} onChange={e=>type(e.target.value)}/>
          <button type="button" disabled={busy} onClick={()=>select(null)}>Batal</button>
          <button className="danger" disabled={busy||typed!==item.slug}>{busy?"Menghapus…":"Hapus permanen"}</button>
        </form>}
    </div>)}
  </div>
}
