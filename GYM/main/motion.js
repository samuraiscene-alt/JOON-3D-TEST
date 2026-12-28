import {AnimationClip,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three';
export function decode({name,duration,table,tracks}){
 const arrays=table.map(s=>new Float32Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer));
 return new AnimationClip(name,duration,tracks.map(([key,mode,t,v])=>{
  const ctor=key.endsWith('.quaternion')?QuaternionKeyframeTrack:VectorKeyframeTrack;
  return new ctor(key,arrays[t],arrays[v],mode)
 }))
}
export async function requestMotion(ex,body){
 const path='./clips/'+body.sex+'-'+ex.id+'.json?v=10.0';
 const res=await fetch(path);
 if(!res.ok)throw Error('Motion '+res.status);
 const data=await res.text();
 const c=decode(JSON.parse(data));
 if(c.name!==ex.clip||!(c.duration>0)||!c.tracks.length||!c.validate()||c.tracks.some(t=>!body.bones[t.name.split('.')[0]]))throw Error('Invalid motion '+ex.id);
 if('caches' in window&&!navigator.serviceWorker?.controller){
  caches.open('joon-gym-main-10.1').then(cache=>cache.put(path,new Response(data,{headers:{'Content-Type':'application/json'}}))).catch(()=>{})
 }
 return c
}
