import {bind15,motion15} from './moves15.js';
/* GYM112 */
import {attachGuides,paintGuideMap} from './guides.js';
import {guideSets} from './guideSets.js';
import {profiles} from './profiles.js';
import {requestMotion} from './motion.js?v=10.1';
import {bindPoses,sequence,heartbeat} from './posing.js?v=10.1';
let poseData,ceremony=null;
function getPoses(){
 return poseData??=Promise.all(['poses','stride'].map(async key=>{
  const r=await fetch('./'+key+'.json?v=10.1');if(!r.ok)throw Error('pose');return r.json()
 })).catch(err=>{poseData=null;console.warn(err);return null})
}
import * as T from 'three';
import {apparatus,framing,usesBells} from './equipment.js?v=10.1';
import {segment,makeSampler,makeArrows} from './trajectory.js?v=10.1';
import {studyAreas,exercises} from './catalog.js?v=10.1';
import {GLTFLoader} from '../vendor/loaders/GLTFLoader.js';
import {makeHeat,heatShader} from './heat.js?v=10.1';
import {setup,phase,strength,pulse} from './visual.js?v=10.1';
import {pref,save} from './state.js?v=10.1';
let appearance,ground,lastPaint=0;

const $=id=>document.getElementById(id),vec=(...xyz)=>new T.Vector3(...xyz);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const sources={Male:'GYM_001_Male_TPose',Female:'GYM_002_Female_TPose'};
const models=new Map();
const stage=$('space'),scene=new T.Scene(),cam=new T.PerspectiveCamera(28,.75,.02,45);
let renderer,canvas,current,loading,token=0,moving=false,request=0,previous=0,orbit=null;
const pitchLimit=Math.PI/2,defaultPitch=Math.atan(.058);
let pose={target:vec(0,.9,0),dist:4,yaw:0,pitch:defaultPitch},homeDistance=4,orientation=0,viewState={};
let autoFrame=true;
let fitTarget=pose.target.clone(),manualOrbit=false;
const pointer=new Map(),pick=new T.Raycaster();
let lens={zoom:1,x:0,y:0};
function resetLens(){
 autoFrame=true;
 pointer.clear();gesture=null;
 manualOrbit=false;
 lens={zoom:1,x:0,y:0};
 cam.clearViewOffset()
}
function applyLens(){
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 const {zoom,x,y}=lens;
 if(zoom===1&&!x&&!y)cam.clearViewOffset();
 else cam.setViewOffset(w*zoom,h*zoom,w*((zoom-1)/2-x),h*((zoom-1)/2-y),w,h);
 updateFrame()
}

