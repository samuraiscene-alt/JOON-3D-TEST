const VERSION='10.1',KEY='joon-gym-main-'+VERSION;
const items=['sheet.js','motion.js','posing.js','poses.json','stride.json','settings.js','routines.js','records.js','archive.js','gym.css','workout.js','state.js','ui.js','visual.js','heat.js'].map(f=>'./'+f+'?v='+VERSION).concat(['./','./home.css?v='+VERSION,'./app.js?v='+VERSION,'./body.js?v='+VERSION,'./catalog.js?v='+VERSION,'./trajectory.js?v='+VERSION,'./equipment.js?v='+VERSION,'./manifest.webmanifest','../icon.svg','../heat.js','../vendor/three.module.min.js','../vendor/loaders/GLTFLoader.js','../vendor/controls/OrbitControls.js','../vendor/utils/BufferGeometryUtils.js']);
for(const code of ['ko','en','ja','zh-CN','zh-TW','es','fr','de'])items.push('./lang/'+code+'.json?v='+VERSION);
const assets=['../assets/GYM_001_Male_TPose.glb','../assets/GYM_002_Female_TPose.glb','./moves-Male-04.1.glb','./moves-Female-04.1.glb'];
const path=p=>new URL(p,self.location.href).href;
const allowed=new Set([...items,...assets].map(path));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(KEY);
 await cache.addAll(items.map(p=>new Request(path(p),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const next=await caches.open(KEY);
 for(const p of assets){
  const req=path(p);if(await next.match(req))continue;
  const old=await caches.match(req);if(old)await next.put(req,old).catch(()=>{})
 }
 const prior='joon-gym-main-10.0';
 if((await caches.keys()).includes(prior)){
  const old=await caches.open(prior);
  for(const req of await old.keys())if(req.url.startsWith(path('./clips/'))&&req.url.endsWith('.json?v=10.0')){
   const res=await old.match(req);if(res)await next.put(req,res).catch(()=>{})
  }
 }
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith('joon-gym-main-')&&key!==KEY)await caches.delete(key);
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 if(req.mode==='navigate'&&new URL(req.url).pathname===new URL('./',self.location.href).pathname){
  event.respondWith(fetch(req,{cache:'no-cache'}).catch(()=>caches.match(path('./'),{cacheName:KEY})));return
 }
 const clip=req.url.startsWith(path('./clips/'))&&req.url.endsWith('.json?v=10.0');
 if(!allowed.has(req.url)&&!clip)return;
 event.respondWith((async()=>{
  const cache=await caches.open(KEY),hit=req.cache==='reload'?null:await cache.match(req);
  if(hit)return hit;
  const res=await fetch(req);
  if(res.ok&&(!clip||res.headers.get("content-type")?.includes("json")))await cache.put(req,res.clone()).catch(()=>{});
  return res
 })())
});
