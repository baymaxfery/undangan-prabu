'use client';
import {useRef} from 'react';
import {gsap} from 'gsap';
import {useGSAP} from '@gsap/react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {songket} from './songket';

gsap.registerPlugin(useGSAP,ScrollTrigger);

export default function PalembangMotion({fabric}:{fabric:string}){
  const marker=useRef<HTMLSpanElement>(null);
  useGSAP(()=>{
    const root=marker.current?.parentElement;
    if(!root)return;
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const gate=root.querySelector<HTMLElement>('.songket-gate');
      const canvas=gate?.querySelector('canvas');
      const view=root.parentElement;
      const scroller=view && getComputedStyle(view).overflowY==='auto'?view:window;
      const image=new Image();
      let mesh:ReturnType<typeof songket>;
      const state={lift:0};
      const tl=gsap.timeline();
      if(gate && canvas && getComputedStyle(gate).visibility!=='hidden'){
        image.src=fabric;
        const width=Math.min(800,Math.round(gate.clientWidth*devicePixelRatio));
        canvas.width=width;
        canvas.height=Math.min(1600,Math.round(gate.clientHeight*devicePixelRatio));
        try{
          if(image.naturalWidth && image.complete)mesh=songket(canvas,image);
        }catch{ /* CSS fallback below */ }
        if(mesh){
          gate.style.background='none';
          mesh.render(0);
          tl.to(state,{lift:1,duration:2.45,ease:'power2.inOut',onUpdate:()=>mesh?.render(state.lift)});
        }else{
          tl.to(gate,{yPercent:-102,duration:2.05,ease:'power2.inOut'});
        }
        tl.set(gate,{visibility:'hidden'}).call(()=>{mesh?.dispose();mesh=undefined});
        tl.from(root.querySelector('.limas-portrait'),{scale:1.12,duration:2.4,ease:'power2.out'},.85)
          .from(root.querySelectorAll('.garden-entry>div:last-child>*'),{opacity:0,y:18,stagger:.15,duration:.8},1.3);
      }
      root.querySelectorAll<HTMLElement>('.pengantin>div,.janji blockquote,.agenda,.kisah article,.kenangan h3,.rsvp-card,.gift-card,.pamit h3').forEach(el=>{
        gsap.from(el,{opacity:0,y:26,duration:.8,ease:'power2.out',scrollTrigger:{
          trigger:el,start:'top 96%',scroller,once:true
        }});
      });
      const story=root.querySelector<HTMLElement>('.kisah');
      if(story)gsap.fromTo(story,{'--thread':0},{'--thread':1,scrollTrigger:{
        trigger:story,scroller,start:'top 75%',end:'bottom 65%',scrub:.4
      }});
      return ()=>{mesh?.dispose();gate?.style.removeProperty('background')};
    });
    return ()=>media.revert();
  },{scope:marker});
  return <span hidden ref={marker}/>;
}
