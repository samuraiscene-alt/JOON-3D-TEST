export function kit15({i,kit},{rod,box,node,live,seat,movers,hip,pad,steel,frame,edge,rubber,wire,V,body}){
 const is=(...ids)=>ids.includes(i),sides=[1,-1],offset=(p,...d)=>p.clone().add(V(...d));
 const stick=(p,q,r=1.25,m=frame)=>rod(p,q,r,m);
 const anchor=(x,y,z)=>{box(x,y/2,z,2.4,y,2.4,frame);box(x,1,z,9,2,22,rubber)};
 const handle=(s,axis=V(0,0,5))=>live(.74,rubber,(l,r)=>{const p=s>0?l:r;return [p.clone().sub(axis),p.clone().add(axis)]});
 function cable(x,y,z,fn,band=false){
  const p=V(x,y,z);anchor(x,y+3,z);
  stick(offset(p,-2,0,0),offset(p,2,0,0),2.35,rubber);
  live(band?.48:.28,band?edge:wire,(...a)=>[p,fn(...a)])
 }
 const bar=(span,plates=false)=>{live(.86,steel,(l,r,m)=>[offset(m,-span,0,0),offset(m,span,0,0)]);
  if(plates)for(const s of sides)live(i===134?13.8:i===147?15:10,rubber,(l,r,m)=>[offset(m,s*(span-8),0,0),offset(m,s*(span-3),0,0)])
 };
 if(kit.includes('mat'))box(0,-.5,0,48,.93,122,pad);
 if(is(121,125,126,127,128,129,145)){
  const angle=i===121?-45:is(126,127)?30:0;
  const y=i===121?32:i===129?22:i===145?26:body.sex==='Male'?19.3:21;
  const a=angle*Math.PI/180,L=i===145?29:20,sign=i===121?1:-1;
  const z=i===129?20:i===145?6:0;
  if(i===129)box(0,y-1.5,z,50,3,16,pad);
  else box(0,y-1.5+L*Math.abs(Math.sin(a)),angle?sign*L*Math.cos(a):i===145?z:-14,18,3,2*L,pad,a);
  if(is(126,127))box(0,y-1.5,7,18,3,14,pad);
  for(const s of sides){
   const x=i===129?s*16:0,zz=i===129?z:i===121?10+s*7:i===145?6+s*18:-10+s*14;
   box(x,(y-3)/2,zz,3,y-3,3,frame);box(x,1,zz,20,2,6,rubber)
  }
 }
 if(is(122,130,132))seat(hip-6,i===122);
 if(i===122)for(const s of sides){
  const p=V(s*12,61,-12),elbow=()=>node('Forearm_'+(s>0?'L':'R'));
  anchor(p.x,p.y,-13);
  live(1.1,frame,()=>[p,offset(elbow(),s*4,0,-5)]);
  live(3,pad,()=>[offset(elbow(),s*4,0,-5),offset(elbow(),s*4,0,4)]);
  handle(s);live(.8,steel,(l,r)=>[offset(elbow(),s*4,0,4),s>0?l:r])
 }
 if(is(124,151,152)){cable(i===124?-50:54,67,8,l=>l,i===151);handle(1,V(0,4,0))}
 if(is(125,126,148)){
  bar(52,true);const z=i===125?-23:i===126?-18:-10;
  for(const s of sides){
   const x=32*s;anchor(x,98,z-6);stick(V(x,1,z),V(x,98,z),.75,steel);
   stick(V(x,97,z),V(x,97,z-7));live(1.6,frame,(l,r,m)=>[V(x,m.y-3,z),V(x,m.y+3,z)])
  }
 }
 if(i===130){
  anchor(0,106,32);stick(V(0,105,32),V(0,105,10));
  live(.35,wire,(l,r,m)=>[V(0,105,10),offset(m,0,4,0)]);
  live(.76,steel,(l,r)=>[offset(l,0,4,0),offset(r,0,4,0)]);
  for(const s of sides){handle(s);live(.7,steel,(l,r)=>[offset(s>0?l:r,0,4,0),offset(s>0?l:r,0,0,-5)])}
  stick(V(-14,38,15),V(14,38,15),3,pad)
 }
 if(i===131){cable(14,105,36,l=>l);handle(1,V(4,0,0))}
 if(i===132){
  box(0,51,12,15,19,4,pad,.15);anchor(0,45,14);
  for(const s of sides){anchor(24*s,85,40);handle(s,V(0,4,0));live(1.5,frame,(l,r)=>[V(s*24,84,40),offset(s>0?l:r,0,4,0)])}
 }
 if(i===133){for(const s of sides)anchor(31*s,58,-20);stick(V(-36,53,-20),V(36,53,-20),.9,steel)}
 if(is(134,147))bar(51,true);
 if(i===136){cable(0,105,40,(l,r,m)=>m);bar(16)}
 if(i===137){cable(10,105,38,l=>l);handle(1,V(4,0,0))}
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
  anchor(14,34,-20);
  for(const s of sides){handle(s);live(1,steel,(l,r)=>[V(s*7,23,33),s>0?l:r])}
 }
 if(i===150){box(0,47,-9,54,94,2,frame);box(0,45,-7.5,27,58,1,pad)}
}
