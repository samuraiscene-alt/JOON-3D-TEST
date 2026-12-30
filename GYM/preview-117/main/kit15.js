export function kit15({i,kit},{rod,box,node,live,seat,movers,hip,pad,steel,frame,edge,rubber,wire,V,body}){
 const is=(...ids)=>ids.includes(i),sides=[1,-1],offset=(p,...d)=>p.clone().add(V(...d));
 const side=body.sides?.[body.clip]||1,working=(l,r)=>side===1?l:r;
 const stick=(p,q,r=1.25,m=frame)=>rod(p,q,r,m);
 const anchor=(x,y,z)=>{box(x,y/2,z,2.4,y,2.4,frame);box(x,1,z,9,2,22,rubber)};
 const handle=(s,axis=V(0,0,5))=>live(.74,rubber,(l,r)=>{const p=s>0?l:r;return [p.clone().sub(axis),p.clone().add(axis)]});
 function cable(x,y,z,fn,band=false){
  const p=V(x,y,z),top=Math.max(y,88),tower=i===130?32:z;
  anchor(x,band?y+3:top+3,tower);
  if(band){
   const strip=box(0,0,0,.28,1,1,edge);
   const dir=V(0,1,0);
   movers.push((...a)=>{
    const end=fn(...a),d=end.clone().sub(p),len=d.length();
    strip.position.lerpVectors(p,end,.5);strip.quaternion.setFromUnitVectors(dir,d.normalize());
    strip.scale.set(.29,len,1.6*Math.sqrt(26/len));strip.userData.anchor=p;strip.userData.tip=end.clone();strip.userData.span=len
   });
   return
  }
  const rear=V(x,top,tower),stack=V(x,top,tower+(tower<0?-8:8));
  box(x,top-1,(tower+stack.z)/2,4,2,11,frame);
  for(const q of [p,rear,stack]){
   stick(offset(q,-1,0,0),offset(q,1,0,0),2.1,rubber)
  }
  if(rear.distanceTo(p)>1)stick(p,rear,.31,wire);
  stick(rear,stack,.31,wire);
  for(const sign of sides)stick(offset(stack,sign*4,1-top,0),offset(stack,sign*4,0,0),.38,steel);
  box(x,1,stack.z,15,2,10,rubber);
  const plates=Array.from({length:6},(_,n)=>box(x,3+n*1.65,stack.z,12,1.52,6,n===5?frame:rubber));
  let lift=0;
  const female=body.sex==='Female';
  const min=({124:female?54.55:55.78,130:11.98,131:female?32.28:31.43,136:female?46:44.1,137:female?45.1:43.1,139:49,149:43.2,152:female?32.35:30.82})[i];
  movers.push((...args)=>{
   const len=p.distanceTo(fn(...args));lift=Math.max(0,len-min);
   plates.forEach((o,n)=>{o.position.y=3+n*1.65+lift});
   plates[0].userData={span:len,lift,anchor:p,tip:fn(...args).clone()}
  });
  live(.29,wire,()=>[stack,V(stack.x,12+lift,stack.z)]);
  live(.29,wire,(...a)=>[p,fn(...a)])
 }
 const bar=(span,plates=false)=>{live(.86,steel,(l,r,m)=>[offset(m,-span,0,0),offset(m,span,0,0)]);
  if(plates)for(const s of sides)live(is(134,147)?15:10,rubber,(l,r,m)=>[offset(m,s*(span-8),0,0),offset(m,s*(span-3),0,0)])
 };
 if(i===131)box(0,-.5,0,35,.95,74,pad);
 if(kit.includes('mat'))box(0,-.5,0,48,.93,122,pad);
 if(is(121,125,126,127,128,129,145)){
  const angle=i===121?-45:is(126,127)?30:0;
  const female=body.sex==='Female';
  const y=i===121?(female?27.75:29.3):i===129?22.8:i===145?(female?25:26.2):is(126,127)?(female?18.65:15.5):female?21.4:19.3;
  const a=angle*Math.PI/180,L=i===145?29:i===121?16:20,sign=i===121?1:-1;
  const z=i===129?20:i===145?6:0;
  if(i===129)box(0,y-1.5,z,50,3,16,pad);
  else box(0,y-1.5+(i===121?20:L)*Math.abs(Math.sin(a)),angle?sign*(i===121?20:L)*Math.cos(a):i===145?z:-14,18,3,2*L,pad,a);
  if(is(126,127))box(0,(female?21:19.15)-1.5,7,18,3,14,pad);
  for(const s of sides){
   const x=i===129?s*16:0,zz=i===129?z:i===121?10+s*7:i===145?6+s*18:-10+s*14;
   box(x,(y-3)/2,zz,3,y-3,3,frame);box(x,1,zz,20,2,6,rubber)
  }
 }
 if(is(122,130,132))seat(hip-6);
 if(i===122)box(0,41,body.sex==='Male'?-10:-9,18,29,3,pad);
 if(i===122)for(const s of sides){
  const j=node('UpperArm_'+(s>0?'L':'R')),p=j.clone().setZ(-13),elbow=()=>node('Forearm_'+(s>0?'L':'R'));
  anchor(p.x,p.y,-13);
  stick(offset(p,0,0,-2),offset(p,0,0,2),2.5,steel);
  const axis=()=>{
   const d=elbow().sub(j).normalize();return elbow().add(V(-s*d.y,s*d.x,0).multiplyScalar(5.6))
  };
  live(1.1,frame,()=>[p,axis().setZ(-13)]);
  live(1.1,steel,()=>[axis().setZ(-13),offset(axis(),0,0,-3)]);
  live(2.4,pad,()=>[offset(axis(),0,0,-3),offset(axis(),0,0,4)]);
  handle(s);live(.8,steel,(l,r)=>[offset(axis(),0,0,4),s>0?l:r])
 }
 if(is(124,151,152)){cable(side*(i===124?-50:54),node(side>0?'Forearm_L':'Forearm_R').y,19,working,i===151);handle(side,V(0,4,0))}
 if(is(125,126,148)){
  bar(52,true);const z=i===125?-23:i===126?-18:-10;
  for(const s of sides){
   const x=32*s;anchor(x,98,z-6);stick(V(x,1,z),V(x,98,z),.75,steel);
   const stop=i===125?36:i===126?47:56;
   box(x,stop,z,4,2,6,rubber);
   for(let n=stop+5;n<96;n+=7)stick(V(x-2,n,z-6),V(x+2,n,z-6),.7,steel);
   live(.7,steel,(l,r,m)=>[V(x,m.y+1,z),V(x,m.y+3,z-4)]);
   stick(V(x,97,z),V(x,97,z-7));live(1.6,frame,(l,r,m)=>[V(x,m.y-3,z),V(x,m.y+3,z)])
  }
 }
 if(i===130){
  stick(V(0,105,32),V(0,105,10));
  cable(0,105,10,(l,r,m)=>offset(m,0,4,0));
  live(.76,steel,(l,r)=>[offset(l,0,4,0),offset(r,0,4,0)]);
  for(const s of sides){handle(s);live(.7,steel,(l,r)=>[offset(s>0?l:r,0,4,0),offset(s>0?l:r,0,0,-5)])}
  stick(V(-14,40.45,15),V(14,40.45,15),3,pad)
 }
 if(i===131){cable(14*side,105,36,working);handle(side,V(4,0,0))}
 if(i===132){
  box(0,51,body.sex==='Male'?12.9:14,15,19,4,pad,.15);anchor(0,45,16);
  for(const s of sides){
   const pivot=V(26*s,83,2);
   anchor(pivot.x,83,2);handle(s,V(0,4,0));
   const axle=(l,r)=>(s>0?l:r).clone().setX(pivot.x);
   live(1.5,frame,(l,r)=>[pivot,axle(l,r)]);
   live(.87,steel,(l,r)=>[axle(l,r),s>0?l:r]);
   live(7,rubber,(l,r)=>[offset(axle(l,r),2*s,0,0),offset(axle(l,r),5*s,0,0)])
  }
 }
 if(i===133){for(const s of sides)anchor(31*s,58,-20);stick(V(-36,53,-20),V(36,53,-20),.9,steel)}
 if(is(134,147))bar(51,true);
 if(i===136){cable(0,105,40,(l,r,m)=>m);bar(16)}
 if(i===137){cable(12*side,105,38,working);handle(side,V(4,0,0))}
 if(is(139,149)){
  const join=(l,r,m)=>offset(m,0,-5,i===139?11:-12);
  cable(0,5,i===139?45:-57,join);
  for(const s of sides)live(.79,rubber,(l,r,m)=>[join(l,r,m),s>0?l:r])
 }
 if(i===144)for(let n=-3;n<=3;n++)for(const s of sides){
  const tick=box(19*s,.08,24*n,3,.15,.45,edge);movers.push((l,r,m,d)=>tick.position.z=((24*n-d+240)%144)-72)
 }
 if(i===145){
  const roller=()=>{
   const knee=node('Shin_L'),foot=node('Foot_L'),d=foot.clone().sub(knee).normalize();
   return foot.addScaledVector(d,-4).add(V(0,-d.z,d.y).multiplyScalar(5.4))
  };
  live(3.3,pad,()=>[roller().setX(-14),roller().setX(14)]);
  live(1.35,frame,()=>[node('Shin_L').setX(14),roller().setX(14)]);
  const pivot=node('Shin_L');anchor(14,pivot.y,pivot.z);
  stick(pivot.clone().setX(12),pivot.clone().setX(16),2.2,steel);
  live(6,rubber,()=>[roller().setX(16),roller().setX(19)]);
  for(const s of sides){handle(s);live(1,steel,(l,r)=>[V(s*7,23,33),s>0?l:r])}
 }
 if(i===150){const z=body.sex==='Male'?-9.77:-7;box(0,47,z-1.5,54,94,2,frame);box(0,45,z,27,58,1,pad)}
}

