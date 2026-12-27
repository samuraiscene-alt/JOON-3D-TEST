import {makeHeat,heatShader} from './heat.js';
let paint,glow={value:.13},dirty=true;
import * as T from 'three';
import {OrbitControls} from './vendor/controls/OrbitControls.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
const $=id=>document.getElementById(id),press=(id,v)=>$(id).setAttribute('aria-pressed',String(v)),on=id=>$(id).getAttribute('aria-pressed')==='true';
const icons={plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',fit:'M9 4H4v5M15 4h5v5M4 15v5h5M15 20h5v-5',orbit:'M6 15C-4 9 11 5 19 9Q25 13 15 16H9m3-3-3 3 3 3',play:'M7 4v16l13-8Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',motion:'M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12',down:'M6 9l6 6 6-6',next:'M9 6l6 6-6 6',list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',stack:'M3 8l9-5 9 5-9 5ZM3 12l9 5 9-5M3 16l9 5 9-5',pulse:'M2 12h5l3-8 4 16 3-8h5',zoom:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M8 10.5h5M10.5 8v5',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7.5v.4'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const view=$('viewport'),scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.01,40),renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
const canvas=renderer.domElement;view.prepend(canvas);
const orbit=new OrbitControls(cam,canvas);orbit.enableDamping=true;orbit.dampingFactor=.13;orbit.minDistance=.36;orbit.maxDistance=12;orbit.minPolarAngle=.12;orbit.maxPolarAngle=Math.PI-.12;
const V=(...a)=>new T.Vector3(...a);
function key(x,y,z,col,power){let l=new T.DirectionalLight(col,power);l.position.set(x,y,z);scene.add(l)}
key(-3,5,4,0xfff7ee,2.22);key(4,2,3,0xd6e9ff,.73);key(0,5,-3,0xffffff,2.1);key(-3,1,-3,0x31ffb0,3.42);key(3,1,-2.8,0x15ff9d,2.7);
scene.add(new T.HemisphereLight(0xe6f3ff,0x8da5a0,.42));
const studio=new T.Scene(),box=new T.PlaneGeometry();
for(const [x,y,z,w,h,p] of [[-3,3,2,1.2,3.7,4],[2.6,2,2.7,1.3,3.4,3.5],[0,4,0,5,2,3],[-3,1,-2,1,4,1.5],[3,1,-2,1,4,1.5]]){
 const l=new T.Mesh(box,new T.MeshBasicMaterial({color:new T.Color(p,p,p),side:T.DoubleSide}));l.position.set(x,y,z);l.scale.set(w,h,1);l.lookAt(0,0,0);studio.add(l)
}
let gen=new T.PMREMGenerator(renderer);scene.environment=gen.fromScene(studio,.025,.1,10).texture;gen.dispose();
const floor=new T.Group();scene.add(floor);
for(let i=0;i<3;i++){
 let ring=new T.Mesh(new T.RingGeometry(.6+i*.032,.602+i*.032,128),new T.MeshBasicMaterial({color:0x46eaaa,opacity:i===0?.43:.13,transparent:true,side:T.DoubleSide,depthWrite:false}));
 ring.rotation.x=-Math.PI/2;floor.add(ring)
}
let pad=new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float d=distance(q,vec2(.5));gl_FragColor=vec4(.03,.72,.44,.23*(1.-smoothstep(.07,.49,d)));}'}));pad.rotation.x=-Math.PI/2;floor.add(pad);
for(const s of [-1,1]){
 const sh=pad.clone();sh.material=pad.material.clone();sh.material.fragmentShader=sh.material.fragmentShader.replace('.03,.72,.44,.23','0.,.02,.01,.93');sh.position.set(.15*s,.002,.035);sh.scale.set(.13,.3,1);sh.renderOrder=1;floor.add(sh)
}
let model,mixer,action,muscles=[],bones={},clips=[],meta,sex,serial=0,height=1.82,playing=false,speed=1,goal,chosen=new Map(),tween=0,bench,deepTab=false;
const exercise=()=>$('motion').selectedIndex>=3;
function setupView(back=false,snap=false){
 const span=$('motion').selectedIndex===3?1.21:1.0;
 const dist=height*Math.max(span*1.14,1.105/cam.aspect)/(2*Math.tan(cam.fov*Math.PI/360));
 const target=V(0,height*span*.5,0);
 aim(target,target.clone().add(V(0,.063,back?-1:1).normalize().multiplyScalar(dist)),snap)
}
function aim(to,pos,snap=false){
 if(snap){goal=null;cam.position.copy(pos);orbit.target.copy(to);orbit.update();return}
 goal={to,pos,start:cam.position.clone(),from:orbit.target.clone()};tween=0
}
orbit.addEventListener('start',()=>goal=null);orbit.addEventListener('change',()=>dirty=true);
function resize(){dirty=true;
 let w=view.clientWidth,h=view.clientHeight;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false);setupView(cam.position.z<0,true)
}
new ResizeObserver(resize).observe(view);resize();
$('front').onclick=()=>setupView();$('back').onclick=()=>setupView(true);$('reset').onclick=()=>setupView(false);
for(const [id,d] of [['plus',.72],['minus',1.37]])$(id).onclick=()=>aim(orbit.target.clone(),cam.position.clone().sub(orbit.target).multiplyScalar(d).add(orbit.target));
function center(obj){
 obj.computeBoundingBox();return obj.localToWorld(obj.boundingBox.getCenter(V()))
}
function focus(id,paired=false){
 const o=muscles.find(o=>o.name===id);if(!o)return;
 const c=center(o),side=c.x>0?1:-1;
 let rear=/Trapezius|Latissimus|Rhomboids|Gluteus|Posterior|Erector|Multifidus|Gastrocnemius|Semitendinosus|Semimembranosus|Biceps_Femoris|Soleus|Triceps|Quadratus/.test(id);
 let lateral=/Lateral|Oblique|Serratus|Medius|Minimus|Brachioradialis|Brachialis/.test(id);
 let dir=V(side*(lateral?1.5:.27),.09,rear?-1:1).normalize();
 if($('motion').selectedIndex!==0)dir=cam.position.clone().sub(orbit.target).normalize();
 let scale=o.boundingBox.getSize(V()).length();
 let distance=Math.min(2.45,Math.max(.86,scale*3.2/Math.min(cam.aspect,1)));
 // Keep both pectorals in frame, with the tapped side closest to the camera.
 if(paired&&id.startsWith('Pectoralis_')&&$('motion').selectedIndex===0){
  const other=muscles.find(m=>m.name===opposite(id));
  const oppositeCenter=center(other);
  c.lerp(oppositeCenter,.29);
  const span=Math.max(...[o,other].map(m=>Math.max(Math.abs(m.boundingBox.min.x-c.x),Math.abs(m.boundingBox.max.x-c.x))));
  distance=Math.max(distance,span*1.12/(cam.aspect*Math.tan(cam.fov*Math.PI/360)));
 }
 aim(c,c.clone().addScaledVector(dir,distance))
}
function bell(){
 const g=new T.Group();
 function cyl(r,h,y,c,metal=.55){
 let o=new T.Mesh(new T.CylinderGeometry(r,r,h,32),new T.MeshStandardMaterial({color:c,metalness:metal,roughness:.3}));
 o.position.y=y;g.add(o)
 }
 cyl(.014,.204,0,0xa4b6b8);
 for(const s of [-1,1]){cyl(.063,.053,s*.089,0x20282c);cyl(.055,.004,s*.117,0x536362);cyl(.021,.005,s*.12,0x30e391);cyl(.056,.007,s*.06,0x333b40)}
 return g
}
const bells=[bell(),bell()];scene.add(...bells);
const localHands=[];
function putBells(){
 for(const [i,key] of ['Hand_L','Hand_R'].entries()){
 const hand=bones[key];if(!hand)continue;
 const mat=hand.matrixWorld.clone().multiply(localHands[i]);
 mat.decompose(bells[i].position,bells[i].quaternion,bells[i].scale)
 }
}
function prepare(o){
 const m=o.material;
 m.side=T.FrontSide;m.alphaTest=0;m.transparent=false;m.opacity=1;m.roughness=.217;m.envMapIntensity=.62;
 o.frustumCulled=false;o.visible=o.userData.layer!=='deep';
 if(!o.userData.muscleId){
  o.geometry.setAttribute('falloff',new T.BufferAttribute(new Float32Array(o.geometry.attributes.position.count),1));
  heatShader(m,{value:0},glow);return
 }
 // Pin boundary vertices and taper displacement inwards.
 const g=o.geometry,n=g.attributes.position.count,a=g.index.array,edge=new Set(),neighbours=Array.from({length:n},()=>[]);
 for(let k=0;k<a.length;k+=3)for(let j=0;j<3;j++){
  const p=a[k+j],q=a[k+(j+1)%3],key=Math.min(p,q)*n+Math.max(p,q);
  if(edge.has(key))edge.delete(key);else edge.add(key);
  neighbours[p].push(q);neighbours[q].push(p)
 }
 let weights=new Float32Array(n).fill(1);
 for(const k of edge)weights[k%n]=weights[Math.floor(k/n)]=0;
 for(let j=0;j<5;j++){
 const next=weights.slice();
 for(let i=0;i<n;i++)for(const q of neighbours[i])next[i]=Math.min(next[i],weights[q]+.2);
 weights=next
 }
 g.setAttribute('falloff',new T.BufferAttribute(weights,1));
 const amp={value:0};o.pulse=amp;
 if(o.userData.layer!=='deep'){heatShader(m,amp,glow);return}
 m.onBeforeCompile=shader=>{
  shader.uniforms.pump=amp;shader.vertexShader='attribute float falloff; uniform float pump;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += normal * pump * falloff;')
 };
}
async function load(name){
 const rev=++serial;
 $('load').hidden=false;$('load').textContent='인체를 불러오는 중…';
 try{
 const data=await fetch('assets/'+name+'.json').then(r=>r.json());
 const gltf=await new GLTFLoader().loadAsync('assets/'+data.model+'.glb');
 if(rev!==serial)return;
 if(model){
  mixer.stopAllAction();mixer.uncacheRoot(model);scene.remove(model);
  model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();o.skeleton?.dispose()}})
 }
 meta=data;model=gltf.scene;clips=gltf.animations;sex=name;muscles=[];bones={};
 height=sex==='Male'?1.82:1.68;floor.scale.setScalar(height/1.82);
 model.traverse(o=>{if(o.isSkinnedMesh){prepare(o);muscles.push(o)}if(o.isBone)bones[o.name]=o});
 paint=makeHeat(muscles);scene.add(model);model.updateMatrixWorld(true);
 for(const [i,key] of ['Hand_L','Hand_R'].entries()){
  const h=bones[key],p=h.getWorldPosition(V());p.x+=(i?-1:1)*height*.058;p.y-=height*.019;
  localHands[i]=h.matrixWorld.clone().invert().multiply(new T.Matrix4().makeTranslation(p)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));
 }
 mixer=new T.AnimationMixer(model);press('male',sex==='Male');press('female',sex==='Female');
 $('tag').textContent='MODEL 0'+(sex==='Male'?1:2);
 $('stats').textContent=data.model+'\n'+data.triangles.toLocaleString()+' 삼각형 · '+(data.bytes/1e6).toFixed(2)+' MB\n'+data.joints.length+' 관절 · '+clips.length+'개 동작 · '+data.muscles.length+'개 영역';
 switchClip(true);$('load').hidden=true;document.body.dataset.ready=sex;
 }catch(e){console.error(e);$('load').textContent='모델 로드 실패 · '+e.message}
}
$('male').onclick=()=>load('Male');$('female').onclick=()=>load('Female');
const presets={
 Shoulder_Press:[['Deltoid_Anterior','Deltoid_Lateral'],['Triceps_Lateral','Triceps_Long','Trapezius_Upper']],
 Lateral_Raise:[['Deltoid_Lateral'],['Deltoid_Anterior','Trapezius_Upper']],
 Bent_Over_Raise:[['Deltoid_Posterior'],['Trapezius_Middle','Trapezius_Lower']],
 Squat:[['Gluteus_Maximus','Vastus_Lateralis','Vastus_Medialis','Rectus_Femoris'],['Erector_Spinae','Adductors','Gastrocnemius']]
};
function play(v){dirty=true;playing=v;$('play').innerHTML=icon(v?'pause':'play');$('play').setAttribute('aria-label',v?'일시 정지':'재생')}
function switchClip(keep=false){
 if(!mixer)return;dirty=true;const key=$('motion').value;
 mixer.stopAllAction();action=mixer.clipAction(clips.find(c=>c.name===key));action.reset().play();mixer.update(0);
 model.updateMatrixWorld(true);play(keep?playing:key!=='T_Pose');
 for(const bell of bells)bell.visible=exercise()&&key!=='Squat';
 $('feedback').hidden=!exercise();$('off').click();
 $('now').textContent=$('motion').selectedOptions[0].textContent;
 if(!keep){
  tapped=null;overrides.clear();chosen.clear();presets[key]?.forEach((group,i)=>group.forEach(base=>['L','R'].forEach(s=>chosen.set(base+'_'+s,i+1))));
 }
 sync();setupView(key==='Bent_Over_Raise',true)
}
$('motion').onchange=()=>switchClip();
$('play').onclick=()=>play(!playing);
$('seek').oninput=()=>{if(!action)return;play(false);action.time=Math.min(.99999,$('seek').value/1000)*action.getClip().duration;mixer.update(0)};
$('speed').onclick=()=>{speed=speed===1?.5:speed===.5?1.5:1;$('speed').textContent=speed+'×'};
for(const id of ['off','good','bad'])$(id).onclick=()=>{
 for(const k of ['off','good','bad'])press(k,id===k);
 dirty=true;$('guideMark').textContent=id==='off'?'':id==='good'?'✓':'✕';$('guideMark').style.color=id==='good'?'var(--mint)':'var(--hot)'
};
const label=id=>meta.muscles.find(m=>m.id===id).ko+' · '+(id.endsWith('_L')?'좌':'우');
const overrides=new Map();
function edit(id){
 const base=overrides.get(id)||{color:chosen.get(id)===1?'#f31b34':'#ff7917',lit:13,alpha:100};
 $('editName').textContent=label(id);$('editId').textContent=id;
 for(const key of ['color','lit','alpha']){
  $(key).value=base[key];$(key).oninput=()=>{overrides.set(id,{color:$('color').value,lit:+$('lit').value,alpha:+$('alpha').value});sync()}
 }
 $('restore').onclick=()=>{overrides.delete(id);sync();$('material').close()};
 $('material').showModal()
}
function sync(){
 if(!model)return;
 for(const id of overrides.keys())if(!chosen.has(id))overrides.delete(id);
 dirty=true;paint(new Map([...chosen].filter(([k])=>!overrides.has(k))));glow.value=.13;
 const xray=muscles.some(o=>chosen.has(o.name)&&o.userData.layer==='deep');
 for(const o of muscles){
  const m=o.material,id=o.name,mode=chosen.get(id),inside=o.userData.layer==='deep';
  o.visible=!inside||!!mode;
  m.color.set(!inside?0xe9edef:mode===1?0xf31b34:mode===2?0xff7917:0xe9edef);
  m.emissive.set(!inside?0:mode===1?0xff0513:mode===2?0xff5a00:0);m.emissiveIntensity=mode?.22:0;
  m.opacity=xray&&!inside?(mode?.4:.13):1;
  if(overrides.has(id)){
   const cfg=overrides.get(id);m.color.set(cfg.color);m.emissive.set(cfg.color);m.emissiveIntensity=cfg.lit/100;m.opacity=cfg.alpha/100
  }
  m.transparent=m.opacity<1;m.depthWrite=!m.transparent;m.needsUpdate=true;
  if(o.pulse)o.pulse.value=0;
 }
 $('count').textContent=chosen.size;
 $('selection').hidden=!document.body.classList.contains('app-view')||!chosen.size;
 if(!$('selection').hidden)$('regionName').textContent=meta.muscles.find(m=>chosen.has(m.id)).ko;
 $('choices').innerHTML=chosen.size?'':'인체를 터치하면 양쪽이 함께 선택됩니다.';
 for(const [id,role] of chosen){
  const row=document.createElement('div');row.className='choice';row.innerHTML='<button aria-label="주동근과 보조근 전환" style="background:var(--'+(role===1?'hot':'warm')+')"></button><button>'+label(id)+'</button><button style="margin-left:auto;color:#a5bbb4" aria-label="재질 조정">조정</button><button style="margin-left:0" aria-label="선택 해제">'+icon('close')+'</button>';
  row.children[0].onclick=()=>{overrides.delete(id);chosen.set(id,3-role);sync()};
  row.children[1].onclick=()=>focus(id);row.children[2].onclick=()=>edit(id);row.children[3].onclick=()=>{chosen.delete(id);sync();if(!chosen.size)setupView(cam.position.z<0)};
  $('choices').append(row)
 }
 if($('list').open)document.querySelectorAll('[data-muscle]').forEach(b=>b.setAttribute('aria-pressed',chosen.has(b.dataset.muscle)))
}
const opposite=id=>id.slice(0,-1)+(id.endsWith('_L')?'R':'L');
let tapped=null;
function touchRegion(id){
 const mate=opposite(id);
 if(!meta.muscles.some(m=>m.id===mate))return select(id);
 const pair=[id,mate];
 const selected=pair.every(key=>chosen.get(key)===1&&!overrides.has(key));
 const remove=selected&&(on('multi')||(chosen.size===2&&tapped===id));
 if(!on('multi'))chosen.clear();
 for(const key of pair){
  overrides.delete(key);
  if(remove)chosen.delete(key);else chosen.set(key,1)
 }
 tapped=remove?null:id;
 sync();
 if(!chosen.size)setupView(cam.position.z<0);
 else if(!remove&&on('auto')){play(false);focus(id,true)}
}
// Explicit left/right buttons in the test library remain unilateral.
function select(id){
 tapped=null;
 if(chosen.has(id)&&chosen.size===1||chosen.has(id)&&on('multi'))chosen.delete(id);
 else{if(!on('multi'))chosen.clear();chosen.set(id,1)}
 sync();
 if(!chosen.size)setupView(cam.position.z<0);
 else if(chosen.has(id)&&on('auto')){play(false);focus(id)}
}
$('selection').onclick=$('clear').onclick=()=>{tapped=null;chosen.clear();sync();setupView(cam.position.z<0)};
for(const k of ['multi','auto','pulse'])$(k).onclick=()=>{press(k,!on(k));sync()};
function library(){
 const query=$('query').value.toLowerCase().replace(/[ ·_]/g,'');
 $('library').replaceChildren();
 $('note').textContent=deepTab?'심부는 내부 위치를 나타내는 단순화 모형입니다.':'인체 터치는 양쪽을, 아래 좌·우 버튼은 모델 기준 한쪽을 선택합니다.';
 press('surf',!deepTab);press('deep',deepTab);
 for(const o of meta.muscles){
 if(!o.id.endsWith('_L')||deepTab!==(o.layer==='deep')||!(o.ko+o.region).toLowerCase().replace(/[ ·_]/g,'').includes(query))continue;
 const box=document.createElement('div');box.className='row';box.textContent=o.ko;
 for(const s of ['L','R']){
  let b=document.createElement('button');const id=o.region+'_'+s;b.title=id;b.dataset.muscle=id;b.textContent=s==='L'?'좌':'우';b.setAttribute('aria-pressed',chosen.has(id));b.onclick=()=>select(id);box.append(b)
 }
 $('library').append(box)
 }
 if(!$('library').children.length)$('library').textContent='검색 결과 없음'
}
$('browse').onclick=()=>{if(!meta)return;$('query').value='';library();$('list').showModal()};
$('query').oninput=library;$('deep').onclick=()=>{deepTab=true;library()};$('surf').onclick=()=>{deepTab=false;library()};
$('info').onclick=()=>$('about').showModal();
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
const ray=new T.Raycaster();let start;
canvas.addEventListener('pointerdown',e=>start=e.isPrimary?[e.clientX,e.clientY]:null);
canvas.addEventListener('pointerup',e=>{
 if(!start||!model||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>6)return;
 const r=canvas.getBoundingClientRect();start=null;
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.x)/r.width-1,1-2*(e.clientY-r.y)/r.height),cam);
 const outer=muscles.filter(o=>o.userData.layer!=='deep');
 for(const o of outer){o.computeBoundingSphere();if(o.boundingBox)o.computeBoundingBox()}
 const hit=ray.intersectObjects(outer,false)[0];if(hit?.object.userData.muscleId)touchRegion(hit.object.name)
});
function arrows(){
 const ex=$('motion').selectedIndex;
 $('arrows').style.display=ex>=3?'block':'none';if(ex<3)return;
 const up=(ex===6?-1:1)*(action.time/action.getClip().duration<.5?1:-1);
 for(let i=0;i<2;i++){
 const s=i?-1:1,p=ex===6?bones.Head.getWorldPosition(V()):bells[i].position.clone();
 if(ex===6)p.x+=.38*s;else p.x+=.13*s;
 p.project(cam);
 const x=(1+p.x)*view.clientWidth/2,y=(1-p.y)*view.clientHeight/2;
 const dx=(ex===4||ex===5)?s*up*16:0;
 $('a'+i).setAttribute('d','M'+x+' '+(y+up*18)+' q0 '+(-up*18)+' '+dx+' '+(-up*36))
 }
}
let last=performance.now(),fpsT=last,frames=0;
$('measure').onclick=()=>{bench={t:performance.now(),n:0,ms:[]};$('measure').disabled=true};
function draw(now){
 requestAnimationFrame(draw);
 const dt=(now-last)/1000;last=now;
 if(document.hidden)return;
 if(goal){
  tween=Math.min(1,tween+dt*2.8);const f=tween*tween*(3-2*tween);
  orbit.target.lerpVectors(goal.from,goal.to,f);
  const start=goal.start.clone().sub(goal.from),end=goal.pos.clone().sub(goal.to);
  const a=new T.Spherical().setFromVector3(start),b=new T.Spherical().setFromVector3(end);
  let delta=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta));
  cam.position.setFromSphericalCoords(a.radius*(1-f)+b.radius*f,a.phi*(1-f)+b.phi*f,a.theta+delta*f).add(orbit.target);
  if(tween===1)goal=null
 }
 orbit.update();
 const yaw=Math.cos(orbit.getAzimuthalAngle());press('front',yaw>.96);press('back',yaw<-.96);
 if(model&&action&&(playing||dirty||bench||goal||(on('pulse')&&chosen.size))){
  if(playing)mixer.update(Math.min(dt,.18)*speed);
  model.updateMatrixWorld(true);
  putBells();arrows();
  if(on('pulse'))for(const o of muscles)if(chosen.has(o.name)){
   const u=.5-.5*Math.cos(now*.005);
   glow.value=.08+.65*u;o.pulse.value=.0028*u;o.material.emissiveIntensity=.13+.73*u
  }
  const d=action.getClip().duration,t=action.time;
  $('seek').value=t/d*1000;$('seek').style.setProperty('--pct',t/d*100+'%');$('timer').textContent=t.toFixed(1)+' / '+d.toFixed(1)+' s';
 }
 if(dirty||goal||playing||bench||(on('pulse')&&chosen.size)){renderer.render(scene,cam);frames++;dirty=false}
 if(now-fpsT>=1000){$('fps').textContent=frames?Math.round(frames*1000/(now-fpsT))+' FPS':'대기';frames=0;fpsT=now}
 if(bench){
  const elapsed=now-bench.t;bench.n++;bench.ms.push(dt*1000);
  $('benchmark').textContent='측정 중 '+(elapsed/1000).toFixed(1)+' s';
  if(elapsed>=10000){
   bench.ms.sort((a,b)=>a-b);
   $('benchmark').textContent=sex+' · '+$('now').textContent+' · '+canvas.width+' × '+canvas.height+'\n평균 '+(bench.n*1000/elapsed).toFixed(1)+' FPS · p95 '+bench.ms[Math.floor(.95*bench.ms.length)].toFixed(1)+' ms';
   bench=null;$('measure').disabled=false
  }
 }
}
requestAnimationFrame(draw);load('Male');
