import {motion15} from './moves15.js';
import {profiles} from './profiles.js';
import {AnimationClip,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three';
export function decode({name,duration,table,tracks,rootMotion}){
 const arrays=table.map(s=>new Float32Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer));
 const clip=new AnimationClip(name,duration,tracks.map(([key,mode,t,v])=>{
  const ctor=key.endsWith('.quaternion')?QuaternionKeyframeTrack:VectorKeyframeTrack;
  return new ctor(key,arrays[t],arrays[v],mode)
 }));
 // The skeleton stays in a tracking camera frame. World travel is stored in metres.
 if(rootMotion){
  if(!Array.isArray(rootMotion)||rootMotion.length<2||!rootMotion.every((n,i)=>Number.isFinite(n)&&(!i||n>=rootMotion[i-1])))throw Error('Invalid root motion');
  clip.forwardAt=time=>{
   const f=Math.max(0,Math.min(1,time/duration))*(rootMotion.length-1),i=Math.min(rootMotion.length-2,Math.floor(f));
   return rootMotion[i]+(rootMotion[i+1]-rootMotion[i])*(f-i)
  }
 }
 return clip
}
export async function requestMotion(ex,body){
 if(ex.clip.startsWith('GYM15_'))return motion15(body,ex,profiles[ex.clip].i);
 const path='./clips/'+body.sex+'-'+ex.id+'.json?v='+(ex.id==='arnold-press'?'11.9.6':'11.7');
 const res=await fetch(path);
 if(!res.ok)throw Error('Motion '+res.status);
 const data=await res.text();
 const c=decode(JSON.parse(data));
 if(c.name!==ex.clip||!(c.duration>0)||!c.tracks.length||!c.validate()||c.tracks.some(t=>!body.bones[t.name.split('.')[0]]))throw Error('Invalid motion '+ex.id);
 if('caches' in window&&!navigator.serviceWorker?.controller){
  caches.open('joon-gym-lab-10.1').then(cache=>cache.put(path,new Response(data,{headers:{'Content-Type':'application/json'}}))).catch(()=>{})
 }
 return c
}
