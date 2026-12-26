// Separate IDs keep published invitations on their original artwork and transitions.
function collection(id:string,name:string,ink:string,deep:string,flower:string){
  return {name,ink,deep,flower,art:'/royal/'+id+'/pasangan.jpg',
    fabric:'/royal/'+id+'/kain.webp',house:'/royal/'+id+'/rumah.webp'};
}
export const textiles={
  palembang:{name:'Palembang 2',ink:'#66152c',deep:'#49091b',flower:'musi',
    art:'/palembang/pasangan.jpg',fabric:'/palembang/songket.webp',house:''},
  jawa2:collection('jawa2','Royal Jawa','#603622','#381a11','joglo'),
  sunda2:collection('sunda2','Royal Sunda','#194b68','#092a48','sunda'),
  batak2:collection('batak2','Royal Batak','#7d1d26','#300e14','batak'),
  minang:collection('minang','Royal Minang','#801333','#500621','musi'),
  bali:collection('bali','Royal Bali','#5d326e','#321437','garden'),
  lampung:collection('lampung','Royal Lampung','#863313','#452015','gold'),
  prabu2:collection('prabu2','Royal Prabumulih','#114948','#052e30','sage'),
};
export type TextileId=keyof typeof textiles;
export const textileIds=Object.keys(textiles) as TextileId[];
export function textile(theme:string){
  return Object.hasOwn(textiles,theme)?textiles[theme as TextileId]:undefined;
}
export const textileColors=Object.fromEntries(textileIds.map(id=>[id,{
  bg:'#fff8eb',text:textiles[id].ink,card:'#fffaf1',border:'#c19a57',accent:textiles[id].ink
}])) as Record<TextileId,{bg:string;text:string;card:string;border:string;accent:string}>;
