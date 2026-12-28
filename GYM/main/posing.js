import {Quaternion,Vector3} from 'three';
const affinity=[
 /Biceps_(Long|Short)|Brachialis|Brachioradialis|Deltoid|Forearm/,
 /Latissimus|Serratus|Pectoralis|Deltoid_Lateral/,
 /Pectoralis|Biceps_(Long|Short)|Deltoid_Anterior/,
 /Biceps|Rhomboids|Trapezius|Deltoid_Posterior|Gluteus|Gastrocnemius|Soleus/,
 /Latissimus|Erector|Rhomboids|Trapezius|Semimembranosus|Semitendinosus|Gluteus/,
 /Triceps|Oblique|Biceps_Femoris|Gluteus|Soleus/,
 /Rectus|Vastus|Oblique|Hip_Flexors|Transversus|Adductors|Tibialis/,
 /Pectoralis|Deltoid|Trapezius|Triceps|Vastus|Rectus_Femoris/
];
export const angles=[0,.08,1.29,Math.PI,Math.PI+.13,1.51,0,-.09];
export function selectPoses(records){
 const scores=affinity.map((test,n)=>{
  let score=0;
  for(const r of records)for(const e of r.items){
   const count=e.primary.filter(k=>test.test(k)).length;
   if(count)score+=e.sets.length*(1+count/e.primary.length)
  }
  return {n,score}
 }).sort((a,b)=>b.score-a.score);
 const best=scores.slice(0,scores[3].score?4:3).map(a=>a.n);
 // Travel round to the back once, then finish in a front or side pose.
 const order=[0,1,2,3,4,5,6,7];
 return order.filter(i=>best.includes(i))
}
export function bindPoses(body,data,stride,sex=body.sex){
 // Packed signed 16-bit samples, 24 Hz. Only the core and legs need dense keys.
 const clip=Uint8Array.from(atob(stride[sex]),c=>c.charCodeAt(0)),view=new DataView(clip.buffer);
 const indices=stride.keys.map(k=>data.keys.indexOf(k)),width=indices.length*4+3;
 const read=i=>view.getInt16(i*2,true)/32000;
 const frames=Array.from({length:8*(stride.steps+1)},(_,j)=>{
  const base=j*width,end=base+width;
  return {q:indices.map((_,i)=>{const k=base+i*4;return new Quaternion(read(k),read(k+1),read(k+2),read(k+3)).normalize()}),
   p:new Vector3(read(end-3),read(end-2),read(end-1))}
 });

 const joints=data.keys.map(k=>body.bones[k]),pelvis=body.bones.Pelvis;
 const keys=data.frames.map(a=>({q:joints.map((_,i)=>new Quaternion().fromArray(a,i*4).normalize()),p:new Vector3().fromArray(a,a.length-3)}));
 const rest={q:joints.map(b=>b.quaternion.clone()),p:pelvis.position.clone()};
 function apply(a,b,u,core){
  for(let i=0;i<joints.length;i++)joints[i].quaternion.slerpQuaternions(a.q[i],b.q[i],u);
  if(core){
   const [i,v]=core,A=frames[i],B=frames[i+1];
   for(let j=0;j<indices.length;j++)joints[indices[j]].quaternion.slerpQuaternions(A.q[j],B.q[j],v);
   pelvis.position.lerpVectors(A.p,B.p,v)
  }else pelvis.position.lerpVectors(a.p,b.p,u);
  body.root.updateMatrixWorld(true)
 }
 return {
  restore(){apply(rest,rest,0)},
  pose(n,t){
   const frame=Math.max(0,Math.min(1,t))*stride.steps,j=Math.min(Math.floor(frame),stride.steps-1);
   const core=[n*(stride.steps+1)+j,frame-j];
   const v=2*ease(Math.max(0,Math.min(1,(t-.04)/.96)));
   const mid=keys[1+n*2],peak=keys[2+n*2];
   if(v<1)apply(keys[0],mid,v,core);else apply(mid,peak,v-1,core)
  }
 }
}
const ease=x=>x*x*(3-2*x);
export function sequence(binding,order,ms){
 const t=Math.max(0,(ms-1600)/3150),i=Math.min(order.length-1,Math.floor(t)),u=t-i;
 const n=order[i],up=Math.min(1,u/.45),down=i===order.length-1?1:Math.min(1,Math.max(0,(1-u)/.36));
 binding.pose(n,up*down);
 const prev=i?angles[order[i-1]]:0,target=angles[n];
 const delta=Math.atan2(Math.sin(target-prev),Math.cos(target-prev));
 return prev+delta*ease(Math.min(1,u/.49))
}

export function heartbeat(ms){
 const t=ms%1200;
 const beat=(center,half)=>Math.abs(t-center)<half?.5+.5*Math.cos(Math.PI*(t-center)/half):0;
 return beat(224,224)+.68*beat(608,198)
}
