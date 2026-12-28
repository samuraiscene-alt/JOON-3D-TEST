// Join coincident vertices virtually, so the color gradient spans cut boundaries.
// A pulse displaces only selected interior vertices. Topology stays fixed.
import {BufferAttribute} from 'three';
import {phase,mode,strength,pulse} from './visual.js?v=09.3';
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
 const labels=new Map();
 for(const o of surface)for(const i of o.indices)labels.set(i,labels.has(i)&&labels.get(i)!==o.name?'*':o.name);
 for(const o of surface){
  const g=o.geometry;g.setAttribute('rim',new BufferAttribute(Float32Array.from(o.indices,k=>labels.get(k)==='*'?1:0),1));
  g.setAttribute('level',new BufferAttribute(new Float32Array(o.indices.length),1));
  // Pin every shared border. Fade through three rings before displacing along bind normals.
  const p=g.attributes.position,idx=g.index.array,a=g.attributes.falloff;
  if(!a||o.userData.layer==='shell')continue;
  const mask=Float32Array.from(o.indices,k=>labels.get(k)==='*'?0:1);
  for(let pass=0;pass<3;pass++){
   const src=mask.slice();
   for(let j=0;j<idx.length;j+=3){
    const u=idx[j],v=idx[j+1],w=idx[j+2],d=Math.min(src[u],src[v],src[w])+.25;
    for(const k of [u,v,w])mask[k]=Math.min(mask[k],d)
   }
  }
  g.computeBoundingBox();
  const b=g.boundingBox,spans=['x','y','z'].map(k=>b.max[k]-b.min[k]).sort((a,b)=>a-b);
  const radius=Math.min(.012,spans[1]*.5*.12);
  for(let i=0;i<p.count;i++)a.setX(i,radius*mask[i]*mask[i]*(3-2*mask[i]));
  a.needsUpdate=true
 }
 for(let i=0;i<e.length;i+=2)degree[e[i]]++;
 return (selected,levels={})=>{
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
   const value=o.geometry.attributes.level;
   value.array.fill(selected.has(o.name)?(levels[o.userData.region]??1):0);value.needsUpdate=true;
   o.indices.forEach((i,k)=>weight.setXY(k,h[2*i],h[2*i+1]));weight.needsUpdate=true
  }
 }
}
export function heatShader(mat,amp,glow){
 mat.customProgramCacheKey=()=> 'GYM-heat-3';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.pump=pulse;shader.uniforms.glow=glow;
  Object.assign(shader.uniforms,{phase,mode,strength});
  shader.vertexShader='attribute float rim; attribute float level; varying vec2 vRim;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRim=vec2(rim,level);');
  shader.fragmentShader='uniform float pump; uniform float mode; uniform float phase; uniform float strength; varying vec2 vRim;\n'+shader.fragmentShader;
  shader.vertexShader='attribute float falloff; attribute vec2 heat; uniform float pump; varying vec2 vHeat;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHeat=heat; transformed += normal * pump * falloff * level;');
  shader.fragmentShader='varying vec2 vHeat; uniform float glow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float coverage=smoothstep(.09,.92,vHeat.x+vHeat.y);
  vec3 tint=mix(vec3(1.,.16,.008),vec3(.88,.002,.017),smoothstep(.25,.7,vHeat.x));
  if(mode<.5){
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,coverage);
   totalEmissiveRadiance+=tint*coverage*glow;
  }else{
   float intensity=phase*vRim.y;
   float line=smoothstep(.30,.95,vRim.x);
   float mainRole=smoothstep(.15,.65,vHeat.x);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.014,.038),intensity*(.24+.31*mainRole));
   totalEmissiveRadiance+=strength*intensity*(vec3(.18,.003,.009)+pump*vec3(.14,.002,.003)+(vec3(2.8,.73,.09)+pump*vec3(1.1,.32,.015))*(line+strength*.23*vRim.x));
  }`)
 }
}
