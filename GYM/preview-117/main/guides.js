import {guideSets} from './guideSets.js';
import {Skeleton} from 'three';
// Separate from the official muscle catalog, search, history and statistics.
export function attachGuides(body,scene){
 if(body.guideReady)return;
 const meshes=[],seen=new Set(),base=body.outer.find(o=>o.isSkinnedMesh).skeleton;
 const inverse=new Map(base.bones.map((b,i)=>[b.name,base.boneInverses[i]]));
 let skeleton;
 scene.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const d=o.userData;
  if(!guideSets.regions[d.region]||!['_L','_R'].some(s=>d.region+s===o.name)||seen.has(o.name)||body.index.has(o.name)||d.layer!=='deep'||d.review!=='draft')throw Error('Invalid internal guide '+o.name);
  seen.add(o.name);
  const bones=o.skeleton.bones.map((b,i)=>{
   const target=body.bones[b.name],mat=inverse.get(b.name);
   if(!target||!mat||mat.elements.some((n,j)=>Math.abs(n-o.skeleton.boneInverses[i].elements[j])>1e-5))throw Error('Guide rig mismatch '+b.name);
   return target
  });
  if(!skeleton)skeleton=new Skeleton(bones,bones.map(b=>inverse.get(b.name).clone()));
  if(skeleton.bones.length!==bones.length||bones.some((b,i)=>b!==skeleton.bones[i]))throw Error('Guide joint order');
  meshes.push(o)
 });
 if(meshes.length!==Object.keys(guideSets.regions).length*2)throw Error('Incomplete guide pack');
 for(const o of meshes){
  o.visible=false;o.frustumCulled=false;o.castShadow=false;
  o.bind(skeleton,o.bindMatrix.clone());
  body.root.add(o);body.index.set(o.name,o);body.all.push(o)
 }
 body.guideReady=true;
 body.root.updateMatrixWorld(true)
}
export function paintGuideMap(map,clip){
 const set=guideSets.clips[clip];
 if(!set)return false;
 for(const [keys,layer] of [[set.secondary,2],[set.primary,1]])for(const key of keys)for(const s of ['_L','_R'])map.set(key+s,layer);
 return !!(set.primary.length||set.secondary.length)
}
