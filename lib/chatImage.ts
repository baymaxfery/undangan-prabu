import {textile} from './royal';
export const previewFile = /^cover-\d{10,16}-[a-z0-9]{1,32}\.jpg$/i;
export const mediaPath = '/storage/v1/object/public/media/';

import type { InvitationConfig } from '@/components/InvitationTemplate';

function clean(value:unknown, limit:number){
  return typeof value==='string' ? value.trim().slice(0,limit) : '';
}

export function chatText(cfg: InvitationConfig){
  const names = [cfg.groomName, cfg.brideName].filter(Boolean).join(' & ');
  const title = clean(cfg.chatTitle,90) || 'Undangan Pernikahan ' + names;
  // The editor stores a local calendar date. Avoid shifting it across time zones.
  const date = new Date(String(cfg.eventDate).slice(0, 10) + 'T00:00:00Z');
  const day = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('id-ID', {
    dateStyle: 'full', timeZone: 'UTC',
  });
  const description = clean(cfg.chatDescription,180) || [day, 'Kami mengundang Anda untuk hadir dan memberikan doa restu di hari bahagia kami.'].filter(Boolean).join(' · ');
  return {title,description,day,names};
}

export function chatArt(theme:string){
  const cloth=textile(theme);
  if(cloth)return [cloth.art.slice(1,-4),theme==='palembang'?1024:768,theme==='palembang'?1024:768] as const;
  const artwork: Record<string,[string,number,number]> = {

    kai:['kai/peron',1024,1024],
    prabumulih:['prabumulih/fajar',1024,1024],
    kemuning:['kemuning/cover',627,627],
    batak:['batak',627,1254], sunda:['sunda',627,1254],
    musi:['musi',900,1279], joglo:['taman',720,1151],
  };
  return Object.hasOwn(artwork,theme) ? artwork[theme] : ['undangan',720,900] as const;
}
