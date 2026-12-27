// Join coincident vertices virtually, so the color gradient spans cut boundaries.
// A pulse displaces only selected interior vertices. Topology stays fixed.
import {BufferAttribute} from 'three';
export function makeHeat(objects){
 const map=new Map(),surface=objects.filter(o=>o.userData.layer!=='deep');
 let next=0,edges=[];
 for(const o of surface){
  const g=o.geometry,p=g.attributes.position,a=g.index.array;
  const vi=new Int32Array(p.count);
  for(let i=0;i<p.count;i++){
   const key=[p.getX(i),p.getY(i),p.getZ(i)].join('/');
   if(!map.has(key))map.set(key,next++);
   vi[i]=map.get(key)
  }
  o.indices=vi;
  for(let j=0;j<a.length;j+=3){
   const i=vi[a[j]],k=vi[a[j+1]],l=vi[a[j+2]];
   edges.push(i,k,k,l,l,i)
  }
  g.setAttribute('heat',new BufferAttribute(new Float32Array(p.count*2),2));
 }
 const n=next,e=new Int32Array(edges);edges=null;map.clear();
 const degree=new Float32Array(n);
 for(let i=0;i<e.length;i+=2)degree[e[i]]++;
 return selected=>{
  let h=new Float32Array(n*2),b=h.slice();
  for(const o of surface){
   const index=selected.get(o.name);if(!index)continue;
   for(const j of o.geometry.index.array){const i=o.indices[j];h[2*i+index-1]+=1/degree[i]}
  }
  if(selected.size)for(let t=0;t<6;t++){
   b.fill(0);
   for(let j=0;j<e.length;j+=2){const i=e[j]*2,k=e[j+1]*2;b[i]+=h[k];b[i+1]+=h[k+1]}
   for(let j=0;j<n*2;j++)b[j]=.36*h[j]+.64*b[j]/degree[j>>1];
   [h,b]=[b,h]
  }
  for(const o of surface){
   const weight=o.geometry.attributes.heat;
   o.indices.forEach((i,k)=>weight.setXY(k,h[2*i],h[2*i+1]));weight.needsUpdate=true
  }
 }
}
export function heatShader(mat,amp,glow){
 mat.customProgramCacheKey=()=> 'GYM-heat-2';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.pump=amp;shader.uniforms.glow=glow;
  shader.vertexShader='attribute float falloff; attribute vec2 heat; uniform float pump; varying vec2 vHeat;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHeat=heat; transformed += normal * pump * falloff;');
  shader.fragmentShader='varying vec2 vHeat; uniform float glow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float coverage=smoothstep(.09,.92,vHeat.x+vHeat.y);
  vec3 tint=mix(vec3(1.,.16,.008),vec3(.88,.002,.017),smoothstep(.25,.7,vHeat.x));
  diffuseColor.rgb=mix(diffuseColor.rgb,tint,coverage);
  totalEmissiveRadiance+=tint*coverage*glow;`)
 }
}