const arrows=makeArrows(scene);
const floor=new T.Group(),weights=[];
const underLight=new T.DirectionalLight(0xf2fff9,0);
underLight.position.set(-1.1,-4,1.4);
scene.add(underLight);
const equipment=apparatus(scene);
scene.add(floor);
function light(x,y,z,col,intensity){
 const l=new T.DirectionalLight(col,intensity);l.position.set(x,y,z);scene.add(l)
}
function studio(){
 renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.78;
 canvas=renderer.domElement;stage.replaceChildren(canvas);
 canvas.setAttribute('aria-label','3D 인체 · 한 손가락으로 상하좌우 회전, 두 손가락으로 확대와 이동, 탭으로 근육 선택');
 light(-2.4,4,3.8,0xfffaf6,1.53);light(3.3,1.6,2.6,0xe1eeff,.37);
 light(0,4,-2,0xf3fffb,1.28);
 light(-3,1,-3.4,0x10ff91,3.12);light(3.4,.2,-3.5,0x49f5af,1.36);
 scene.add(new T.HemisphereLight(0xe5fff9,0x6a8c83,.33));
 const room=new T.Scene(),box=new T.PlaneGeometry();
 for(const [x,y,z,w,h,p] of [[-3,3,2,1.2,3.7,4],[2.6,2,2.7,1.3,3.4,3.5],[0,4,0,5,2,3],[-3,1,-2,1,4,1.5],[3,1,-2,1,4,1.5]]){
  const l=new T.Mesh(box,new T.MeshBasicMaterial({color:new T.Color(p,p,p),side:T.DoubleSide}));
  l.position.set(x,y,z);l.scale.set(w,h,1);l.lookAt(0,0,0);room.add(l)
 }
 const gen=new T.PMREMGenerator(renderer);scene.environment=gen.fromScene(room,.025,.1,10).texture;
 gen.dispose();room.children.forEach(o=>o.material.dispose());box.dispose();
 const shadow=(x,z,w,h,alpha)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:alpha}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float opacity;varying vec2 q;void main(){float d=distance(q,vec2(.5));gl_FragColor=vec4(0.,.015,.009,opacity*(1.-smoothstep(.07,.50,d)));}'}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.002,z);floor.add(m)
 };
 shadow(0,0,1.15,.54,.64);
 for(const s of [-1,1])shadow(s*.158,.042,.235,.43,.93);
 for(let i=0;i<2;i++){
  const b=new T.Group();
  const part=(r,h,y,color)=>{const p=new T.Mesh(new T.CylinderGeometry(r,r,h,24),new T.MeshStandardMaterial({color,roughness:.34,metalness:.6}));p.position.y=y;b.add(p)};
  part(.014,.204,0,0xa4b6b8);
  for(const s of [-1,1]){part(.063,.055,s*.089,0x232d2b);part(.053,.006,s*.118,0x485557);part(.02,.006,s*.122,0x20bf79)}
  b.visible=false;scene.add(b);weights.push(b)
 }
 appearance=setup(scene,renderer);
 bindPointers();
 new ResizeObserver(size).observe(stage);
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();moving=false;$('error').hidden=false;$('retry').onclick=()=>location.reload()});
 size()
}
// Mirror only a short section of the posed feet. The actual model is never scaled or reflected.
function reflection(body){
 const surface=body.outer.find(m=>m.userData.layer==='shell');
 const v=surface.geometry.attributes.position,idx=surface.geometry.index.array;
 const feet=[],p=vec();
 for(let j=0;j<idx.length;j+=3){
  if(v.getY(idx[j])>.19)continue;
  feet.push(idx[j],idx[j+1],idx[j+2])
 }
 const g=new T.BufferGeometry();
 const unique=[...new Set(feet)],lookup=new Map(unique.map((v,i)=>[v,i]));
 g.setIndex(feet.map(k=>lookup.get(k)));
 const positions=new T.BufferAttribute(new Float32Array(unique.length*3),3);
 g.setAttribute('position',positions);
 body.reflectFeet=()=>{
  for(let i=0;i<unique.length;i++){
   surface.getVertexPosition(unique[i],p);positions.setXYZ(i,p.x,-p.y,p.z)
  }
  positions.needsUpdate=true
 };body.reflectFeet();
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,
  vertexShader:'varying float a;void main(){a=1.-smoothstep(0.,.142,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.72,.93,.81,.19*a*a);}'});
 const mirror=new T.Mesh(g,mat);mirror.renderOrder=-1;mirror.frustumCulled=false;
 return mirror
}
async function readGLB(url,retry){
 if(retry&&'caches' in window)await caches.open('joon-gym-lab-10.1').then(c=>c.delete(url)).catch(()=>{});
 const response=await fetch(url,{cache:retry?'reload':'force-cache'});
 if(!response.ok)throw Error('GLB '+response.status);
 const data=await response.arrayBuffer();
 if(new DataView(data).getUint32(0,true)!==0x46546c67)throw Error('Invalid model');
 // A first visit or a worker upgrade can take control midway through a download.
 if('caches' in window)await caches.open('joon-gym-lab-10.1').then(async cache=>{
  if(!await cache.match(url))await cache.put(url,new Response(data,{headers:{'Content-Type':'model/gltf-binary'}}))
 }).catch(()=>{});
 return new GLTFLoader().parseAsync(data,new URL('.',new URL(url,location.href)).href)
}
async function prepare(sex,retry=false){
 const gltf=await readGLB('../assets/'+sources[sex]+'.glb',retry);
 const root=gltf.scene,all=[],bones={},index=new Map(),outer=[];
 const height=sex==='Male'?1.82:1.68;
 root.traverse(o=>{
  if(o.isBone)bones[o.name]=o;
  if(!o.isSkinnedMesh)return;
  all.push(o);index.set(o.name,o);
  const m=o.material,d=o.userData;
  
  m.side=T.FrontSide;m.alphaTest=0;m.transparent=false;m.opacity=1;m.roughness=.217;m.envMapIntensity=.62;
  o.frustumCulled=false;
  if(d.layer==='deep'){o.visible=false;return}
  outer.push(o);o.castShadow=true;
  o.geometry.setAttribute('falloff',new T.BufferAttribute(new Float32Array(o.geometry.attributes.position.count),1));
  heatShader(m,{value:0},{value:.13})
 });
 root.updateMatrixWorld(true);
 const grip=['Hand_L','Hand_R'].map((k,i)=>{
  const h=bones[k],p=h.getWorldPosition(vec());
  p.x+=(i?-1:1)*height*.052;
  p.y-=height*(sex==='Male'?.026:.021);
  p.z+=height*(sex==='Male'?-.002:.008);
  return h.matrixWorld.clone().invert().multiply(new T.Matrix4().makeTranslation(p)).multiply(new T.Matrix4().makeRotationX(Math.PI/2))
 });
 const clips=new Map(gltf.animations.map(c=>[c.name,c]));
 for(const {clip} of exercises)clips.delete(clip);
 const body={sex,root,all,outer,bones,grip,index,height,paint:makeHeat(all),clips,mixer:new T.AnimationMixer(root)};
 bind15(body);body.trajectory=makeSampler(body);
 setClip(body,'Standing');

 body.mirror=reflection(body);
 return body
}
function setClip(b,name){
 if(b.binding){b.binding.restore();b.reflectFeet();b.binding=null;floor.children[1].position.set(-.158,.002,.042);floor.children[2].position.set(.158,.002,.042)}
 if(b.clip===name)return;
 b.mixer.stopAllAction();
 b.action=b.mixer.clipAction(b.clips.get(name));b.action.reset().play();b.mixer.update(0);
 b.root.updateMatrixWorld(true);b.clip=name;
 b.outer.forEach(o=>{o.boundingBox=null;o.boundingSphere=null})
}
function updateFrame(){
 if(!request)request=requestAnimationFrame(render)
}
function size(){
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
 if(current&&viewState.record){applyLens();return}
 if(current&&(manualOrbit||lens.zoom!==1||lens.x||lens.y)){applyLens();return}
 if(current)compose(!orbit);else updateFrame()
}
function aim(target,dist,yaw,snap=false,elevation=.058){
 const delta=Math.atan2(Math.sin(yaw-pose.yaw),Math.cos(yaw-pose.yaw));
 const pitch=Math.atan(elevation);
 fitTarget=(viewState.focus?vec(0,current.height*.481,0):target.clone());
 manualOrbit=false;
 if(snap||reduce.matches){pose={target,dist,yaw,pitch};orbit=null}
 else orbit={from:pose,target,dist,delta,pitch,start:performance.now()};
 updateFrame()
}
function compose(snap=false){
 const {focus,side=1,clip,regions=[]}=viewState;
 const h=current.height;
 const fov=Math.tan(cam.fov*Math.PI/360)*(viewState.celebrate?.76:viewState.training?.79:1);
 homeDistance=h*Math.max(1.095,.545/cam.aspect)/(2*fov);
 const center=vec(0,h*.481,0);
 if(clip){
  if(framing[clip]){
   const [y,z,angle,vertical,width,elevation]=framing[clip];
   center.set(0,h*y/100,h*z/100);
   return aim(center,h*Math.max(vertical,width/cam.aspect)/(200*fov),angle,snap,elevation)
  }
  const up=clip==='Shoulder_Press',wide=clip.includes('Raise');
  center.y=h*(up?.60:clip==='Bent_Over_Raise'?.42:.49);
  const dist=h*Math.max(up?1.34:1.12,(wide?1.11:up?.77:.64)/cam.aspect)/(2*fov);
  if(clip==='Bent_Over_Raise')return aim(center,dist,Math.PI+.09,snap,.41);
  return aim(center,dist,clip==='Squat'?.86:0,snap)
 }
 if(viewState.record&&manualOrbit)return;
 if(!focus)return aim(center,homeDistance,viewState.lit?0:orientation,snap||viewState.celebrate);
 const box=new T.Box3(),s=side===1?'_L':'_R';
 for(const key of regions){
  const o=current.index.get(key+s);if(!o)continue;
  o.computeBoundingBox();box.union(o.boundingBox)
 }
 if(box.isEmpty())return aim(center,homeDistance,orientation,snap);
 const target=box.getCenter(vec()),dim=box.getSize(vec()),id=regions[0];
 const rear=/Infraspinatus|Teres_|Levator_|Supraspinatus|Trapezius|Latissimus|Rhomboids|Gluteus|Posterior|Erector|Multifidus|Gastrocnemius|Semitendinosus|Semimembranosus|Biceps_Femoris|Soleus|Triceps|Quadratus/.test(id);
 let yaw=side*(rear?Math.PI-.23:.23);
 if(viewState.fromBody&&regions.length>1)yaw=side*(Math.cos(pose.yaw)<0?Math.PI-.34:.34);
 if(/Tensor_Fasciae|Lateral|Oblique|Serratus|Medius|Minimus|Brachioradialis/.test(id)&&regions.length===1)yaw=side*1.15;
 let dist=Math.max(.76,dim.y*1.32/(2*fov),dim.length()*.66/(fov*Math.min(cam.aspect,1)));
 if(studyAreas[id]||id.startsWith('Deltoid_')&&regions.length>1){
  // Show the paired caps first, then inspect the tapped side in the detail view.
  target.x*=studyAreas[id]?0:.19;
  const width=Math.max(Math.abs(box.min.x),Math.abs(box.max.x))+Math.abs(target.x);
  dist=Math.max(dist,width*1.13/(cam.aspect*fov));
 }else if(/Pectoralis|Rectus_|Trapezius/.test(id)){
  target.x*=.48;dist=Math.max(dist,(Math.abs(target.x)+Math.max(Math.abs(box.min.x),Math.abs(box.max.x)))*1.12/(cam.aspect*fov))
 }
 const focusDistance=Math.min(homeDistance*.77,dist*(studyAreas[id]?1.12:1));
 // Place the selection above the half-open sheet, without resizing the canvas on drag.
 if(stage.closest('.drawer'))target.y-=focusDistance*fov*.36;
 aim(target,focusDistance,yaw,snap)
}
function updateMotion(){
 const {bones,grip,action}=current;
 for(const [i,k] of ['Hand_L','Hand_R'].entries()){
  const bell=weights[i];bones[k].matrixWorld.clone().multiply(grip[i]).decompose(bell.position,bell.quaternion,bell.scale);
 }
 if(profiles[viewState.clip]?.i===128){
  weights[0].position.lerp(weights[1].position,.5);
  weights[0].quaternion.setFromUnitVectors(vec(0,1,0),vec(1,0,0))
 }
 equipment.update(weights,action.getClip().forwardAt?.(action.time)||0);
 arrows(current.trajectory(viewState.clip),action.time,current.height,cam)
}
// Follow the outer hand envelope while keeping the floor and head in frame.
const handPoint=vec(),upAxis=vec(0,1,0);
function fitRaise(){
 if(!autoFrame||manualOrbit||orbit||pointer.size||lens.zoom!==1||!viewState.training||viewState.clip!==current.clip||!['Lateral_Raise','Bent_Over_Raise'].includes(current.clip))return;
 const h=current.height,tan=Math.tan(cam.fov*Math.PI/360);
 if(cam.aspect>=.92)return;
 let desired=h*1.48/(2*tan);
 for(const key of ['Hand_L','Hand_R']){
  current.bones[key].getWorldPosition(handPoint);
  handPoint.sub(pose.target);
  const x=Math.abs(handPoint.x*Math.cos(pose.yaw)-handPoint.z*Math.sin(pose.yaw));
  const depth=(handPoint.z*Math.cos(pose.yaw)+handPoint.x*Math.sin(pose.yaw))*Math.cos(pose.pitch)+handPoint.y*Math.sin(pose.pitch);
  desired=Math.max(desired,depth+(x+.09*h)/(tan*cam.aspect*.94))
 }
 for(const track of current.trajectory(viewState.clip)){
  const cue=segment(track,current.action.time,h);
  if(!cue)continue;
  for(const point of [...cue.path,cue.tip]){
   handPoint.copy(point).sub(pose.target).applyAxisAngle(upAxis,-pose.yaw);
   const depth=handPoint.z*Math.cos(pose.pitch)+handPoint.y*Math.sin(pose.pitch);
   desired=Math.max(desired,depth+(Math.abs(handPoint.x)+.018*h)/(tan*cam.aspect*.96))
  }
 }
 // Follow the smooth animation directly on extension, damp the inward travel.
 if((pref.reduce||reduce.matches)&&moving)desired=Math.max(desired,h*1.24/(2*tan*cam.aspect));
 const dt=Math.min(.15,Math.max(0,(performance.now()-previous)/1000));
 pose.dist=desired>=pose.dist||!moving?desired:T.MathUtils.lerp(pose.dist,desired,1-Math.exp(-dt*9))
}
function positionCamera(){
 const {yaw,dist,target,pitch}=pose;
 // Keep the camera outside the body even when looking up from a tight close-up.
 // The projected scale at the pivot stays constant.
 const radius=Math.max(dist,current.height*1.3);
 if(cam.zoom!==radius/dist){cam.zoom=radius/dist;cam.updateProjectionMatrix()}
 // Build the camera frame directly. At either pole the world up vector
 // is parallel to the sight line, so lookAt cannot preserve yaw.
 cam.rotation.set(-pitch,yaw,0,'YXZ');
 cam.position.set(0,0,radius).applyQuaternion(cam.quaternion).add(target);
 cam.updateMatrixWorld();
 const above=cam.position.y>.005;
 ground?.(above);
 underLight.intensity=1.48*T.MathUtils.smoothstep(-pitch,0,Math.PI/3);
 current.mirror.visible=above&&current.reflect;
 floor.visible=above&&!equipment.hasMat&&!viewState.clip;
 equipment.viewFrom(above)
}
function render(now){
 request=0;
 if(!current||document.hidden)return;
 const cap=pref.quality==='low'?24:pref.quality==='high'?60:pref.quality==='balanced'?30:navigator.hardwareConcurrency<=4?24:45;
 if((moving||viewState.celebrate)&&!orbit&&now-lastPaint<1000/cap-1){updateFrame();return}
 lastPaint=now;
 if(ceremony){
  const quiet=pref.reduce||reduce.matches,ms=quiet?15000:Math.max(0,now-ceremony.start);
  const wave=quiet?0:heartbeat(ms);
  const appear=Math.min(1,ms/1900);
  phase.value=appear*(quiet?1:.63+.85*wave);
  pulse.value=appear*wave;
  if(current.binding&&!ceremony.held){
   const yaw=sequence(current.binding,viewState.order,ms);
   if(!ceremony.manual)pose.yaw=yaw;
   current.reflectFeet();
   for(const [i,side] of ['_R','_L'].entries()){
    const p=current.bones['Toes'+side].getWorldPosition(vec()).lerp(current.bones['Foot'+side].getWorldPosition(vec()),.48);
    floor.children[i+1].position.set(p.x/floor.scale.x,.002,p.z/floor.scale.z)
   }
   ceremony.held=ms>=14000
  }
 }
 if(orbit){
  const t=T.MathUtils.clamp((now-orbit.start)/600,0,1),u=t*t*(3-2*t),a=orbit.from;
  pose={target:vec().lerpVectors(a.target,orbit.target,u),yaw:a.yaw+orbit.delta*u,dist:T.MathUtils.lerp(a.dist,orbit.dist,u),pitch:T.MathUtils.lerp(a.pitch,orbit.pitch,u)};
  if(t===1)orbit=null
 }
 if(moving){current.mixer.update(Math.max(0,Math.min(.15,(now-previous)/1000)));current.root.updateMatrixWorld(true)}
 fitRaise();
 positionCamera();
 const {yaw}=pose;
 $('front').setAttribute('aria-pressed',Math.cos(yaw)>=0);$('back').setAttribute('aria-pressed',Math.cos(yaw)<0);
 if(viewState.clip===current.clip)updateMotion();
 if(viewState.showDeep&&current.guideReady){
  const beat=pref.glow&&!pref.reduce&&!reduce.matches?heartbeat(now):0;
  for(const o of current.all)if(o.visible&&o.userData.review==='draft')o.material.emissiveIntensity=.8+beat*.65
 }
 previous=now;
 if(windowsOn){
  cam.updateMatrixWorld();
  for(const [i,s] of ['_L','_R'].entries()){
   const o=current.index.get(windowKey+s);
   if(!o)continue;
   o.computeBoundingBox();
   const c=o.boundingBox.getCenter(vec()).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
   const radius=Math.max(.065,o.boundingBox.getSize(vec()).length()*(viewState.clip?1.08:.86));
   windows[i].set(c.x/c.z,c.y/c.z,0,radius/Math.abs(c.z))
  }
 }
 renderer.render(scene,cam);
 if(!current.poster&&current.clip==='Standing'&&!viewState.regions?.length&&canvas.width&&canvas.height&&!orbit){
  const tmp=document.createElement('canvas');tmp.width=128;tmp.height=230;
  const w=canvas.height*.55;
  tmp.getContext('2d').drawImage(canvas,(canvas.width-w)/2,0,w,canvas.height,0,0,128,230);
  current.poster='url("'+tmp.toDataURL('image/webp')+'")'
 }
 if(current.poster&&stage.dataset.poster!==current.sex){document.documentElement.style.setProperty('--poster',current.poster);stage.dataset.poster=current.sex}
 if(moving||orbit||viewState.celebrate&&!pref.reduce&&!reduce.matches)updateFrame()
}
const windows=[new T.Vector4(),new T.Vector4()];
let windowsOn=false,windowKey;
// Feather the cutaway in view space so it follows the two posed muscle bellies while orbiting.
function studyWindow(m){
 if(m.userData.studyWindow)return;
 m.userData.studyWindow=true;
 const heat=m.onBeforeCompile;
 m.customProgramCacheKey=()=> 'GYM-heat-window-12';
 m.onBeforeCompile=shader=>{
  heat(shader);
  shader.uniforms.cut={value:windows};
  shader.fragmentShader='uniform vec4 cut[2];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(cut[0].w>0.0){
    float a=length(vViewPosition.xy/vViewPosition.z-cut[0].xy)/cut[0].w;
    float b=length(vViewPosition.xy/vViewPosition.z-cut[1].xy)/cut[1].w;
    diffuseColor.a*=mix(.17,1.,smoothstep(.52,1.,min(a,b)));
   }
   #include <opaque_fragment>`)
 }
}
function paintMuscles(){
 const {regions=[],assist=[],clip}=viewState;
 const map=new Map();
 for(const [list,n] of [[assist,2],[regions,1]])for(const key of list)for(const side of ['_L','_R'])map.set(key+side,n);
 const study=viewState.onDeep&&paintGuideMap(map,clip);
 const deep=study||current.all.some(o=>o.userData.layer==='deep'&&map.has(o.name));
 const xray=deep&&(!clip&&!viewState.lit||viewState.showDeep===true);
 if(clip)viewState.onDeep?.(deep,xray,viewState.guideStatus);
  windowKey=['X10_band-er','GYM15_cable-er'].includes(clip)?'Infraspinatus':['GYM15_band-ir','GYM15_cable-ir'].includes(clip)?'Subscapularis':!clip?viewState.selected:null;
 windowsOn=!!(xray&&studyAreas[windowKey]&&current.index.has(windowKey+'_L'));
 for(const w of windows)w.w=0;
 current.paint(map,viewState.levels);
 current.all.forEach(o=>{
  const inside=o.userData.layer==='deep',m=o.material,mode=map.get(o.name);
  o.visible=!inside||(xray&&!!mode);
  if(inside){m.color.set(mode===2?0xff8718:0xf51531);m.emissive.set(mode===2?0x782600:0x690007)}
  const transparent=!inside&&xray;
  if(!inside&&windowsOn&&!m.userData.studyWindow){studyWindow(m);m.needsUpdate=true}
  if(inside&&o.userData.review==='draft'){
   m.transparent=false;m.depthWrite=true;
   m.emissiveIntensity=1
  }
  if(m.transparent!==transparent){m.transparent=transparent;m.depthWrite=!transparent;m.needsUpdate=true}
  m.depthWrite=!transparent||windowsOn; m.opacity=transparent&&!windowsOn?(mode?.46:.13):1
 });
 current.reflect=!clip&&!xray;
}
async function loadStudy(b){
 if(b.guideReady)return;
 const file='../assets/GYM_'+b.sex+'_Guides112.glb?v='+guideSets.versions[b.sex];
 b.guideLoad??=readGLB(file,false).then(gltf=>attachGuides(b,gltf.scene)).catch(err=>{b.guideLoad=null;throw err});
 await b.guideLoad
}
export async function toggleDeep(){
 if(!current||!viewState.clip)return;
 const b=current,view=viewState;
 if(view.guideStatus==='loading')return;
 if(!view.showDeep&&!b.guideReady&&view.onDeep&&paintGuideMap(new Map(),view.clip)){
  view.guideStatus='loading';view.onDeep(true,false,'loading');
  try{
   await loadStudy(b);view.guideStatus=null
  }catch(err){
   b.guideLoad=null;view.guideStatus='error';
   if(current===b&&viewState===view)view.onDeep(true,false,'error');
   return
  }
  if(current!==b||viewState!==view)return
 }
 view.showDeep=!view.showDeep;paintMuscles();updateFrame()
}
const inFlight=new Map();
async function getMotion(b,ex){
 try{return await requestMotion(ex,b)}
 catch(err){
  // Keep already cached 04.1 packs usable across offline upgrades.
  if(!('caches' in window)||!await caches.match('./moves-'+b.sex+'-04.1.glb'))throw err;
  const pack=await readGLB('./moves-'+b.sex+'-04.1.glb',false);
  const result=pack.animations.find(c=>c.name===ex.clip);
  if(!result)throw err;return result
 }
}
let waiting;
function show(){
 if(waiting){$('loading').hidden=true;canvas.style.visibility='';$('error').hidden=true;waiting=null}
 const b=current,view=viewState,ex=exercises.find(x=>x.clip===view.clip);
 if(!view.clip&&view.focus&&studyAreas[view.selected]&&!b.guideReady){
  const job=waiting={};
  $('loading').hidden=false;
  loadStudy(b).then(()=>{
   if(waiting!==job||current!==b||viewState!==view)return;
   $('loading').hidden=true;show();compose();updateFrame()
  }).catch(()=>{
   if(waiting!==job||current!==b||viewState!==view)return;
   $('loading').hidden=true;$('error').hidden=false;$('retry').onclick=()=>show()
  });
  return
 }
 if(ex&&!b.clips.has(ex.clip)){
  moving=false;ceremony=null;canvas.style.visibility='hidden';
  const id=b.sex+'/'+ex.id,job=waiting={};
  if(!inFlight.has(id))inFlight.set(id,getMotion(b,ex).finally(()=>inFlight.delete(id)));
  const active=()=>job===waiting&&b===current&&viewState===view;
  inFlight.get(id).then(clip=>{
   if(!active())return;
   b.clips.set(ex.clip,clip);show();compose(true);updateFrame();
   const loaded=[...b.clips.keys()].filter(k=>k!==ex.clip&&exercises.some(x=>x.clip===k));
   if(loaded.length>=4){const old=loaded[0];b.mixer.uncacheClip(b.clips.get(old));b.clips.delete(old)}
  }).catch(err=>{
   if(!active())return;
   console.warn(err);$('error').hidden=false;$('retry').onclick=()=>show()
  });return
 }
 const {clip}=viewState;
 ceremony=null;paintMuscles();
 setClip(current,clip||'Standing');
 equipment.set(clip,current);
 ground=appearance(viewState,weights,equipment.rig);strength.value=pref.glow?(pref.quality==='low'?.3:1):0;
 if(viewState.celebrate){
  const seq=ceremony={start:performance.now(),manual:false},b=current;
  getPoses().then(data=>{
   if(!data||ceremony!==seq||b!==current)return;
   b.binding=bindPoses(b,data[0][b.sex],data[1]);seq.start=performance.now();updateFrame()
  })
 }
 weights.forEach(o=>{const fit=profiles[clip]?.fit116&&profiles[clip].bells;const h=o.children[0];h.scale.x=h.scale.z=fit?current.height*.0079/.014:1;h.scale.y=fit?1.24:1;for(const p of o.children.slice(1)){p.userData.bindY??=p.position.y;p.position.y=p.userData.bindY+(fit?Math.sign(p.userData.bindY)*.024:0)}});weights.forEach((o,n)=>o.visible=usesBells(clip)||(profiles[clip]?.bells===2||profiles[clip]?.bells===1&&n===(profiles[clip].i===144&&current.sides?.[clip]===-1?1:profiles[clip].hand)));arrows([],0,current.height);
 moving=!!clip&&!viewState.paused;canvas.dataset.motion=moving?'playing':'paused';
 previous=performance.now()
}
async function load(sex,retry=false){
 const rev=++token;loading=sex;
 $('error').hidden=true;
 for(const key in sources)$(key).setAttribute('aria-pressed',key===sex);
 const spinner=setTimeout(()=>{if(rev===token&&loading)$('loading').hidden=false},250);
 try{
  if(!renderer)studio();
  if(!models.has(sex))models.set(sex,prepare(sex,retry).catch(e=>{models.delete(sex);throw e}));
  const next=await models.get(sex);
  if(token!==rev)return;
  if(current&&current!==next){
   canvas.classList.remove('shown');
   if(!reduce.matches)await wait(225);
   if(token!==rev)return;
   scene.remove(current.root,current.mirror)
  }
  current=next;scene.add(current.root,current.mirror);
  resetLens();
  floor.scale.setScalar(current.height/1.82);
  show();compose(true);
  loading=null;$('loading').hidden=true;
  updateFrame();
  requestAnimationFrame(()=>{if(rev===token){canvas.classList.add('shown');document.body.dataset.ready=sex}})
 }catch(err){
  if(rev!==token)return;
  console.error(err);$('loading').hidden=true;$('error').hidden=false;
  $('retry').onclick=()=>renderer?load(sex,true):location.reload()
 }finally{clearTimeout(spinner)}
}
let gesture,handler;
// Screen fractions relative to the viewport center, positive down and right.
function screenPoint(x,y){
 const r=canvas.getBoundingClientRect();
 return {x:(x-r.left)/r.width-.5,y:(y-r.top)/r.height-.5}
}
function redFocus(){
 const {selected,regions=[],side}=viewState;
 if(!regions.length)return null;
 const bounds=new T.Box3();
 function include(key,suffix){
  const obj=current.index.get(key+suffix);
  if(!obj?.visible)return;
  obj.computeBoundingBox();
  bounds.union(obj.boundingBox.clone().applyMatrix4(obj.matrixWorld))
 }
 if(selected&&regions.includes(selected))include(selected,side===-1?'_R':'_L');
 if(bounds.isEmpty())for(const key of regions)for(const suffix of ['_L','_R'])include(key,suffix);
 if(bounds.isEmpty())return null;
 const point=bounds.getCenter(vec()),p=point.clone().project(cam);
 return {x:p.x/2,y:-p.y/2,point}
}
function closeUp(){
 return lens.zoom>1.001||(viewState.focus&&pose.dist<homeDistance*.999)
}
function limitPan(){
 const auto=viewState.focus?Math.max(1,homeDistance/pose.dist):1;
 const margin=viewState.regions?.length?Math.min(.32,(lens.zoom-1)*.6):0;
 const max=(lens.zoom-1)/2+(auto-1)*lens.zoom+margin;
 lens.x=T.MathUtils.clamp(lens.x,-max,max);
 lens.y=T.MathUtils.clamp(lens.y,-max,max)
}
function beginZoom(mid){
 autoFrame=false;
 manualOrbit=false;
 return {mid,anchor:redFocus(),lens:{...lens},dist:pose.dist,target:pose.target.clone()}
}
function zoomFrom(start,factor,mid){
 const prev=start.lens;
 const raw=prev.zoom*factor;
 const z=T.MathUtils.clamp(raw,1,8),r=z/prev.zoom;
 const a=start.anchor||start.mid;
 // Preserve the exact image under the gesture at every depth. For a selection,
 // ease the tapped side into the center instead of following the finger midpoint.
 const pull=start.anchor?T.MathUtils.smoothstep(r,1,1.55):0;
 const x=start.anchor?a.x*(1-pull):mid.x;
 const y=start.anchor?a.y*(1-pull)-(viewState.focus&&stage.closest('.drawer') ? .18*pull : 0):mid.y;
 lens={zoom:z,x:x+(prev.x-a.x)*r,y:y+(prev.y-a.y)*r};
 pose.dist=start.dist;pose.target.copy(start.target);
 if(prev.zoom>1&&z<prev.zoom&&(!viewState.focus||start.dist>=homeDistance*.999)){
  pose.target.lerp(fitTarget,(prev.zoom-z)/(prev.zoom-1))
 }
 if(viewState.focus&&raw<1&&start.dist<homeDistance){
  pose.dist=Math.min(homeDistance,start.dist/Math.max(.01,raw));
  const u=(pose.dist-start.dist)/(homeDistance-start.dist);
  pose.target.lerp(vec(0,current.height*.481,0),u);
  lens.x*=1-u;lens.y*=1-u
 }
 if(z<1.001)lens.zoom=1;
 limitPan();applyLens()
}
function bindPointers(){
 function pinch(){
  const [a,b]=pointer.values();
  return {gap:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),mid:screenPoint((a.x+b.x)/2,(a.y+b.y)/2)}
 }
 function single(p,continued=false){
  return {x:p.x,y:p.y,prev:p.x,prevY:p.y,drag:false,continued}
 }
 function twoFingers(){
  const {gap,mid}=pinch(),{start}=gesture;
  const dx=mid.x-start.mid.x,dy=mid.y-start.mid.y;
  const shift=Math.hypot(dx*stage.clientWidth,dy*stage.clientHeight);
  // Moving both contacts together translates the view, even with a red focus.
  // Ignore small fluctuations in finger spacing during a two-finger drag.
  if(gesture.zoomed&&Math.abs(gap-gesture.gap)<=Math.max(5,shift*.48)){
   pose.dist=start.dist;pose.target.copy(start.target);
   lens={zoom:start.lens.zoom,x:start.lens.x+dx,y:start.lens.y+dy};
   limitPan();applyLens()
  }else zoomFrom(start,gap/gesture.gap,mid)
 }
 canvas.onpointerdown=e=>{
  if(!current||loading||e.button!==0||pointer.size>=2)return;
  canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});
  orbit=null;if(ceremony)ceremony.manual=true;
  if(pointer.size===1)gesture=single(pointer.get(e.pointerId));
  else{const {gap,mid}=pinch();gesture={drag:true,gap,zoomed:closeUp(),start:beginZoom(mid)}}
 };
 canvas.onpointermove=e=>{
  if(!pointer.has(e.pointerId))return;
  pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointer.size>1){twoFingers();return}
  if(!gesture.drag&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7){
   gesture.drag=true;
   // Rotate around the existing pivot without changing the pan or magnification.
   manualOrbit=true;
  }
  if(!gesture.drag)return;
  const dx=(e.clientX-gesture.prev)/stage.clientWidth;
  const dy=(e.clientY-gesture.prevY)/stage.clientHeight;
  gesture.prev=e.clientX;gesture.prevY=e.clientY;
  pose.yaw-=dx*Math.PI*2;
  pose.pitch=T.MathUtils.clamp(pose.pitch+dy*Math.PI,-pitchLimit,pitchLimit);
  updateFrame()
 };
 function end(e){
  if(!pointer.delete(e.pointerId))return;
  if(pointer.size){gesture=single(pointer.values().next().value,true);return}
  if(e.type!=='pointerup'||gesture.continued||gesture.drag||Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7||(moving&&!viewState.training)||waiting||loading)return;
  const r=canvas.getBoundingClientRect();
  pick.setFromCamera(new T.Vector2((e.clientX-r.x)/r.width*2-1,1-(e.clientY-r.y)/r.height*2),cam);
  for(const m of current.outer)if(!m.boundingSphere||viewState.clip){m.computeBoundingSphere();if(m.boundingBox)m.computeBoundingBox()}
  const inner=current.guideReady&&!viewState.training?current.all.filter(m=>m.visible&&studyAreas[m.userData.region]):[];
  for(const m of inner)m.computeBoundingSphere();
  const hit=pick.intersectObjects(inner,false)[0]||pick.intersectObjects(current.outer,false)[0];
  if(!hit)return;
  if(viewState.training){toggleMotion();return}
  let selected=hit.object;
  if(!selected.userData.region&&!viewState.clip){
   // A touch on the unassigned shell can fall in a narrow inter-muscle gap.
   // Only snap to a nearby visible edge within five CSS pixels and 2 cm.
   let limit=Math.min(.02,10*hit.distance*Math.tan(cam.fov*Math.PI/360)/r.height)**2;
   const v=vec();
   for(const m of current.outer){
    if(!m.userData.region)continue;
    const sphere=m.boundingSphere;
    if(sphere.distanceToPoint(hit.point)>.02)continue;
    for(let j=0;j<m.geometry.attributes.position.count;j++){
     m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld);
     const d=v.distanceToSquared(hit.point);
     if(d<limit){limit=d;selected=m}
    }
   }
  }
  if(selected.userData.region)handler(selected.userData.region,selected.name.endsWith('_L')?1:-1)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
 canvas.onwheel=e=>{
  e.preventDefault();if(!current||loading||pointer.size)return;
  orbit=null;
  const mid=screenPoint(e.clientX,e.clientY);
  zoomFrom(beginZoom(mid),Math.exp(-e.deltaY*.0015),mid)
 };
}
export function init(onPick){
 handler=onPick;
 for(const key in sources)$(key).onclick=()=>{pref.sex=key;save();load(key)};
 for(const [id,y] of [['front',0],['back',Math.PI]])$(id).onclick=()=>{orientation=y;resetLens();if(current)compose()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){previous=performance.now();updateFrame()}});
 load(pref.sex)
}
export function frameBody(group){
 if(!current)return;
 resetLens();compose(true);
 if(!group)return;
 autoFrame=false;
 const point=vec(),joint=current.bones[['','Chest','Pelvis','Shin_L'][group]];
 joint.getWorldPosition(point);point.x=0;
 aim(point,pose.dist*.66,pose.yaw,false,Math.tan(pose.pitch))
}
export function face(yaw){if(current){resetLens();aim(vec(0,current.height*.481,0),homeDistance,yaw)}}
export function model(sex){if(current?.sex!==sex||loading&&loading!==sex)load(sex)}
export const canSwap=clip=>[124,131,137,144,146,148,151,152].includes(profiles[clip]?.i);
export function swapSide(){
 const b=current,clip=viewState.clip;
 if(!b||waiting||!canSwap(clip)||b.clip!==clip)return;
 b.sides??={}; b.sides[clip]=-(b.sides[clip]||1);
 const old=b.clips.get(clip),fraction=b.action.time/old.duration;
 const c=motion15(b,exercises.find(x=>x.clip===clip),profiles[clip].i);
 b.mixer.stopAllAction();b.mixer.uncacheClip(old);b.clips.set(clip,c);b.clip=null;
 show();b.action.time=fraction*c.duration;b.mixer.update(0);b.root.updateMatrixWorld(true);updateFrame()
}
export function display(state={}){
 resetLens();
 if(!state.focus&&!state.clip&&(viewState.focus||viewState.clip))orientation=0;
 viewState=state;
 if(current){show();compose(!!state.record||!!state.preview)}
}
export function toggleMotion(){viewState.paused=!viewState.paused;canvas.dataset.motion=viewState.paused?'paused':'playing';moving=!waiting&&!viewState.paused;previous=performance.now();updateFrame();return moving}

