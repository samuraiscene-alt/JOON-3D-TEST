import {byId,regionArea} from './catalog.js?v=10.1';
export const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export const pad=x=>String(x).padStart(2,'0');
export function day(t=Date.now()){
 const d=new Date(t);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
}
export const defaults=()=>({version:1,history:[],favorites:[],routines:[],draft:null,schedule:{mode:'week',week:{},cycle:[],anchor:day(),exceptions:{}},prefs:{unit:'kg',height:'cm',month:0,week:1,seconds:600,mode:"auto",target:6,work:40,prep:5,rest:30,restEnabled:true,reps:12,hold:30,sex:'Male',quality:'auto',glow:true,shadows:true,light:true,warning:true,reduce:false,voice:true,sound:false,vibrate:false,language:'auto'}});
export const db=defaults(),pref=db.prefs;
const key='joon-gym-lab:local:v1';
let base,serial=Promise.resolve(),last,failed=false;
function write(snapshot){
 return new Promise((resolve,reject)=>{
  if(!base){localStorage.setItem(key,snapshot);resolve();return}
  const tx=base.transaction('app','readwrite'),table=tx.objectStore('app'),get=table.get('state');
  get.onsuccess=()=>{
   if((get.result??null)!==(last??null)){tx.abort();return}
   table.put(snapshot,'state')
  };
  tx.oncomplete=()=>{last=snapshot;resolve()};
  tx.onabort=()=>reject(tx.error||Error('conflict'))
 })
}
export function notify(text){window.dispatchEvent(new CustomEvent('gym-notice',{detail:text}))}
export function save(){
 const snapshot=JSON.stringify(db);
 serial=serial.then(()=>write(snapshot)).then(()=>{failed=false;return true},err=>{
  failed=true;console.error(err);notify('저장 실패 · 다른 창 또는 저장 공간을 확인하세요');return false
 });
 return serial
}
export function hydrate(v){
 const fresh=defaults();
 if(v.version!==1)throw Error('version');
 const next={...fresh.prefs,...v.prefs};
 for(const k of Object.keys(pref))delete pref[k];
 for(const k of Object.keys(db))delete db[k];
 Object.assign(pref,next);Object.assign(db,fresh,v,{prefs:pref});
 const d=db.draft;
 if(d){
  for(const e of d.items){e.mode??="manual";e.work??=pref.work;e.prep??=pref.prep;if(!e.defaults1192){syncDefaults(e);e.defaults1192=true}}
  for(const e of d.items)if(reached(e)){delete e.timer;delete e.break;delete e.waiting;delete e.phase;e.done=true}
  if(d.items[d.index]&&reached(d.items[d.index]))stop(d,d.index)
 }
}
export async function openStore(){
 try{
  base=await new Promise((resolve,reject)=>{
   const req=indexedDB.open('joon-gym-lab-main',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('app');
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
 }catch{base=null}
 if(base)last=await new Promise((resolve,reject)=>{const get=base.transaction('app').objectStore('app').get('state');get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error)});
 const raw=last||localStorage.getItem(key);
 if(raw){hydrate(JSON.parse(raw));if(!last&&base&&await save())localStorage.removeItem(key)}
 window.addEventListener('pageshow',()=>{if(failed)notify('저장 실패 · 다른 창 또는 저장 공간을 확인하세요')});
}
export const groups=['상체','복부','하체'];
export const group=k=>({core:1,hips:2,thighs:2,lower:2}[regionArea[k]]??0);
export const zones=e=>e.expansion?[{upper:0,core:1,lower:2}[e.expansion.area]]:[...new Set(e.primary.map(group))];
export const hold=id=>id==="suitcase-carry"||id==="farmer-carry"||byId.get(id)?.trajectory.mode==='hold';
export const kg=(w,u)=>u==='lb'?Number(w)*.45359237:Number(w);
export const weight=(v,u=pref.unit)=>+(u==='lb'?v/.45359237:v).toFixed(3);
export const elapsed=(clock,now=Date.now())=>clock?Math.max(0,(clock.pause??now)-clock.start-clock.skipped):0;
export function pause(c,now=Date.now()){
 if(!c)return;
 if(c.pause!=null){c.skipped+=now-c.pause;c.pause=null}else c.pause=now
}
export const clock=(now=Date.now())=>({start:now,skipped:0,pause:null});
export function time(seconds){
 const n=Math.abs(Math.trunc(seconds));return (seconds<0?'-':'')+pad(Math.floor(n/60))+':'+pad(n%60)
}
export function precise(ms){
 const n=Math.floor(Math.abs(ms)/10);
 return (ms<0?'-':'')+pad(Math.floor(n/6000))+':'+pad(Math.floor(n/100)%60)+':'+pad(n%100)
}
export function previous(id){for(const h of [...db.history].sort((a,b)=>b.start-a.start)){const x=h.items.find(i=>i.id===id);if(x)return x}}
const fields=['mode','goal','amount','seconds','rest','work','prep'];
function overrides(id){
 const saved=db.targets?.[id];
 if(!saved)return {};
 // Older versions stored a full snapshot even for a single rep edit.
 const keys=saved.explicit??['seconds','rest','work','prep'];
 return Object.fromEntries(keys.filter(k=>fields.includes(k)&&saved[k]!=null).map(k=>[k,saved[k]]))
}
export function syncDefaults(e,change){
 if(e.timer||e.done||e.sets.length||db.draft?.routine||db.exerciseDefaults?.[e.id]||e.todayOnly)return;
 const custom=overrides(e.id);
 const mode=custom.mode??pref.mode;
 const values={mode,goal:mode==='auto'?pref.target:0,amount:hold(e.id)?pref.hold:pref.reps,seconds:pref.seconds,rest:pref.rest,work:pref.work,prep:pref.prep};
 for(const k of fields)if(!(k in custom)&&(!change||change===k||change==='mode'&&k==='goal'))e[k]=values[k];
 if(e.mode==='auto'&&!e.goal)e.goal=pref.target
}
export const loaded=id=>!['body','band'].includes(byId.get(id).tool);
export const assisted=id=>['assisted-pullup','assist-tri-dip'].includes(id);
export function plan(id,prior=true){
 const base=db.exerciseDefaults?.[id];
 if(prior&&base)return goalOf(base);
 const last=prior&&previous(id)?.sets.at(-1),custom=overrides(id);
 return {id,kg:last?.kg??0,amount:hold(id)?pref.hold:pref.reps,goal:(custom.mode??pref.mode)==='auto'?pref.target:0,seconds:pref.seconds,rest:pref.rest,hands:last?.hands||(["db-pullover","suitcase-carry","one-db-row","concentration-curl","db-overhead-tri","db-kickback","db-side-bend","goblet-squat","single-db-calf"].includes(id)?1:2),...origin(last),...custom}
}
export const newDraft=()=>({id:uid(),items:[],index:0,start:null});
export function entry(p){return {defaults1192:true,work:pref.work,prep:pref.prep,...p,mode:p.goal?(p.mode??pref.mode):'manual',sets:[],done:false}}
export const reached=e=>e.goal>0&&e.sets.length>=e.goal;
export function begin(d,i,now=Date.now()){
 const e=d.items[i];if(!e||reached(e)||d.items.some((x,j)=>j!==i&&x.timer))return false;
 d.index=i;d.start??=now;e.timer??=clock(now);e.done=false;return true
}
export function stop(d,i){
 const e=d.items[i];delete e.timer;delete e.break;delete e.waiting;delete e.phase;e.done=e.sets.length>0;
 let next=d.items.findIndex((x,j)=>j>i&&!x.done);if(next<0)next=d.items.findIndex(x=>!x.done);
 d.index=next<0?i:next
}
export const slot=(e,i=e.sets.length)=>e.targets?.[i]??e;
function capture(e,auto=false){
 const x=slot(e);
 e.sets.push({id:uid(),kg:x.kg,original:x.original??weight(x.kg),unit:x.unit??pref.unit,amount:x.amount,hands:x.hands,...(auto?{pending:true}:{})})
}
export function complete(e,now=Date.now()){
 if(e.phase||e.break||e.waiting||reached(e)||!e.timer||e.timer.pause!=null||now-(e.lastTap??0)<900||!Number.isInteger(e.amount)||e.amount<1||e.amount>9999||!Number.isFinite(e.kg)||e.kg<0)return false;
 e.lastTap=now;capture(e);
 if(reached(e)){delete e.timer;delete e.break;delete e.waiting;delete e.phase;e.done=true;return true}
 e.break=pref.restEnabled&&e.rest>0?clock(now):null;
 e.waiting=!e.break;return true
}
export function logSet(d,e,now=Date.now()){
 const i=d.items.indexOf(e);
 if(i<0||!complete(e,now))return false;
 if(reached(e))stop(d,i);
 return true
}
export function volume(id,s){return hold(id)||['assisted-pullup','assist-tri-dip'].includes(id)?0:s.kg*s.amount*(byId.get(id).tool==='dumbbell'?s.hands:1)}
export function stats(items){
 let sets=0,kg=0,reps=0,seconds=0;
 for(const x of items)for(const s of x.sets){sets++;kg+=volume(x.id,s);if(hold(x.id))seconds+=s.amount;else reps+=s.amount}
 return {sets,kg,reps,seconds}
}
function origin(s){
 return s&&['kg','lb'].includes(s.unit)&&Number.isFinite(s.original)&&Math.abs(kg(s.original,s.unit)-s.kg)<.001?{original:s.original,unit:s.unit}:{}
}
export const goalOf=x=>{
 const {id,kg,amount,goal,seconds,rest,hands}=x;
 const config={};
 for(const k of ['work','prep','mode'])if(x[k]!=null)config[k]=x[k];
 return {id,kg,amount,goal,seconds,rest,hands,...config,...origin(x)}
};
export function summarize(d,now=Date.now()){
 const items=d.items.filter(e=>e.sets.length).map(({id,sets})=>{
  const ex=byId.get(id);return {id,sets:sets.map(({pending,...s})=>({...s})),primary:ex.primary,secondary:ex.secondary,zones:zones(ex)}
 });
 if(!d.start||!items.length)return null;
 const date=day(d.start);
 return {id:d.id,date,round:1+Math.max(0,...db.history.filter(h=>h.date===date).map(x=>x.round)),start:d.start,end:now,duration:Math.max(0,now-d.start),items,stats:stats(items),routine:d.routine||null}
}
export function activation(items){
 const regions=[...new Set(items.flatMap(x=>x.primary))];
 return {regions,assist:[...new Set(items.flatMap(x=>x.secondary))].filter(k=>!regions.includes(k)),lit:true}
}

// Translate the current interval without changing the exercise clock or logged sets.
export function applyPlan(e,x,now=Date.now()){
 const oldSpan=span(e),oldRest=e.rest;
 Object.assign(e,goalOf(x),{customRest:x.customRest});
 if(!e.timer||reached(e))return;
 const at=elapsed(e.timer,now);
 if(e.mode==='manual'){
  if(e.phase?.kind==='rest'){
   const remaining=Math.max(0,e.phase.until-at+(e.rest-oldRest)*1000);
   if(remaining>0){
    e.break=clock(now+remaining-e.rest*1000);
    if(e.timer.pause!=null)pause(e.break,now)
   }else e.break=null
  }
  delete e.phase;
 }else if(!e.phase){
  const remaining=e.break?Math.max(0,e.rest*1000-elapsed(e.break,now)):0;
  e.phase=remaining?{kind:'rest',until:at+remaining}:{kind:'work',until:at+span(e)};
  delete e.break;delete e.waiting
 }else{
  const diff=e.phase.kind==='work'?span(e)-oldSpan:e.phase.kind==='rest'?(e.rest-oldRest)*1000:0;
  e.phase.until=Math.max(at,e.phase.until+diff)
 }
}
// Suggestions are opt-in. Compare completed sets, never change the saved target.
export function progression(e){
 const b=db.exerciseDefaults?.[e.id];
 if(!b?.step||!b.goal||e.timer||e.sets.length||e.todayOnly||e.targets||e.goal!==b.goal||e.kg!==b.kg||e.amount!==b.amount)return;
 const sets=previous(e.id)?.sets;
 if(!sets||sets.length<b.goal||!sets.slice(0,b.goal).every(s=>s.amount>=b.amount&&(!loaded(e.id)||(s.hands===b.hands&&(assisted(e.id)?s.kg<=b.kg:s.kg>=b.kg)))) )return;
 if(!loaded(e.id)){
  const amount=Math.min(...sets.slice(0,b.goal).map(s=>s.amount))+b.step;
  if(amount<=9999)return {amount}
 }else{
  const assist=assisted(e.id),values=sets.slice(0,b.goal).map(s=>s.kg);
  const next=assist?Math.max(0,Math.max(...values)-b.step):Math.min(...values)+b.step;
  if(next===e.kg||next>9999)return;
  return {kg:next,original:next,unit:'kg'}
 }
}
export const automatic=e=>e.phase||(!e.timer&&(e.mode??'manual')==='auto'&&e.goal>0);
// Split cumulative milliseconds, so e.g. 100 seconds over 3 sets stays exactly 100 seconds.
function boundary(e,i){
 return Math.round((e.seconds||e.work*e.goal)*1000*i/e.goal)
}
export function span(e,i=e.sets?.length||0){
 if(hold(e.id))return slot(e,i).amount*1000;
 return e.goal?boundary(e,i+1)-boundary(e,i):e.work*1000
}
function remainingWork(e,i){
 if(!hold(e.id))return boundary(e,e.goal)-boundary(e,i);
 let ms=(e.goal-i)*e.amount*1000;
 if(e.targets)for(const [key,x] of Object.entries(e.targets))if(+key>=i&&+key<e.goal)ms+=(x.amount-e.amount)*1000;
 return ms
}
export function planned(e){
 if(!e.goal)return e.seconds*1000;
 return remainingWork(e,0)+Math.max(0,e.goal-1)*e.rest*1000
}
export function remaining(e,now=Date.now()){
 const at=elapsed(e.timer,now);
 if(!automatic(e)){
  if(!e.seconds)return at;
  return planned(e)-at
 }
 const n=e.sets.length,p=e.phase;
 if(n>=e.goal)return 0;
 const rest=(e.goal-n-1)*e.rest*1000;
 if(!p||p.kind==='prep')return remainingWork(e,n)+rest;
 const future=remainingWork(e,n+(p.kind==='work'?1:0));
 return Math.max(0,p.until-at+future+rest)
}
export function startCycle(d,e,now=Date.now()){
 if(e.timer||!automatic(e)||!begin(d,d.items.indexOf(e),now))return false;
 e.phase={kind:e.prep?'prep':'work',until:e.prep?e.prep*1000:span(e)};
 return true
}
// Deadlines are milliseconds on the exercise clock, which excludes pauses.
export function advance(d,e,now=Date.now(),skip=false,finishWork=false){
 if(!e.phase||!e.goal||!e.timer||e.timer.pause!=null||!d.items.includes(e))return false;
 const at=elapsed(e.timer,now);
 let changed=false;
 if(skip&&e.phase.kind==='rest'||finishWork&&e.phase.kind==='work')e.phase.until=at;
 while(e.phase&&at>=e.phase.until){
  const {kind,until}=e.phase;
  changed=true;
  if(kind==='work'){
   if(!reached(e))capture(e,true);
   if(reached(e)){stop(d,d.items.indexOf(e));break}
   if(e.rest){e.phase={kind:'rest',until:until+1000*e.rest};continue}
  }
  e.phase={kind:'work',until:until+span(e)}
 }
 return changed
}
