import * as T from 'three';
import {pref} from './state.js?v=10.1';
export const pulse={value:0},phase={value:0},mode={value:0},strength={value:1};
export function setup(scene,renderer){
 const sun=new T.DirectionalLight(0xfff8ee,1.4);sun.position.set(-1.5,4,1.2);
 sun.target.position.set(0,.4,0);scene.add(sun,sun.target);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-1.65,right:1.65,top:1.7,bottom:-1.7,near:.1,far:9});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.008;sun.shadow.bias=-.0005;sun.shadow.radius=3;
 const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.25}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.002;ground.receiveShadow=true;scene.add(ground);
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const lights=scene.children.filter(o=>o.isDirectionalLight&&o!==sun).map(o=>[o,o.intensity]);
 const metal=new Map();
 return (state,bells,rig)=>{
  const studio=!!state.training;
  pulse.value=0;mode.value=state.lit?1:0;phase.value=state.celebrate?0:1;
  sun.visible=studio&&pref.light;
  for(const [o,i] of lights)if(i)o.intensity=studio?i*(o.color.r<.2?.07:.62):i;
  renderer.shadowMap.enabled=studio&&pref.shadows&&pref.light;
  const level=pref.quality==='auto'?(navigator.hardwareConcurrency<=4?'low':'balanced'):pref.quality;
  const size={low:256,balanced:512,high:1024}[level];
  if(sun.shadow.mapSize.x!==size){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size)}
  const ratio=Math.min(devicePixelRatio||1,{low:1,balanced:1.6,high:2}[level]);
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  for(const object of [...bells,rig])object.traverse(o=>{
   if(!o.isMesh)return;o.castShadow=studio;
   const m=o.material;if(!metal.has(m))metal.set(m,[m.color.clone(),m.roughness,m.metalness]);
   const [c,r,z]=metal.get(m);
   if(studio){m.color.setHex(z>.48?0x3a4045:0x1d2225);m.roughness=.68;m.metalness=z>.48?.57:.14}
   else{m.color.copy(c);m.roughness=r;m.metalness=z}
  });
  return above=>ground.visible=above&&renderer.shadowMap.enabled
 }
}
