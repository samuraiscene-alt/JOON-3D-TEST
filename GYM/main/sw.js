const VERSION='09.3',KEY='joon-gym-main-'+VERSION;
const items=['posing.js','poses.json','stride.json','settings.js','routines.js','records.js','archive.js','gym.css','workout.js','state.js','ui.js','visual.js','heat.js'].map(f=>'./'+f+'?v='+VERSION).concat(['./','./home.css?v='+VERSION,'./app.js?v='+VERSION,'./body.js?v='+VERSION,'./catalog.js?v='+VERSION,'./trajectory.js?v='+VERSION,'./equipment.js?v='+VERSION,'./manifest.webmanifest','../icon.svg','../heat.js','../vendor/three.module.min.js','../vendor/loaders/GLTFLoader.js','../vendor/controls/OrbitControls.js','../vendor/utils/BufferGeometryUtils.js']);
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
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith('joon-gym-main-')&&key!==KEY)await caches.delete(key);
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 if(req.mode==='navigate'&&new URL(req.url).pathname===new URL('./',self.location.href).pathname){
  event.respondWith(fetch(req,{cache:'no-cache'}).catch(()=>caches.match(path('./'),{cacheName:KEY})));return
 }
 if(!allowed.has(req.url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(KEY),hit=req.cache==='reload'?null:await cache.match(req);
  if(hit)return hit;
  const res=await fetch(req);
  if(res.ok)await cache.put(req,res.clone()).catch(()=>{});
  return res
 })())
});
