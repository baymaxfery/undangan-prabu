'use client';

import { useEffect, useRef, useState } from 'react';
import { getSupabase } from '@/lib/supabase';
import Image from 'next/image';
import './joglo.css';
import './musi.css';
import './themes.css';
import './kemuning.css';
import './flora.css';
import './prabumulih.css';
import './kai.css';
import './palembang.css';
import {textile,textileColors} from '@/lib/royal';
import dynamic from 'next/dynamic';
const PalembangMotion = dynamic(()=>import('./PalembangMotion'),{ssr:false});
import AdatMotion from './AdatMotion';
import InvitationGate from './InvitationGate';
import { DEFAULT_PHOTO } from '@/lib/sample';
import RoyalChapters, { RoyalFarewell } from './RoyalChapters';
import { RoyalAtmosphere } from './RoyalScene';
import FloatingLeaves from '@/components/FloatingLeaves';

export interface InvitationConfig {
  theme: keyof typeof THEMES;
  font: 'font-script' | 'font-serif-elegant' | 'font-modern';
  groomName: string;
  groomParents: string;
  brideName: string;
  brideParents: string;
  eventDate: string;
  eventLocation: string;
  showResepsi: boolean;
  resepsiTime: string;
  resepsiLocation: string;
  quote: string;
  coverPhoto: string;
  useIllustration?:boolean;
  groomPhoto?: string;
  bridePhoto?: string;
  sharePhotoUrl?: string;
  chatPhoto?: string;
  chatTitle?: string;
  chatDescription?: string;
  chatVersion?: string;
  shareSquare?: boolean;
  showGallery?: boolean;
  galleryPhotos?: string[];
  showStory?: boolean;
  story1Title?: string;
  story1Desc?: string;
  story2Title?: string;
  story2Desc?: string;
  showMusic?: boolean;
  musicMode?: 'builtin' | 'custom';
  musicUrl?: string;
  showRsvp: boolean;
  showGift: boolean;
  bankName: string;
  bankNo: string;
  bankOwner: string;
}

interface RsvpItem {
  id: string;
  guest_name: string;
  attendance: string;
  message: string;
}

export const THEMES = {
  ...textileColors,
  kai: {bg:'#fff5e8',text:'#122844',card:'#fffaf2',border:'#d5a568',accent:'#163658'},
  prabumulih: {bg:'#fcf2de',text:'#103b3e',card:'#fff9ec',border:'#c59a50',accent:'#095353'},
  kemuning: {bg:'#faf2e3',text:'#183c33',card:'#fffaf0',border:'#c5a16a',accent:'#174737'},
  royal: { bg: '#fcf4df', text: '#39241c', card: '#fffaf0', border: '#d6b575', accent: '#713221' },
  sage: { bg: '#f3f6f4', text: '#2c3e35', card: '#ffffff', border: '#dbe4de', accent: '#5c7c67' },
  gold: { bg: '#fdfbf7', text: '#3d3122', card: '#ffffff', border: '#ede2cc', accent: '#b8860b' },
  rose: { bg: '#fff5f6', text: '#4a2c35', card: '#ffffff', border: '#f7dce1', accent: '#d46a7e' },
  dark: { bg: '#141417', text: '#f3f4f6', card: '#1f1f24', border: '#32323a', accent: '#d4af37' },
  joglo: { bg: '#fff4df', text: '#253e30', card: '#fffaf1', border: '#c59864', accent: '#772536' },
  batak: { bg:'#fff4e4', text:'#452022', card:'#fffaf1', border:'#b07a45', accent:'#881728' },
  sunda: { bg:'#faf8eb', text:'#223d32', card:'#fffaf6', border:'#ae8d56', accent:'#305949' },
  musi: { bg:'#fff3dd', text:'#572025', card:'#fffaf0', border:'#c18a53', accent:'#8c1528' },
  garden: { bg: '#f4f8f2', text: '#243b29', card: '#ffffff', border: '#d2e3cb', accent: '#4a7c59' },
};

