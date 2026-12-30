import {profiles} from './profiles.js';
import * as T from 'three';
const v=(...a)=>new T.Vector3(...a);
const keys={
 Shoulder_Press:'grip',Lateral_Raise:'grip',Bent_Over_Raise:'grip',Front_Raise:'grip',
 Face_Pull:'grip',Push_Up:'Chest',Incline_Press:'grip',Bench_Press:'grip',
 Cable_Fly:'grip',Lat_Pulldown:'grip',Cable_Row:'grip',Shrug:'UpperArm',Curl:'grip',
 Hammer_Curl:'grip',Pushdown:'grip',Wrist_Curl:'grip',Reverse_Wrist:'grip',
 Crunch:'Neck',Side_Plank:null,Bird_Dog:['Hand','Foot'],Knee_Raise:'Shin',
 Squat:'Pelvis',Abduction:'Shin',Leg_Curl:'Foot',Calf_Raise:'Foot',Toe_Raise:'Toes'
};
for(const [k,p] of Object.entries(profiles))keys[k]=p.follow;
// Use an isolated bind-pose skeleton. Sampling never seeks or modifies the displayed rig.
export function makeSampler(body){
 const pelvis=body.bones.Pelvis;
 const root=new T.Group();
 root.applyMatrix4(pelvis.parent.matrixWorld);
 root.add(pelvis.clone(true));
 const mixer=new T.AnimationMixer(root),cache=new Map();
 const h=body.height;
 function targets(clip){
  const kind=keys[clip],active=body.sides?.[clip]===-1?1:0;
  if(kind===undefined)throw Error('Missing trajectory target '+clip);
  if(!kind)return [];
  const result=[];
  for(const base of [kind].flat()){
   const mid=['Chest','Neck','Pelvis'].includes(base);
   for(const i of mid?[0]:[0,1]){if(base==="grip"&&((profiles[clip]?.bells===1&&i!==profiles[clip].hand)||([34,124,131,137,151,152].includes(profiles[clip]?.i)&&i!==active)))continue;
    const sign=i?-1:1;
    const name=mid?base:(base==='grip'?'Hand':base)+(i?'_R':'_L');
    const bone=root.getObjectByName(name);
    if(!bone)throw Error('Missing joint '+name);
    const local=base==='grip'?v().setFromMatrixPosition(body.grip[i]):v();
    // Offset the whole trace in world space, preserving its exact tangent.
    const offset=v();
    if(mid)offset.set(.126,0,clip==='Squat'?-.05:0);
    else if(clip==='Calf_Raise')offset.set(sign*.042,0,-.042);
    else if(clip==='Toe_Raise')offset.set(sign*.034,0,.026);
    else if(clip==='Shrug')offset.set(sign*.067,.025,0);
    else if(base==='Shin')offset.set(sign*.061,.018,.024);
    else if(clip==='Bird_Dog')offset.set(sign*.035,.045,0);
    else if(base==='Foot')offset.set(sign*.044,0,0);
    else if(clip==='Bench_Press'||clip==='Lat_Pulldown')offset.set(sign*.052,0,0);
    else if(clip==='Lateral_Raise'||clip==='Bent_Over_Raise')offset.set(sign*.046,-.048,0);
    else offset.set(sign*.05,.012,.015);
    const ix=profiles[clip]?.i;
    if([124,151,152].includes(ix))offset.set(0,.066,.015);
    if([125,126,134,147,148].includes(ix))offset.set(sign*.056,.016,.06);
    if(ix===144)offset.set(.16,-.39,0);
    if(ix===145)offset.set(sign*.09,0,0);
    if(ix===122)offset.set(sign*.09,.03,0);
    result.push({name,local,bone,offset:offset.multiplyScalar(h),points:[]})
   }
  }
  return result
 }
 return clip=>{
  if(!clip)return [];
  const key=clip+(body.sides?.[clip]===-1?"_R":"_L");if(cache.has(key))return cache.get(key);
  const tracks=targets(clip);
  if(tracks.length){
   const action=mixer.clipAction(body.clips.get(clip));
   const travel=action.getClip().forwardAt; for(const t of tracks)t.forwardAt=travel;const duration=action.getClip().duration,n=Math.round(duration*48);
   action.reset().setLoop(T.LoopOnce,1).play();action.clampWhenFinished=true;
   for(let j=0;j<=n;j++){
    action.time=j*duration/n;mixer.update(0);root.updateMatrixWorld(true);
    for(const t of tracks)t.points.push(t.local.clone().applyMatrix4(t.bone.matrixWorld).add(t.offset).addScaledVector(v(0,0,1),travel?.(action.time)||0))
   }
   action.stop();mixer.uncacheClip(action.getClip());
   for(const t of tracks){
    t.duration=duration;t.lengths=[0];
    for(let j=1;j<=n;j++)t.lengths.push(t.lengths[j-1]+t.points[j].distanceTo(t.points[j-1]));
   }
  }
  if(cache.size>=4)cache.delete(cache.keys().next().value);cache.set(key,tracks);
  return tracks
 }
}
// Find a short moving arc without crossing a reversal or tracing a stationary limb.
export function segment(track,time,h){
 const {points:p,lengths:s,duration}=track,n=p.length-1;
 const f=Math.min(n,Math.max(0,time*n/duration)),i=Math.min(n-1,Math.floor(f));
 const tangent=v().subVectors(p[i+1],p[i]);
 if(tangent.length()<h*.000017)return null;
 tangent.normalize();
 let a=i,b=i+1;
 const delta=v();
 while(a>0&&s[i]-s[a]<h*.117&&delta.subVectors(p[a],p[a-1]).dot(tangent)>h*1e-7)a--;
 while(b<n&&s[b]-s[i+1]<h*.05&&delta.subVectors(p[b+1],p[b]).dot(tangent)>h*1e-7)b++;
 const at=s[i]+(f-i)*(s[i+1]-s[i]);
 const end=Math.min(s[b],at+h*.039),start=Math.max(s[a],end-h*.143);
 if(end-start<h*.013)return null;
 const head=Math.min(h*.026,(end-start)*.49);
 let j=a;
 const sample=d=>{
  while(j<b-1&&s[j+1]<d)j++;
  return v().lerpVectors(p[j],p[j+1],(d-s[j])/(s[j+1]-s[j]))
 };
 const path=[];
 for(let k=0;k<=10;k++)path.push(sample(start+(end-head-start)*k/10));
 const tip=sample(end);
 if(tip.clone().sub(path[10]).dot(tangent)<=0)return null;
 const shift=track.forwardAt?.(time);if(shift){for(const point of path)point.z-=shift;tip.z-=shift}return {path,tip,head,tangent,i}
}
// Each arrow is one reusable mesh in the same 3D scene as the rig and equipment.
export function makeArrows(scene){
 const count=8,rings=13,arrows=[];
 const mat=new T.MeshBasicMaterial({color:0x399bff,toneMapped:false,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,opacity:.97,forceSinglePass:true});
 const indices=[];
 for(let j=1;j<rings;j++)for(let k=0;k<count;k++){
  const a=(j-1)*count+k,b=(j-1)*count+(k+1)%count;
  indices.push(a,b,a+count,b,b+count,a+count)
 }
 function create(){
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*rings*3),3);
  g.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));g.setIndex(indices);
  const mesh=new T.Mesh(g,mat.clone());mesh.frustumCulled=false;mesh.renderOrder=30;
  scene.add(mesh);arrows.push(mesh);return mesh
 }
 function shape(mesh,{path,tip,head}){
  const pos=mesh.geometry.attributes.position;
  const dir=v(),cross=v(),normal=v(),axis=v(0,1,0);
  for(let j=0;j<rings;j++){
   const center=j===12?tip:path[Math.min(j,10)];
   dir.subVectors(j>=10?tip:path[j+1],j>=10?path[10]:path[Math.max(0,j-1)]).normalize();
   if(!j&&Math.abs(dir.y)>.88)axis.set(1,0,0);
   cross.crossVectors(dir,axis).normalize();normal.crossVectors(cross,dir).normalize();axis.copy(normal);
   const r=head*(j===12?0:j===11?.62:.13+.011*j);
   for(let k=0;k<count;k++){
    const angle=k*2*Math.PI/count,c=r*Math.cos(angle),s=r*Math.sin(angle);
    pos.setXYZ(j*count+k,center.x+c*cross.x+s*normal.x,center.y+c*cross.y+s*normal.y,center.z+c*cross.z+s*normal.z)
   }
  }
  pos.needsUpdate=true
 }
 // Geometry follows the original 3D track. Only visibility depends on the view.
 // Compare the projected arrow with the moving joint before its display offset.
 const fade=T.MathUtils.smoothstep;
 function visibility(mesh,seg,track,cam,h){
  const {points,offset}=track,{i,tip,path,head}=seg;
  const screen=p=>p.project(cam).multiply(v(cam.aspect,1,0));
  const off=offset.clone();off.z+=track.forwardAt?.(track.duration*i/(points.length-1))||0;const actual=screen(points[i+1].clone().sub(off)).sub(screen(points[i].clone().sub(off)));
  const end=screen(tip.clone()),dir=end.clone().sub(screen(path[10].clone()));
  const depth=-tip.clone().applyMatrix4(cam.matrixWorldInverse).z;
  const scale=cam.projectionMatrix.elements[5]/depth;
  const size=head*scale;
  const alignment=dir.clone().normalize().dot(actual.normalize());
  mesh.userData={end,depth,size:Math.max(size,h*.026*scale)};
  return fade(dir.length()/size,.28,.56)*fade(alignment,.38,.82)
 }
 return (tracks,time,h,cam)=>{
  const active=[];
  for(let i=0;i<Math.max(tracks.length,arrows.length);i++){
   const mesh=arrows[i]||create(),seg=tracks[i]&&segment(tracks[i],time,h);
   mesh.visible=false;
   if(!seg)continue;
   mesh.material.opacity=.97*(cam?visibility(mesh,seg,tracks[i],cam,h):1);
   if(mesh.material.opacity<=.01)continue;
   if(cam)active.push(mesh);
   mesh.visible=true;shape(mesh,seg)
  }
  // When two tips coincide, retain the nearer cue and fade the other one.
  active.sort((a,b)=>Number(b.material.opacity>.6)-Number(a.material.opacity>.6)||a.userData.depth-b.userData.depth);
  for(let i=1;i<active.length;i++){
   const mesh=active[i],{end,size}=mesh.userData;
   for(let j=0;j<i;j++){
    const near=active[j],other=near.userData;
    const gap=end.distanceTo(other.end)/Math.max(size,other.size);
    if(near.visible)mesh.material.opacity*=fade(gap,1.26,1.95)
   }
   mesh.visible=mesh.material.opacity>.01
  }
 }
}
