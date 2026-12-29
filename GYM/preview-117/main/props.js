// Development rig. Units are percent of stature, +Z is anterior.
// Shortest cable spans measured over each male and female clip.
const cableRest={"29":[69.47,68.8186],"30":[58.4135,58.0942],"31":[41.7708,41.3568],"42":[26.5331,24.5337],"43":[54.2518,52.6303],"53":[21.7908,20.9782],"54":[26.0294,26.0294],"60":[45.8717,45.0342],"65":[79.873,79.7174],"80":[41.0575,41.8501],"82":[55.1333,55.1141],"83":[39.5301,39.7857],"90":[43.0888,43.7869],"91":[64.2864,64.3152],"95":[19.0501,19.1347],"96":[41.043,40.343]};
const pulleys={
 29:[-50,6,2],30:[0,6,-40],31:[-45,78,43],42:[55,70,-26],43:[55,6,-26],
 53:[0,111,53],54:[14,70,60],60:[0,5,39],65:[0,6,-40],80:[0,101,42],
 82:[-63,71,13],83:[59,103,9],90:[12,6,45],91:[-55,6,0],95:[53,6,0],96:[8,6,-47]
};
export function install({i,kit},{rod,box,node,live,seat,movers,hip,pad,steel,frame,edge,rubber,wire,V,body,scale}){
 const female=body.sex==='Female';
 const has=(...keys)=>keys.some(k=>kit.includes(k)),is=(...ns)=>ns.includes(i),sides=[1,-1],limb=(k,s)=>node(k+(s>0?'_L':'_R'));
 const plus=(p,...v)=>p.clone().add(V(...v)),span=(p,...v)=>[plus(p,...v),plus(p,...v.map(x=>-x))];
 // Grip axes are measured from the same hand-space transforms that drive the weights.
 const end=(side,sign,l,r,m,d,bells)=>{
  const k=side>0?0:1;
  return (k?r:l).clone().add(V(0,sign*4.65,0).applyQuaternion(bells[k].quaternion))
 };
 const handle=side=>live(.79,rubber,(...a)=>[end(side,-1,...a),end(side,1,...a)]);
 const column=(x,y,z)=>{box(x,y/2,z,2.6,y,3,frame);box(x,1,z,7,2,22,rubber);rod(V(x+1.5,3,z),V(x+1.5,y,z),.4,steel)};
 const link=(anchor,fn,rad=1.1,mat=frame)=>live(rad,mat,(...a)=>[anchor,fn(...a)]);
 const axis=(fn,r,w,mat)=>live(r,mat,(...a)=>span(fn(...a),w,0,0));
 const point=(fn,r,mat)=>axis(fn,r,.5,mat);
 const mid=(l,r,m)=>m;
 const leg=(k,s)=>limb(k,s);
 if(is(71,107)){
  // The two lateral rows are fixed reference marks on the floor in world coordinates.
  const spacing=i===71?24:32;
  for(const side of sides)for(let n=-3;n<=3;n++){
   const tick=box(side*24,.025,spacing*n,6,.05,.48,frame);
   movers.push((l,r,m,distance=0)=>{
    const z=spacing*n-distance%spacing;
    tick.position.z=z;tick.scale.x=6*Math.max(0,Math.min(1,(spacing*3-Math.abs(z))/spacing))
   })
  }
 }
 if(has('mat'))box(0,-.5,i===85?20:6,48,.95,134,pad);
 if(has('adj-bench','flat-bench','decline-bench')){
  const angle=({28:84,33:80,36:30,37:-13,50:-45,58:58,62:-45})[i]||0;
  const row=is(49,69),support=is(87,108),inverted=is(50,62);
  const x=i===49?13:row?-18:0,y=row?26:support?(i===108?20.8:22):inverted?35:hip-(is(36,37)?9:8),z=i===87?-35:support?-36:row?6:-3;
  const lift=is(35,41)?(female?2.35:.24):i===49?(female?-.69:-.99):i===69?(female?-1.32:-1.37):0;
  const rad=angle*Math.PI/180,L=support?9:row?28:20;
  if(support)box(0,y-1.7,z,51,3.4,16,pad);
  else{
   if(!inverted)box(x,y+lift-1.5,z+6,17,3,15,pad);
   const sign=inverted?1:-1;
   box(x,y+lift-1.5+L*Math.sin(inverted?-rad:rad),z+(inverted?9:Math.abs(angle)>40?-7:-1)+sign*L*Math.cos(rad),17,3,L*2,pad,rad);
   if(i===37)rod(V(-11,12,30),V(11,12,30),2.6,rubber)
  }
  for(const d of [-1,1]){
   const zz=z+d*(support?5:8);
   box(x,y/2-1,zz,3,y-3,3,frame);box(x,.7,zz,25,1.5,5,rubber)
  }
 }
 if(is(27,32,38,39,40,52,63,81)){
  const h=hip-7.6+(female?2.94:1.51);
  box(0,h-1.5,0,21,3,15,pad);box(0,h-3.1,0,21,.35,14,edge);
  rod(V(0,1,1),V(0,h-3,1),2.7,frame);box(0,1,1,26,2,21,rubber)
 }else if(is(59,61,94,105,117))seat(hip-(i===94?8.2:7.6));
 if(is(32,52)){box(0,hip+18,10,11,14,3,pad);rod(V(0,1,14),V(0,hip+18,14),1.2,frame)}
 if(is(27,38,39,40,81,94,105)){
  const tilt=is(27,105)?-.13:0;
  const back=is(27)?(female?2.64:.67):is(38,39,40)?(female?1.25:-.55):0;
  box(0,hip+8,-11+15*tilt+back,18,31,3,pad,tilt);
  rod(V(0,1,-14),V(0,hip+19,-14),1.5,frame)
 }
 if(has('rack','smith')){
  const z=is(36,37,67)?-20:i===28?10:i===101?-10:-13;
  for(const s of sides){column(s*32,115,z);if(has('smith')){rod(V(s*29,1,z),V(s*29,115,z),.69,steel);box(s*30,i===28?56:57,z,5,1.6,4,rubber)}}
  box(0,114,z,66,3,4,frame)
 }
 if(has('bb','ez','smith')){
  const center=(l,r,m)=>has('smith')?V(0,m.y,i===28?10:-10):m;
  const ez=has('ez'),w=ez?25:has('smith')?47:42;
  if(ez){
   for(const s of sides)for(const [a,b] of [[0,6],[6,14],[14,25]])live(.78,steel,(l,r,m)=>[plus(m,s*a,a===6?2:0,0),plus(m,s*b,b===6?2:0,0)])
  }else axis(center,.79,w,steel);
  if(has('pad'))axis(center,2.2,10,pad);
  const plates=ez?[6]:[10,8.5];
  for(const s of sides){
   axis((...a)=>plus(center(...a),s*(w-8),0,0),1.32,6,steel);
   plates.forEach((radius,n)=>axis((...a)=>plus(center(...a),s*(w-10+n*2.4),0,0),radius,1.1,n?frame:rubber));
   axis((...a)=>plus(center(...a),s*(w-4),0,0),1.75,.6,edge);
   if(has('smith'))live(1.4,frame,(...a)=>span(plus(center(...a),s*29,0,0),0,3,0))
  }
 }
 if(has('dap')){
  const [x,y,z]=pulleys[i],dual=is(31,42,43),ankle=has('ankle-strap'),single=is(29,30,54),rope=has('rope');
  for(const s of dual?sides:[1]){
   const origin=V(s*x,y,z),p=(l,r,m)=>ankle?leg('Foot',s):single||dual?s>0?l:r:m;
   column(s*x,112,z);rod(...span(origin,1,0,0),2.5,rubber);rod(...span(origin,1.4,0,0),1.1,edge);
   const tip=(...a)=>{const a1=p(...a);return a1.clone().lerp(origin,Math.min(.65,(rope?14:ankle?4:8)/Math.max(.01,a1.distanceTo(origin))))};
   link(origin,tip,.25,wire);point(tip,.78,edge);
   if(ankle){
    live(.48,rubber,(...a)=>[tip(...a),p(...a)]);
    axis(p,3.2,1.7,rubber)
   }else if(has('straight-handle')){
    live(.79,steel,(l,r)=>[plus(l,4.65,0,0),plus(r,-4.65,0,0)]);
    live(.48,steel,(...a)=>[tip(...a),mid(...a)])
   }else if(is(82,83)){
    live(.48,rubber,(...a)=>[tip(...a),p(...a)]);
    axis(p,.8,3,rubber)
   }else for(const k of rope?sides:[s]){
    handle(k);
    // Closed D strap at both ends, rope attaches at the thumb end.
    for(const sign of rope?[1]:sides)live(rope?.56:.32,rubber,(...a)=>[tip(...a),end(k,sign,...a)])
   }
   const stack=box(s*x+5,10,z,6,16,6,rubber),zero=cableRest[i][female?1:0];
   movers.push((...a)=>{const dist=tip(...a).distanceTo(origin);stack.position.y=10+Math.max(0,dist-zero)*.5})
  }
 }
 if(has('band')){
  if(i===34){const h=node('Forearm_L').y;column(-48,h+5,7);link(V(-48,h,8),l=>l,.48,edge)}
  else for(const z of [-2,2])live(.6,edge,()=>[plus(leg('Foot',1),0,3,z),plus(leg('Foot',-1),0,3,z)])
 }
 if(has('plate'))for(const s of sides)axis((l,r)=>plus(s>0?l:r,0,-6,0),7,1.2,rubber);
 if(has('kb')){live(.9,steel,(l,r)=>[l,r]);axis((l,r,m)=>plus(m,0,-6,0),5,4,rubber);for(const s of sides)live(.9,steel,(l,r,m)=>[s>0?l:r,plus(m,s*3,-6,0)])}
 if(has('pullup-bar','assist-machine','dip-bars')){
  const dip=is(44,68);
  for(const s of sides){
   column(s*25,dip?68:112,6);
   if(dip){rod(V(s*16,66,-10),V(s*16,66,19),1.1,rubber);rod(V(s*16,66,-9),V(s*25,66,6),1.5,frame)}
  }
  if(!dip)rod(V(-28,112,6),V(28,112,6),.978,steel);
  if(has('assist-machine')){
   const o=box(0,0,0,24,3,16,pad);movers.push(()=>o.position.copy(leg('Shin',1)).setX(0).add(V(0,-5,0)));
   link(V(0,0,-9),()=>o.position,2)
  }
 }
 if(has('step'))box(0,8,22,40,16,20,rubber);
 if(has('support'))column(-13,79,24);
 if(has('tbar')){
  const pivot=V(0,1,-43);
  const along=(m,d)=>m.clone().addScaledVector(m.clone().sub(pivot).normalize(),d);
  // Rigid drop bracket keeps the load clear of the chest throughout the arc.
  const post=(m,d)=>{
   const u=m.clone().sub(pivot).normalize();
   return along(m,d).addScaledVector(V(0,-u.z,u.y),12)
  };
  box(0,.4,-43,22,.8,9,frame);
  rod(...span(pivot,4,0,0),1,steel);
  for(const s of sides)box(9*s,-.41,-1,12,.8,22,rubber);
  live(1,steel,(l,r,m)=>[pivot,along(m,5)]);
  live(1.2,frame,(l,r,m)=>[along(m,5),post(m,5)]);
  live(1,steel,(l,r,m)=>[post(m,5),post(m,15)]);
  live(.978,rubber,(l,r)=>[plus(l,4.5,0,0),plus(r,-4.5,0,0)]);
  live(7.5,rubber,(l,r,m)=>[post(m,9),post(m,11)]);
  live(1.6,steel,(l,r,m)=>[post(m,11),post(m,12.7)])
 }
 if(has('preacher-bench','preacher-machine'))box(0,i===63?41:41.8,i===63?(female?12:13):10,37,3.2,10,pad,.72);
 if(has('back-extension')){box(0,30,1,24,5,11,pad,.76);rod(V(0,0,-29),V(0,33,-4),3,frame);rod(V(-12,4,-39),V(12,4,-39),3,rubber)}
 if(has('ab-wheel')){
  const center=(l,r,m)=>m.clone().setY(5);
  axis(center,5,2,rubber);axis(center,.978,11,steel);
  // A rim marker and two spokes follow distance / radius for a rolling wheel.
  let origin;
  for(const a of [0,Math.PI/2])live(.29,steel,(l,r,m)=>{
    origin??=m.z;const t=(m.z-origin)/5+a;
    return span(plus(center(l,r,m),2.1,0,0),0,4.3*Math.cos(t),4.3*Math.sin(t))
  })
 }
 if(has('nordic-anchor')){box(0,0,-26,31,2,15,frame);rod(V(-15,13,-26),V(15,13,-26),2.5,pad)}
 if(is(27,32,38,39,40,52,63,81)){
  for(const s of sides){
   const z=is(32,52,63)?29:-19;
   const post=s*(is(32,40)?51:38);
   column(post,85,z);
   handle(s);
   const hinge=V(post,68,z);
   const socket=(...a)=>end(s,i===39?1:-1,...a);
   const stub=(...a)=>{
    const p=s>0?a[0]:a[1];
    if(i===81)return plus(socket(...a),0,0,8);
    return socket(...a).addScaledVector(p.clone().sub(leg('Hand',s)).normalize(),6)
   };
   const outer=(...a)=>stub(...a).setX(post);
   live(.67,steel,(...a)=>[socket(...a),stub(...a)]);
   live(.76,steel,(...a)=>[stub(...a),outer(...a)]);
   link(hinge,outer,.88,steel);
   live(1.28,frame,(...a)=>[hinge,hinge.clone().lerp(outer(...a),.52)])
  }
 }
 if(i===89){
  box(0,19.5,-33,36,5,12,pad);
  box(0,-.85,26,34,1.65,23,rubber);
  axis(mid,3,10,pad);axis(mid,.85,24,steel);
  for(const s of sides){
   const pivot=V(s*24,22,-27);
   rod(V(s*24,1,-27),pivot,1.65,frame);
   rod(...span(pivot,2.5,0,0),2.5,steel);
   link(pivot,(l,r,m)=>plus(m,s*24,0,0),1.7);
   axis((l,r,m)=>plus(m,s*17,0,0),1.08,3,rubber);
   axis((l,r,m)=>plus(m,s*27,0,0),8,1.6,rubber)
  }
 }
 if(i===94)for(const s of sides){
  const p=()=>plus(leg('Shin',s),-s*4,0,0);
  live(1.3,pad,()=>span(p(),0,5,0));link(V(0,22,0),p)
 }
 if(i===105){
  const p=()=>{
   const foot=leg('Foot',1),dir=leg('Shin',1).sub(foot).normalize();
   return foot.setX(0).addScaledVector(dir,6).add(V(0,-dir.z,dir.y).multiplyScalar(5.4))
  };
  axis(p,2.5,14,pad);link(V(15,32,19),()=>plus(p(),14,0,0))
 }
 if(is(102,103,104,118)){
  const hack=i===102,flat=i===104,angle=flat?0:Math.PI/4;
  const platform=box(0,0,0,44,27,3,rubber,-angle);

  const railZ=y=>-23+(y-48)*13/19;
  for(const s of sides){
   const x=s*(hack?32:25);
   if(hack){
    box(x,-3,-20,4,3,72,frame);
    rod(V(x,-3,railZ(4)),V(x,4,railZ(4)),2,frame);
    rod(V(x,4,railZ(4)),V(x,84,railZ(84)),1.45,steel);
    rod(V(x,-3,-43),V(x,65,railZ(65)),1.4,frame);
    const guide=()=>{const y=node('Pelvis').y;return V(x,y,railZ(y))};
    live(2.45,frame,()=>span(guide(),0,4,4*13/19));
    live(1.35,frame,()=>[guide(),guide().setX(0)]);
    const mount=()=>plus(node('Neck'),s*10,4,-9);
    live(1.4,frame,()=>[guide(),mount()]);
    live(2.6,pad,()=>[mount(),plus(mount(),0,0,12)]);
    live(.8,steel,(...args)=>[mount(),end(s,-1,...args)]);
    handle(s);
   }else{
    rod(V(x,hip,0),V(x,flat?hip:hip+61,61),1.7,steel);
    for(const z of [0,58])rod(V(x,0,z),V(x,flat?hip:hip+z,z),1.4,frame);
    box(x,0,26,4,2,75,frame);
    live(1.6,frame,()=>[platform.position.clone().setX(s*21),platform.position.clone().setX(x)])
   }
  }
  if(hack)box(0,-3,4,66,3,10,frame);
  else{box(0,0,-7,52,2,5,frame);rod(V(0,0,-7),V(0,20,flat?-16:-15),2,frame)}

  if(!hack){
   const tilt=flat?-.21:-angle,shift=flat?(female?1.84:-.55):(female?1.66:-.46);
   box(0,28-Math.sin(tilt)*shift,(flat?-17.7:-23)+Math.cos(tilt)*shift,21,45,5,pad,tilt)
  }
  const samples=[],v=V();
  body.root.traverse(o=>{
   if(!o.isSkinnedMesh||o.userData.layer==='deep')return;
   const a=o.geometry.attributes;
   const foot=o.skeleton.bones.map(b=>/^(Foot|Toes)_/.test(b.name));
   for(let n=0;n<a.position.count;n++){
    let w=0;
    for(let k=0;k<4;k++)if(foot[a.skinIndex.getComponent(n,k)])w+=a.skinWeight.getComponent(n,k);
    if(w>.5)samples.push([o,n])
   }
  });
  const normal=hack?V(0,-1,0):V(0,Math.sin(angle),Math.cos(angle));
  movers.push(()=>{
   let extent=-Infinity;
   for(const [o,n] of samples)extent=Math.max(extent,o.getVertexPosition(n,v).applyMatrix4(o.matrixWorld).dot(normal)/scale);
   const toes=leg('Toes',1).lerp(leg('Toes',-1),.5);
   if(hack){platform.position.copy(toes).setY(-extent-1.5);return}
   const axis=V(0,Math.sin(angle),Math.cos(angle));
   const origin=V(0,hip,0);
   platform.position.copy(origin).addScaledVector(axis,extent-origin.dot(axis)+1.5)
  });
  if(hack){
   platform.rotation.x=Math.PI/2;
   const back=box(0,0,0,20,30,4,pad);
   movers.push(()=>{
    const bottom=plus(node('Pelvis'),0,0,female?-10:-12.3),top=plus(node('Neck'),0,-2,female?-9:-11.3);
    back.position.lerpVectors(bottom,top,.5);
    back.rotation.x=Math.atan2(top.z-bottom.z,top.y-bottom.y)
   })
  }
 }
 if(is(116,117)){
  for(const s of sides){
   column(s*24,85,-12);
   const p=()=>plus(leg(i===116?'UpperArm':'Shin',s),0,i===116?7.5:6,0);
   if(i===116){const corner=()=>plus(p(),s*12,0,0);link(V(s*24,61,-12),corner,1.8);live(1.4,frame,()=>[corner(),p()])}else link(V(s*24,61,-12),p,2);live(3,pad,()=>span(p(),0,0,6))
  }
 }
}