export default function InvitationTemplate({
  invitationId,
  config,
  guestName,
  initialRsvps,
  preview,
}: {
  preview?: { skipGate?: boolean; opened: boolean; open: () => void };
  invitationId: string;
  config: InvitationConfig;
  guestName: string;
  initialRsvps: RsvpItem[];
}) {
  const [opened, setIsOpened] = useState(false);
  const isOpened = preview?.opened ?? opened;
  const songket=textile(config.theme);
  const usePhoto=songket && !config.useIllustration && config.coverPhoto && config.coverPhoto!==DEFAULT_PHOTO;
  const textileStyle=songket ? {
    '--fabric':'url('+songket.fabric+')','--scene':'url('+songket.art+')',
    '--deep':songket.deep,'--ink':songket.ink,
    '--house':songket.house?'url('+songket.house+')':'none','--bouquet':'url(/flora/'+songket.flower+'.svg)'
  } as React.CSSProperties:undefined;
  const photoTheme = ['garden','dark','rose','gold','sage'].includes(config.theme);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ticket,setTicket]=useState('');
  const [notice,setNotice]=useState('');
  useEffect(()=>{
    const timer=setTimeout(()=>setTicket(new URLSearchParams(location.hash.slice(1)).get('tamu')||''),0);
    return ()=>clearTimeout(timer);
  },[]);
  const [rsvps, setRsvps] = useState<RsvpItem[]>(initialRsvps);
  const [rsvpName, setRsvpName] = useState(guestName !== 'Bapak/Ibu/Saudara/i' ? guestName : '');
  const [attendance, setAttendance] = useState('hadir');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [countdown, setCountdown] = useState({ d: '00', h: '00', m: '00', s: '00' });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const melodyTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const t = THEMES[config.theme] || THEMES.sage;
  const coupleShort = `${config.groomName.split(' ')[0]} & ${config.brideName.split(' ')[0]}`;
  const showMusic = config.showMusic ?? true;

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = new Date(config.eventDate).getTime() - Date.now();
      if (isNaN(diff) || diff <= 0) return;
      setCountdown({
        d: String(Math.floor(diff / 86400000)).padStart(2, '0'),
        h: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'),
        m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
        s: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [config.eventDate]);

  useEffect(() => {
    return () => {
      if (melodyTimerRef.current) clearInterval(melodyTimerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  function startMusic() {
    if (!showMusic) return;
    setIsPlaying(true);

    if (config.musicMode === 'custom' && config.musicUrl && audioRef.current) {
      audioRef.current.play().catch(() => {});
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    const notes = [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66];
    let step = 0;

    const playNote = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      step++;
    };

    playNote();
    if (melodyTimerRef.current) clearInterval(melodyTimerRef.current);
    melodyTimerRef.current = setInterval(playNote, 700);
  }

  function stopMusic() {
    setIsPlaying(false);
    if (audioRef.current) audioRef.current.pause();
    if (melodyTimerRef.current) {
      clearInterval(melodyTimerRef.current);
      melodyTimerRef.current = null;
    }
  }

  function handleOpenInvitation(event: React.MouseEvent<HTMLButtonElement>) {
    const open = () => preview ? preview.open() : setIsOpened(true);
    const panel = event.currentTarget.closest('.cover-panel');
    if (songket && panel && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if(panel.classList.contains('exiting'))return;
      panel.classList.add('exiting');
      window.setTimeout(()=>{if(panel.isConnected)open()},290);
    } else open();
    if (!preview && showMusic && !isPlaying) startMusic();
  }

  async function handleRsvpSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (preview || !rsvpName.trim() || !message.trim()) return;
    setSending(true);
    const supabase = getSupabase();

    const { data, error } = ticket ? await supabase.rpc('reply_to_guest',{
      p_guest:ticket,p_invitation:invitationId,p_attendance:attendance,p_message:message.trim()
    }).single<RsvpItem>() : await supabase.rpc('submit_public_rsvp', {
      p_invitation: invitationId, p_name: rsvpName.trim(),
      p_attendance: attendance, p_message: message.trim()
    }).single<RsvpItem>();

    setSending(false);
    if (!error && data) {
      setRsvps(prev=>[data,...prev.filter(item=>item.id!==data.id)]);
      setNotice('Terima kasih, jawaban Anda tersimpan.');
      setMessage('');
    }else setNotice('Jawaban gagal disimpan. Periksa tautan atau coba lagi.');
  }

  const formattedDate = config.eventDate
    ? new Date(config.eventDate).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <div style={textileStyle} className={`flowers-${config.theme} ${songket?"royal-cloth":""} prabu-royal joglo shared relative flex justify-center [overflow-wrap:anywhere] ${preview ? 'h-full' : 'min-h-dvh'}`}>
      {isOpened && (
        <div aria-hidden="true" className={`petal-layer ${preview ? 'absolute' : 'fixed'} inset-0 mx-auto max-w-md z-30 pointer-events-none`}>
          <AdatMotion theme={config.theme} mode="petals" />
        </div>
      )}
      {!preview && config.musicMode === 'custom' && config.musicUrl && (
        <audio ref={audioRef} src={config.musicUrl} loop />
      )}

      <div
        className={`w-full max-w-md shadow-2xl relative ${preview ? 'overflow-y-auto' : 'overflow-clip'}`}
        style={{ backgroundColor: t.bg, color: t.text }}
      >
        {config.theme === 'garden' && <FloatingLeaves fullScreen />}
        {/* Sampul Pembuka (Dikirim Untuk Siapa) */}
        {!isOpened && (
          <div className="fixed inset-0 z-50 flex justify-center bg-black/80 overflow-auto">
            <div className="cover-panel w-full max-w-md relative flex flex-col justify-between items-center text-center px-6 py-8 text-white min-h-full h-fit">
              {photoTheme && <Image fill unoptimized loading="eager"
                src={config.coverPhoto || DEFAULT_PHOTO}
                alt="Cover"
                className="absolute inset-0 w-full h-full object-cover brightness-50"
              />}
              <RoyalAtmosphere /><AdatMotion theme={config.theme} />
              {songket && <div className="songket-face" aria-hidden="true"/>}
              <div className="relative z-10 mt-12 w-full">
                <p className="text-xs uppercase tracking-[0.25em] opacity-85 mb-2">
                  Undangan Pernikahan
                </p>
                <h1 className={`${config.font} text-5xl`}>{coupleShort}</h1>
                <p className="cover-date">{formattedDate}</p>
              </div>

              <div className="relative z-10 w-full my-6 space-y-4">
                {config.theme==='kai' && <div className="rail-route">
                  <span>Pertemuan</span><i aria-hidden="true"/><span>Pelaminan</span>
                </div>}
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4">
                  <p className="text-xs opacity-80 mb-1">Kepada Yth. Bapak/Ibu/Saudara/i:</p>
                  <p className="text-base font-bold">{guestName}</p>
                </div>
                <button
                  onClick={handleOpenInvitation}
                  style={{ backgroundColor: t.accent }}
                  className="w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-lg"
                >
                  Buka Undangan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tombol Musik Melayang */}
        {isOpened && !preview && showMusic && (
          <button
            onClick={() => (isPlaying ? stopMusic() : startMusic())}
            title={isPlaying ? 'Matikan Musik' : 'Putar Musik'}
            className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full bg-black/75 text-white border border-white/30 flex items-center justify-center shadow-lg"
          >
            <svg
              className={`w-5 h-5 ${isPlaying ? 'animate-spin' : ''}`}
              style={{ animationDuration: '5s' }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
          </button>
        )}

        {isOpened && <div className="invitation-body">
        {songket ? <>
          {!preview?.skipGate && <div className="songket-gate" aria-hidden="true"><canvas/></div>}
          <PalembangMotion key={config.theme} fabric={songket.fabric}/>
        </> : !preview?.skipGate && <InvitationGate/>}
        <section className="garden-entry">
          {songket && <span className="limas-portrait">
            {usePhoto && <Image src={config.coverPhoto} unoptimized fill loading="eager" alt={coupleShort} className="object-cover object-center"/>}
          </span>}
          {photoTheme && <Image alt="" unoptimized fill src={config.coverPhoto || DEFAULT_PHOTO} className="entry-photo" />}
          <RoyalAtmosphere/>
          {config.theme === 'musi' && <AdatMotion theme={config.theme} mode="birds"/>}
          <div><p>{config.theme==='kai'?'Dua hati · Satu tujuan':'Hari Pernikahan'}</p><h2 className={config.font}>{coupleShort}</h2><span>{formattedDate}</span></div>
        </section>
        {!songket && <div hidden={ !config.coverPhoto || config.coverPhoto === DEFAULT_PHOTO} className="portrait relative min-h-96 flex flex-col justify-end p-8 text-center text-white">
          <Image unoptimized width={800} height={1000}
            src={config.coverPhoto || DEFAULT_PHOTO}
            alt="Mempelai"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>}

        {/* Isi Undangan */}
        <div className="royal-inside text-center">
          <RoyalChapters config={config} date={formattedDate} countdown={countdown}/>
          {/* RSVP */}
          {config.showRsvp && (
            <div
              className="rsvp-card rounded-2xl p-5 border shadow-sm text-left space-y-3"
              style={{ backgroundColor: t.card, borderColor: t.border }}
            >
              <p className="text-xs font-bold text-center uppercase tracking-wider opacity-80">
                RSVP & Ucapan Doa
              </p>
              <p role="status">{notice || (ticket?'Kirim lagi untuk memperbarui jawaban Anda.':'')}</p>
              <p className="text-sm mb-3">Jawaban Anda hanya dibagikan kepada pemilik undangan.</p>
              <form onSubmit={handleRsvpSubmit} className="space-y-2.5">
                <input
                  type="text"
                  required
                  readOnly={!!ticket} value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full text-xs p-2.5 rounded-lg border bg-white text-slate-800"
                />
                <select
                  value={attendance}
                  onChange={(e) => setAttendance(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border bg-white text-slate-800"
                >
                  <option value="hadir">Hadir</option>
                  <option value="tidak_hadir">Berhalangan Hadir</option>
                </select>
                <textarea
                  required
                  rows={2}
                  maxLength={2000} value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tulis ucapan & doa..."
                  className="w-full text-xs p-2.5 rounded-lg border bg-white text-slate-800"
                />
                <button
                  type="submit"
                  disabled={!!preview || sending}
                  style={{ backgroundColor: t.accent }}
                  className="w-full text-white text-xs py-2.5 rounded-lg font-semibold"
                >
                  {preview ? 'Pratinjau • pengiriman nonaktif' : sending ? 'Mengirim...' : 'Kirim Ucapan'}
                </button>
              </form>

              <div className="space-y-2 pt-2 max-h-48 overflow-y-auto">
                {rsvps.map((item) => (
                  <div key={item.id} className="bg-black/5 rounded-lg p-2.5 text-xs">
                    <span className="font-bold">{item.guest_name}</span>{' '}
                    <span className="text-[10px] opacity-60">({item.attendance})</span>
                    <p className="mt-1 opacity-85">{item.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Amplop Digital */}
          {config.showGift && (
            <div
              className="gift-card rounded-2xl p-5 border shadow-sm space-y-2"
              style={{ backgroundColor: t.card, borderColor: t.border }}
            >
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Amplop Digital</p>
              <p className="text-sm font-semibold">{config.bankName} - {config.bankNo}</p>
              <p className="text-xs opacity-75">a.n {config.bankOwner}</p>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(config.bankNo);
                  alert('Nomor rekening disalin!');
                }}
                className="text-xs px-4 py-1.5 rounded-full border border-current/30 font-medium"
              >
                Salin Rekening
              </button>
            </div>
          )}

          <RoyalFarewell names={coupleShort}/>
        </div>
        </div>}
      </div>
    </div>
  );
}