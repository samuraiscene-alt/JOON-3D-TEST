import * as T from 'three';
const V=(...v)=>new T.Vector3(...v),Q=()=>new T.Quaternion();
const axis=(x,y,z)=>a=>Q().setFromAxisAngle(V(x,y,z),a*Math.PI/180);
const X=axis(1,0,0),Y=axis(0,1,0),Z=axis(0,0,1);
const rad=Math.PI/180;
// Capture bind coordinates once before the first action, in percent of stature.
export function bind15(b){
 const scale=b.height/100,base={},rest={};
 b.root.updateMatrixWorld(true);
 for(const [key,bone] of Object.entries(b.bones)){
  base[key]=bone.getWorldPosition(V()).divideScalar(scale);
  rest[key]=bone.getWorldQuaternion(Q())
 }
 for(const [i,side] of ['_L','_R'].entries()){
  base['Grip'+side]=V().setFromMatrixPosition(b.bones['Hand'+side].matrixWorld.clone().multiply(b.grip[i])).divideScalar(scale)
 }
 b.bind15={base,rest,bones:b.bones,scale,f:b.sex==='Female'}
}
function frame(r,i,t,side){
 const {base,rest,bones,scale,f}=r,G={},P={},tracks={};
 const is=(...ids)=>ids.includes(i),cycle=(1-Math.cos(2*Math.PI*t))/2;
 const u=i===140?T.MathUtils.smootherstep(cycle,.19,1):cycle;
 const plus=i===140?1-T.MathUtils.smootherstep(cycle,0,.19):0;
 const wave=Math.sin(2*Math.PI*t),half=s=>((t<.5)===(s>0))?wave**2:0;
 const delta=(j,k)=>base[k].clone().sub(base[j]);
 const locate=k=>{const j=bones[k].parent.name;return P[k]=P[j].clone().add(delta(j,k).applyQuaternion(G[j]))};
 function solve(j,k,m,dest,pole,ref,ref2=ref){
  const a=delta(j,k),b=delta(k,m),A=a.length(),B=b.length();
  const d=dest.clone().sub(P[j]),l=T.MathUtils.clamp(d.length(),Math.abs(A-B)+.05,A+B-.025);
  d.normalize();
  const along=(A*A-B*B+l*l)/(2*l);
  const side=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
  const v=side.multiplyScalar(Math.sqrt(Math.max(0,A*A-along*along))).addScaledVector(d,along);
  const w=d.clone().multiplyScalar(l).sub(v);
  const align=(from,to,q)=>Q().setFromUnitVectors(from.normalize().applyQuaternion(q),to.normalize()).multiply(q);
  G[j]=align(a,v.clone(),ref);G[k]=align(b,w,ref2);locate(k)
 }
 const torso=base.Pelvis.clone();
 let pitch=0,yaw=0,bend=0,roll=0;
 const bench=is(125,126,127,128),incline=is(126,127),sit=is(122,130,132),push=is(129,140,143);
 if(i===121){pitch=45;torso.set(0,41,0)}
 if(sit){torso.set(0,33,0);pitch=i===130?-9:i===132?9:0}
 if(bench){pitch=incline?-60:-90;torso.set(0,27,0)}
 if(push){
  const height=i===129?23:0,drop=i===143?0:14*u;
  const h=27.5+height-drop+(i===140?1.5*plus:0);
  pitch=Math.acos((h-10)/74)/rad;torso.set(i===143?-1.7*wave*Math.abs(wave):0,10+46*Math.cos(pitch*rad),-42+(i===143?45.25:46)*Math.sin(pitch*rad))
 }
 if(i===131)torso.set(0,25,0);
 if(i===133){pitch=-74+15*u;torso.set(0,6+46*Math.cos(pitch*rad),46+46*Math.sin(pitch*rad))}
 if(is(134,135)){pitch=i===134?77:49;torso.set(0,i===134?36:45,i===134?-18:-11)}
 if(i===141){pitch=-90;bend=22+9*wave**2;roll=24*wave;torso.set(0,f?7:8.75,0)}
 if(i===142){pitch=-29;torso.set(0,7,0);yaw=45*wave}
 if(i===144){torso.x=1.6*wave;torso.y=49.7-.62*Math.cos(4*Math.PI*t);yaw=4*wave}
 if(i===145){pitch=90;torso.set(0,34,0)}
 if(i===146){pitch=64*u;torso.set(side*(2+3*u),50.6-3.5*u,-2-13*u)}
 if(i===147){pitch=43*(1-u);torso.set(0,24+24*u,-14+13*u)}
 if(i===148)torso.set(0,46-15*u,-3);
 if(i===149){pitch=59*u;torso.set(0,51-9*u,-1-15*u)}
 if(i===150)torso.set(0,28,0);
 P.Pelvis=torso;G.Pelvis=X(bench?-65:pitch);
 for(const [k,b] of [['Spine',.5],['Chest',1],['Neck',1],['Head',1]]){
  locate(k);G[k]=Z(roll*b).multiply(Y(yaw*b)).multiply(X(pitch+b*bend));
  if(is(134,135,146))G[k].multiply(X(k==='Head'||k==='Neck'?-10:0))
 }
 for(const s of [1,-1]){
  const end=s>0?'_L':'_R',a='Thigh'+end,b='Shin'+end,c='Foot'+end,d='Toes'+end;
  locate(a);
  let target=base[c].clone(),heel=0,turn=0;
  function leg(x,y,z){target=null;G[a]=X(x);G[b]=X(y);G[c]=X(z);locate(b)}
  if(sit||bench){target.z+=21;target.x+=s*3}
  if(i===121){target.z-=26;target.x=13*s}
  if(push){target.set(s*(i===143?11:8),f?10:10.8,-42);heel=48}
  if(i===131){if(s===side)leg(0,90,140);else target.set(-8*side,6,20)}
  if(i===133){target.set(s*7,f?5.83:6.36,46);heel=-42}
  if(i===141)leg(-110-43*half(s),-108+58*half(s),-100+58*half(s));
  if(i===142)target.set(s*8,6,37);
  if(i===144){
   const g=stride('farmer-carry',t).foot(s);target.y+=g.lift;target.z+=g.z
  }
  if(i===145)leg(90,90+98*u,125+77*u);
  if(i===146&&s!==side)leg(10+54*u,35+36*u,10+57*u);
  if(i===147){target.x=20*s;turn=30}
  if(i===148){target.z=s===side?14:-23;if(s!==side){target.y=f?11.72:12.52;heel=46}}
  if(i===149)target.x=14*s;
  if(i===150)target.z=21;
  if(target){
   solve(a,b,c,target,V(s*(i===147?.83:.12),0,1),X(-42),X(18));
   G[c]=Y(s*turn).multiply(X(heel))
  }
  G[d]=push?X(0):G[c];locate(c);locate(d);
  const clav='Clavicle'+end,arm='UpperArm'+end,fore='Forearm'+end,hand='Hand'+end,palm='Grip'+end;
  locate(clav);G[clav]=G.Chest.clone();
  if(is(121,123))G[clav].multiply(Z(s*(i===121?13:8)*u));
  if(is(125,126,127,128))G[clav].multiply(Y(s*(4+3*u)));
  if(is(130,132,133,134,135)||i===131&&s===side)G[clav].multiply(Y(s*(15*u-7))).multiply(Z(s*5*(1-u)));
  if(push)G[clav].multiply(Y(s*(6*u-16*plus)));
  if(i===143)G[clav].multiply(Y(-s*13*half(s)));
  locate(arm);
  const h=P[arm],down=Z(-s*90),out=(x,y,z)=>V(s*x,y,z);
  let goal,pole=out(.4,-1,-.6),wrist=false;
  const reach=(x,y,z)=>goal=h.clone().add(out(x,y,z));
  if(i===121){
   const a=122*u*rad,v=V(s*.56*Math.sin(a),-Math.cos(a),.8285*Math.sin(a)).normalize();goal=h.clone().addScaledVector(v,delta(arm,fore).length()+delta(fore,palm).length()-.25);pole=out(.3,-1,-1)
  }
  if(i===122){
   const ang=(9+76*u)*rad;
   const length=delta(arm,fore).length();
   reach(length*Math.sin(ang),-length*Math.cos(ang),delta(fore,palm).length());pole=out(Math.sin(ang),-Math.cos(ang),0)
  }
  if(i===123){reach(1+4*u,-29+23*u,10);pole=out(1,.25,-.3)}
  if(is(124,151,152)&&s===side){
   const rot=Y(s*(i===124?-18+67*u:37-70*u));
   for(const [j,k,v] of [[arm,fore,V(0,-1,0)],[fore,palm,V(0,0,1)]]){
    const ref=j===arm?down:X(-90).multiply(down);
    G[j]=rot.clone().multiply(Q().setFromUnitVectors(delta(j,k).normalize().applyQuaternion(ref),v)).multiply(ref)
   }
   locate(fore)
  }
  if(is(125,126)){goal=out(17,h.y+27.5-15.5*u,incline?-18:-23);pole=out(1,-.5,.62)}
  if(i===127){const ang=(-6+71*u)*rad;
   const len=delta(arm,fore).length()+delta(fore,palm).length()-1.35;
   reach(len*Math.sin(ang),len*Math.cos(ang)*.966,len*Math.cos(ang)*.259);pole=out(.8,-.3,.9)}
  if(i===128){const ang=(-8+91*u)*rad;
   const len=Math.sqrt((delta(arm,fore).length()+delta(fore,palm).length()-1.65)**2-(Math.abs(h.x)-1.85)**2);
   reach(-Math.abs(h.x)+1.85,len*Math.cos(ang),-len*Math.sin(ang));pole=out(1,-.3,.1)}
  if(push){
   goal=out(15,i===129?(f?25.7:26.4):(f?2.88:3.6),i===129?18:30);pole=out(1,0,-1);wrist=true;
   if(i===143)goal.lerp(P.Chest.clone().add(out(-9,-5,11)),half(s)).add(V(0,2*Math.sin(Math.PI*half(s)),0))
  }
  if(i===130){goal=out(5,89-23*u,10);pole=out(1,-1,-1)}
  if(i===131&&s===side){reach(2,26-32*u,16-4*u);pole=out(.8,-1,-1)}
  if(i===132){const ang=(9+53*u)*rad;goal=out(16,83-26*Math.sin(ang),2+26*Math.cos(ang));pole=out(.68,-.45,-1)}
  if(i===133){goal=out(17,53,-20);pole=out(.8,-1,.85)}
  if(is(134,135)){if(i===134)goal=out(16,15+16*u,10-9*u);else reach(4,-29+19*u,2-10*u);pole=out(.3,.3,-1)}
  if(i===136||i===137&&s===side){
   const ang=(86-66*u)*rad,L=delta(fore,palm).length();
   reach(0,-delta(arm,fore).length()-L*Math.cos(ang),L*Math.sin(ang));pole=out(0,-1,-.15)
  }
  if(is(138,139)){
   const v=i===138?half(s):u,ang=(9+110*v)*rad;
   reach(i===138?4-21*v:0,-13-16*Math.cos(ang),4+Math.sin(ang)*(i===138?12:16));pole=out(.4,-.8,-1)
  }
  if(i===141){goal=P.Head.clone().add(out(7,1,0));pole=out(1,0,.3);wrist=true}
  if(i===142){goal=h.clone().add(out(-9,-8,23).applyQuaternion(G.Chest));pole=out(.6,-1,-1)}
  if(i===145){reach(6,-9,20);pole=out(1,-1,-1)}
  if(i===146)reach(1,-29,2-6*u);
  if(i===147){goal=out(10,15+33*u,8.2);pole=out(.3,-.5,-1)}
  if(i===148){goal=out(24,h.y+1,-10);pole=out(.5,-1,-.3)}
  if(i===149){goal=out(4,51-20*u,9-16*u);pole=out(.4,-1,-.1)}
  if(i===150)reach(-6,-6,15);
  if(!G[arm]){
   if(!goal)reach(5,-29,3);
   const ref=bench||is(130,131,133)?X(-93).multiply(down):down;
   solve(arm,fore,wrist?hand:palm,goal,pole,ref,ref)
  }
  G[hand]=G[fore].clone();
  if(push)G[hand]=Y(-90*s).slerp(G[fore],i===143?half(s):0);
  locate(hand);
  for(const name of ['Thumb','Index','Middle','Ring','Little'])for(let n=1;n<=3;n++){
   const k=name+n+end,prev=bones[k].parent.name;
   G[k]=G[prev].clone().multiply(Z(-s*(push||is(141,142,150)?4:name==='Thumb'?13:n===1?32:46)))
  }
 }
 tracks['Pelvis.position']=torso.clone().multiplyScalar(scale).toArray();
 for(const [k,q] of Object.entries(G)){
  const j=bones[k].parent.name;
  tracks[k+'.quaternion']=(G[j]?G[j].clone().multiply(rest[j]):Q()).invert().multiply(q).multiply(rest[k]).normalize().toArray()
 }
 return tracks
}
export function motion15(body,ex,i){
 const n=i===150?1:64,duration=i===144?1.65:ex.trajectory.mode==='alternating'?4.8:3.4;
 const times=[],values={};
 for(let a=0;a<=n;a++){
  times.push(duration*a/n);
  for(const [key,v] of Object.entries(frame(body.bind15,i,a/n,body.sides?.[ex.clip]||1))){
   const data=values[key]??=[];
   if(v.length===4&&a&&v.reduce((x,b,j)=>x+b*data[data.length-4+j],0)<0)for(let j=0;j<4;j++)v[j]*=-1;
   data.push(...v)
  }
 }
 const tracks=Object.entries(values).map(([k,v])=>{
  const rot=k.endsWith('quaternion'),len=rot?4:3;
  const fixed=v.every((x,i)=>Math.abs(x-v[i%len])<1e-6);
  const cls=rot?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
  return new cls(k,fixed?[0]:times,fixed?v.slice(0,len):v)
 });
 const c=new T.AnimationClip(ex.clip,duration,tracks);
 if(i===144)c.forwardAt=time=>body.height*.48*time/duration;
 return c
}
// Distances in percent of stature. Preserve displacement when looping in a tracking camera.
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>t*t*(3-2*t);
export function stride(id,t){
 const lunge=id==='walking-lunge';
 const length=lunge?32:24,clock=2*t+.5,half=Math.floor(clock),p=clock-half;
 const swing=clamp((p-(lunge?.24:.05))/(lunge?.52:.9));
 const advance=lunge?smooth(swing):p;
 const moving=smooth(swing),down=(1+Math.cos(2*Math.PI*p))*.5;
 return {distance:length*(half+advance-.5),length,down,lead:half%2?-1:1,
   foot(s){
    const front=(s>0)===(half%2===0);
    const z=length*((front?.5:2*moving-.5)-advance);
    const lift=front?0:Math.sin(Math.PI*moving);
    const heel=lunge&&(front?p>.5:p<.5)?down*46:0;
    return {z,lift:lift*(lunge?6:4),heel}
   }}
}
