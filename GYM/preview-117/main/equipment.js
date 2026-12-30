import {kit15} from './kit15.js';
import {profiles} from './profiles.js';
import {install} from './props.js';
import * as T from 'three';
const V=(...xyz)=>new T.Vector3(...xyz),Y=V(0,1,0);
const dumbbells=new Set(['Shoulder_Press','Lateral_Raise','Bent_Over_Raise','Front_Raise','Shrug','Curl','Hammer_Curl','Wrist_Curl','Reverse_Wrist','Incline_Press']);
const legacy=new Set(['Shoulder_Press','Lateral_Raise','Bent_Over_Raise','Squat']);
export const usesBells=clip=>dumbbells.has(clip);
// Target height and depth, viewing angle, vertical and horizontal spans, camera slope.
// Distances are relative to stature so both rigs fit in the same exercise view.
export const framing={
 Front_Raise:[49,6,.99,113,73,.10],Face_Pull:[50,7,1.05,115,85,.10],
 Push_Up:[17,0,1.29,56,129,.32],Incline_Press:[38,-5,1.04,105,99,.23],
 Bench_Press:[34,-7,1.05,91,125,.33],Cable_Fly:[51,4,.26,116,120,.12],
 Lat_Pulldown:[48,4,2.43,111,98,.14],Cable_Row:[36,18,1.34,90,102,.20],
 Shrug:[50,0,Math.PI-.34,112,65,.1],Curl:[49,3,.51,113,68,.09],Hammer_Curl:[49,3,.83,113,68,.09],
 Pushdown:[49,6,1.09,114,75,.14],Wrist_Curl:[37,9,.93,99,84,.32],Reverse_Wrist:[37,9,.93,99,84,.32],
 Crunch:[18,1,1.29,58,130,.36],Side_Plank:[30,0,.21,84,125,.18],
 Bird_Dog:[17,6,1.31,64,142,.32],Knee_Raise:[50,2,.86,113,70,.08],
 Abduction:[38,8,.29,104,82,.34],Leg_Curl:[41,17,1.14,99,98,.15],
 Calf_Raise:[51,0,2.27,117,68,.04],Toe_Raise:[49,0,1.27,113,69,.04]
};
for(const [k,p] of Object.entries(profiles))framing[k]=p.camera;
export function apparatus(scene){
 const rig=new T.Group();scene.add(rig);
 const material=(color,metalness=.35,roughness=.37)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const pad=material(0x283739,.12,.58),steel=material(0x93a5a6,.68),frame=material(0x405457,.56),edge=material(0x04d793,.26),rubber=material(0x141c20,.13),wire=material(0xb6d1cf,.38);
 const unit=new T.CylinderGeometry(1,1,1,24),cube=new T.BoxGeometry();
 let movers=[],body,scale,hasMat=false;
 function item(geometry,mat){
  const mesh=new T.Mesh(geometry,mat);rig.add(mesh);return mesh
 }
 function rod(a,b,r,mat=steel){
  const o=item(unit,mat);const move=(p,q)=>{
   const d=q.clone().sub(p);
   o.position.lerpVectors(p,q,.5);o.scale.set(r,Math.max(.001,d.length()),r);
   if(d.lengthSq()>1e-8)o.quaternion.setFromUnitVectors(Y,d.normalize())
  };
  move(a,b);return move
 }
 function box(x,y,z,w,h,d,mat,rx=0){
  const o=item(cube,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.x=rx;return o
 }
 function node(k){return body.bones[k].getWorldPosition(V()).multiplyScalar(1/scale)}
 const live=(r,mat,fn)=>{const move=rod(V(),Y,r,mat);movers.push((...args)=>move(...fn(...args)))};
 const seat=(y,back=false)=>{
  box(0,y-1.5,3,21,3,21,pad);box(0,y-3.1,3,21,.35,20,edge);
  rod(V(0,1,1),V(0,y-3,1),2.7,frame);box(0,1,1,26,2,21,rubber);
  if(back){box(0,y+14,-8.4,18,29,3,pad);rod(V(0,2,-10.6),V(0,y+25,-10.6),1.5,frame)}
 };
 function set(clip,b){
  rig.clear();rig.visible=true;movers=[];body=b;scale=b.height/100;rig.scale.setScalar(scale);
  hasMat=['Crunch','Push_Up','Bird_Dog','Side_Plank'].includes(clip);
  if(!clip||legacy.has(clip))return;
  const hip=node('Pelvis').y;
  if(profiles[clip]){hasMat=profiles[clip].kit.includes('mat');(profiles[clip].i>=121?kit15:install)(profiles[clip],{rod,box,node,live,seat,movers,hip,pad,steel,frame,edge,rubber,wire,V,body,scale});return}
  if(hasMat){
   const side=clip==='Side_Plank';
   box(0,-.53,0,side?112:44,.9,side?41:115,pad);
   for(const s of [-1,1])box(side?0:21*s,-.06,side?19*s:0,side?110:.22,.12,side?.22:113,edge)
  }
  if(['Lat_Pulldown','Cable_Row','Wrist_Curl','Reverse_Wrist','Leg_Curl','Abduction'].includes(clip))seat(hip-6.2,['Leg_Curl','Abduction'].includes(clip));
  if(clip==='Wrist_Curl'||clip==='Reverse_Wrist'){
   const y=node('Forearm_L').y-3.3;
   box(0,y-1.3,17.8,33,2.6,12,pad);
   for(const s of [-1,1])rod(V(15*s,0,18),V(15*s,y-2,18),1.1,frame)
  }
  if(clip==='Bench_Press'||clip==='Incline_Press'){
   const theta=clip==='Bench_Press'?0:.56;
   const base=hip-7.4;
   box(0,base-1.65,6,17,3.3,12,pad);
   box(0,base-1.65+23*Math.sin(theta),-23*Math.cos(theta),17,3.3,46,pad,theta);
   for(const z of [-32,6]){
    box(0,1,z,27,2,4,rubber);
    rod(V(0,1,z),V(0,base-3,z),1.7,frame)
   }
   rod(V(0,base-4,-36),V(0,base-4,10),1.5,frame);
   if(theta)rod(V(0,base-5,-34),V(0,base+12,-23),1.4,steel);
   else{
    const segment=(a,b,r,mat)=>live(r,mat,(_,__,p)=>[p.clone().add(V(a,0,0)),p.clone().add(V(b,0,0))]);
    segment(-48,48,.77,steel);
    for(const s of [-1,1]){
     segment(31*s,34*s,9.1,rubber);segment(34*s,36.2*s,8,pad);
     segment(36.2*s,36.6*s,5.6,edge);segment(36.6*s,42*s,1.65,steel)
    }
   }
  }
  if(clip==='Lat_Pulldown'){
   live(.86,steel,(_,__,p)=>[p.clone().add(V(-27,0,0)),p.clone().add(V(27,0,0))]);
   live(.19,wire,(_,__,p)=>[p,V(0,105,12)]);
   rod(V(-12,35,12),V(12,35,12),3.2,pad);
   for(const s of [-1,1])live(1.08,rubber,(_,__,p)=>[p.clone().add(V(18*s,0,0)),p.clone().add(V(26*s,0,0))])
  }
  if(clip==='Cable_Row'){
   // The fixed soles of the row clip slope forward. Keep the plate face just
   // outside both soles, in the same stature-relative coordinates as the seat.
   const z=b.sex==='Female'?52.32:51.99;
   box(0,9,z,26,21.6,2,frame,.99);
   box(0,2.2,z-8,7,1.5,2,frame);
   box(0,1,26,8,2,45,rubber)
  }
  if(['Face_Pull','Pushdown','Cable_Row'].includes(clip)){
   const row=clip==='Cable_Row',down=clip==='Pushdown';
   const anchor=row?V(0,34,63):down?V(0,104,31):V(0,87,65);
   // The two ends share a fixed-length attachment. Only the cable pays out.
   // Locate the junction on the bisecting plane of the two grip points.
   const length=row?8.4:down?13.5:21.5;
   const joint=V(),axis=V();
   movers.push((a,b,p)=>{
    axis.subVectors(a,b).normalize();
    joint.subVectors(anchor,p).addScaledVector(axis,-joint.dot(axis)).normalize();
    joint.multiplyScalar(Math.sqrt(Math.max(0,length**2-a.distanceToSquared(p)))).add(p)
   });
   live(.21,wire,()=>[joint,anchor]);
   for(const i of [0,1]){
    live(row?.61:.63,row?steel:rubber,(a,b)=>[i?b:a,joint]);
    live(.93,frame,(a,b)=>{const h=i?b:a;return [h.clone().lerp(joint,-.1),h.clone().lerp(joint,.24)]})
   }
  }
  if(clip==='Cable_Fly')for(const s of [-1,1]){
   const anchor=V(s*55,103,-23);
   const link=p=>p.clone().lerp(anchor,.15);
   live(.18,wire,(a,b)=>[link(s>0?a:b),anchor]);
   live(.76,rubber,(a,b)=>{const h=s>0?a:b;return [h.clone().add(V(0,3,0)),h.clone().add(V(0,-3,0))]});
   for(const j of [-1,1])live(.31,steel,(a,b)=>{const h=s>0?a:b;return [h.clone().add(V(0,j*3,0)),link(h)]})
  }
  if(clip==='Leg_Curl'){
   const roller=()=>{
    const k=node('Shin_L'),foot=node('Foot_L'),d=foot.clone().sub(k).normalize();
    return k.lerp(foot,.79).add(V(0,-d.z,d.y).multiplyScalar(5))
   };
   live(3.1,pad,()=>{const r=roller();return [r.clone().setX(-13),r.setX(13)]});
   for(const s of [-1,1])live(.92,frame,()=>[node('Shin_L').setX(s*13),roller().setX(s*13)])
  }
  if(clip==='Abduction')for(const s of [-1,1]){
   const thigh=()=>node('Shin_'+(s>0?'L':'R')).add(V(s*5.6,0,-2));
   live(2.25,pad,()=>{const p=thigh();return [p.clone().add(V(0,-5,0)),p.add(V(0,5,0))]});
   live(.98,frame,()=>[V(s*8,hip-9,1),thigh().add(V(0,-5,0))])
  }
 }
 function update(bells,distance=0){
  if(!movers.length)return;
  const [l,r]=bells.map(o=>o.position.clone().multiplyScalar(1/scale));
  const mid=l.clone().lerp(r,.5);for(const fn of movers)fn(l,r,mid,distance/scale,bells)
 }
 return {rig,set,update,get hasMat(){return hasMat},viewFrom(above){rig.visible=!hasMat||above}}
}
