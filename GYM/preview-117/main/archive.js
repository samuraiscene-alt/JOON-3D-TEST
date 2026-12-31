import {db,pref,save,hydrate,defaults,stats,day,zones,hold,kg,notify} from './state.js?v=10.1';
import {byId} from './catalog.js?v=10.1';
import {modal,btn,danger,primary,confirmAction,small,text,t,refresh,go,hooks} from './ui.js?v=10.1';
export const format='GYM-archive';
const ok=v=>{if(!v)throw Error('invalid data')};
const num=(x,max=1e13)=>Number.isFinite(x)&&x>=0&&x<=max;
export const validDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&day(x+'T12:00:00')===x;
export const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9-]{1,100}$/.test(x);
const unique=a=>{ok(Array.isArray(a)&&new Set(a.map(x=>x.id)).size===a.length);return a};
function checkCycle(x){
 if(x.mode!=null)ok(['manual','auto'].includes(x.mode));
 if(x.work!=null)ok(Number.isInteger(x.work)&&x.work>=1&&x.work<=9999);
 if(x.prep!=null)ok(Number.isInteger(x.prep)&&num(x.prep,300))
}
export function validatePlan(x){
 checkCycle(x);
 if(x.original!==undefined||x.unit!==undefined)ok(num(x.original,30000)&&['kg','lb'].includes(x.unit)&&Math.abs(kg(x.original,x.unit)-x.kg)<.001);
 ok(byId.has(x.id)&&num(x.kg,10000)&&num(x.amount,9999)&&Number.isInteger(x.amount)&&x.amount>0&&[1,2].includes(x.hands));
 for(const k of ['seconds','rest','goal'])ok(Number.isInteger(x[k])&&num(x[k],{seconds:86400,rest:3600,goal:999}[k]))
}
function validateClock(c){if(c)ok(num(c.start)&&num(c.skipped)&&(c.pause===null||num(c.pause)))}
function validateSets(x){
 ok(byId.has(x.id));
 for(const s of unique(x.sets)){
  ok(safeId(s.id)&&num(s.original,30000)&&num(s.kg,10000)&&['kg','lb'].includes(s.unit)&&Number.isInteger(s.amount)&&num(s.amount,9999)&&s.amount>0&&[1,2].includes(s.hands));
  ok(Math.abs(kg(s.original,s.unit)-s.kg)<.001)
 }
}
export function validateRoutine(r){
 ok(safeId(r.id)&&typeof r.name==='string'&&r.name.trim().length&&r.name.length<=240&&typeof r.note==='string'&&r.note.length<=2000&&r.items.length);
 for(const x of unique(r.items))validatePlan(x)
}
export function pack(){return {format,version:1,created:Date.now(),data:structuredClone(db)}}
export function unpack(file){
 ok(file?.format===format&&file.version===1&&file.data?.version===1);
 const v=structuredClone(file.data);
 for(const h of unique(v.history)){
  ok(safeId(h.id)&&num(h.start)&&num(h.end)&&h.end>=h.start&&validDay(h.date)&&Number.isInteger(h.round)&&h.round>0&&h.items.length);
  if(h.routine)validateRoutine(h.routine);
  for(const e of unique(h.items)){
   validateSets(e);ok(e.sets.length);const ex=byId.get(e.id);
   Object.assign(e,{primary:ex.primary,secondary:ex.secondary,zones:zones(ex)});
   delete e.timer;delete e.break
  }
  h.duration=h.end-h.start;h.stats=stats(h.items)
 }
 for(const r of unique(v.routines))validateRoutine(r);
 ok(Array.isArray(v.favorites)&&v.favorites.every(id=>byId.has(id)));
 if(v.draft){
  const d=v.draft;ok(safeId(d.id)&&(d.start===null||num(d.start))&&!v.history.some(h=>h.id===d.id)&&Number.isInteger(d.index)&&num(d.index,Math.max(0,d.items.length-1)));
  if(d.routine)validateRoutine(d.routine);
  for(const e of unique(d.items)){validatePlan(e);validateSets(e);validateClock(e.timer);validateClock(e.break);
   if(e.targets)for(const [i,x] of Object.entries(e.targets)){
    ok(/^\d{1,4}$/.test(i));validateSets({id:e.id,sets:[{...x,id:'slot'}]})
   }
   if(e.phase)ok(e.timer&&e.mode==='auto'&&e.goal>0&&e.work&&['prep','work','rest'].includes(e.phase.kind)&&num(e.phase.until))}
  ok(d.items.filter(e=>e.timer).length<=1)
 }
 if(v.exerciseDefaults!=null){
  ok(typeof v.exerciseDefaults==='object'&&!Array.isArray(v.exerciseDefaults));
  for(const [id,x] of Object.entries(v.exerciseDefaults)){
   ok(id===x.id&&x.goal>0&&num(x.step,9999)&&(['body','band'].includes(byId.get(id)?.tool)?Number.isInteger(x.step)&&x.kg===0:true));
   validatePlan(x)
  }
 }
 const p=v.prefs;
 for(const k of ['work','mode','target','prep'])p[k]??=defaults().prefs[k];
 checkCycle(p);ok(Number.isInteger(p.target)&&p.target>0&&p.target<=999);
 for(const [id,x] of Object.entries(v.targets||{})){
  ok(Object.keys(x).every(k=>['mode','goal','work','prep','rest','amount','seconds','customRest','explicit'].includes(k)));
  if(x.explicit!==undefined)ok(Array.isArray(x.explicit)&&x.explicit.every(k=>['mode','goal','amount','work','rest','seconds','prep'].includes(k)));
  validatePlan({...x,id,kg:0,hands:1})
 }
 if(p.restEnabled===undefined)p.restEnabled=true;
 if(p.heightCm!==undefined)ok(num(p.heightCm,305));
 for(const [k,value] of Object.entries(defaults().prefs))ok(typeof p[k]===typeof value);
 ok(['kg','lb'].includes(p.unit)&&['cm','ft'].includes(p.height)&&['Male','Female'].includes(p.sex)&&['auto','low','balanced','high'].includes(p.quality));
 ok(['auto','en','ko','fr','ja','de','es','zh-CN','zh-TW'].includes(p.language));
 for(const k of ['week','month','seconds','rest','hold','reps'])ok(Number.isInteger(p[k])&&num(p[k],{week:6,month:6,seconds:86400,rest:3600,reps:9999,hold:9999}[k]));
 const a=v.schedule;
 ok(['week','cycle'].includes(a.mode)&&Array.isArray(a.cycle)&&validDay(a.anchor)&&a.week&&a.exceptions);
 for(const id of [...a.cycle,...Object.values(a.week),...Object.values(a.exceptions)])ok(!id||id==='rest'||v.routines.some(r=>r.id===id));
 return v
}
export function combine(a,b){
 const v=structuredClone(a);
 for(const k of ['history','routines']){
  const ids=new Set(v[k].map(x=>x.id));
  for(const x of b[k])if(!ids.has(x.id)&&!(k==='history'&&x.id===a.draft?.id)){
   const row=structuredClone(x);
   if(k==='history'&&v.history.some(h=>h.date===x.date&&h.round===x.round))row.round=1+Math.max(0,...v.history.filter(h=>h.date===x.date).map(h=>h.round));
   v[k].push(row)
  }
 }
 v.exerciseDefaults={...b.exerciseDefaults,...a.exerciseDefaults};
 v.targets={...b.targets,...a.targets};
 v.favorites=[...new Set([...a.favorites,...b.favorites])];
 if(!v.draft&&b.draft&&!v.history.some(h=>h.id===b.draft.id))v.draft=b.draft;
 return v
}
export function download(file,body,type='application/json'){
 const blob=new Blob([body],{type}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return blob.size
}
export function receive(cb){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{try{const file=input.files[0];ok(file&&file.size<50e6);const obj=JSON.parse((await file.text()).replace(/^\uFEFF/,''),(k,v)=>{ok(!['__proto__','prototype','constructor'].includes(k));return v});cb(obj)}catch{notify('파일 형식 또는 버전을 확인하세요')}};
 input.click()
}
export function csv(){
 const rows=[['date','round','exerciseId','exercise','set','original','unit','kg','reps','holdSeconds','hands','volumeKg']];
 for(const r of db.history)for(const e of r.items)e.sets.forEach((s,i)=>rows.push([r.date,r.round,e.id,byId.get(e.id).name,i+1,s.original,s.unit,s.kg,hold(e.id)?'':s.amount,hold(e.id)?s.amount:'',s.hands,stats([{...e,sets:[s]}]).kg]));
 return '\ufeff'+rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
function backup(){
 const obj=pack(),size=download('GYM-'+obj.created+'.json',JSON.stringify(obj));
 db.backup={date:obj.created,size};save()
}
export function archiveUI(host,redraw=refresh){
 const v=db.backup;
 host.append(small(!v?t('최근 백업')+' · —':t('최근 백업')+' · '+new Date(v.date).toLocaleString(document.documentElement.lang)+' · '+(v.size/1024).toFixed(1)+' KB'));
 host.append(btn('JSON 백업',()=>{backup();redraw()}),btn('CSV 내보내기',()=>download('GYM-'+day()+'.csv',csv(),'text/csv;charset=utf-8')),
 btn('복원',()=>receive(obj=>{
  const data=unpack(obj);
  modal('복원',(box,close)=>{
   const restore=merge=>{close();confirmAction(merge?'기존 데이터와 병합할까요?':'기존 데이터를 교체할까요?',async()=>{
    const before=pack();backup();
    try{await keepCopy(before);const v=merge?combine(db,data):data;hydrate({...v,backup:db.backup});if(!await save())throw Error();location.replace(location.pathname+location.search)}
    catch{hydrate(before.data);notify('복원 실패')}
   })};
   box.append(text(data.history.length+' · '+t('운동 기록')),small('병합 시 중복과 설정은 현재 기기 값을 유지합니다.'),primary('병합',()=>restore(true)),danger('교체',()=>restore(false)))
  })
 })),btn('복원 전 사본',async()=>{try{const copy=await keepCopy();if(!copy)throw Error();download('GYM-before-restore.json',JSON.stringify(copy))}catch{notify('사본 없음')}}),
 danger('데이터 초기화',()=>modal('데이터 초기화',(box,close)=>{
  for(const [k,n] of Object.entries({history:'운동 기록',draft:'진행 중 운동',routines:'루틴',prefs:'설정',favorites:'즐겨찾기',all:'전체 삭제'})){
   box.append(danger(n,()=>confirmAction(t(n)+' · '+t('삭제할까요?'),async()=>{
    close();const fresh=defaults();
    if(k==='all'){for(const a of Object.keys(db))if(a!=='prefs')delete db[a];hydrate(fresh);await keepCopy(null).catch(()=>{})}
    else if(k==='prefs'){delete pref.heightCm;Object.assign(pref,fresh.prefs)}
    else{db[k]=fresh[k];if(k==='routines')db.schedule=fresh.schedule}
    if(await save())location.replace(location.pathname+location.search)
   })))
  }
 })))
}
function keepCopy(data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('joon-gym-rollback',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('backup');req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{const conn=req.result,tx=conn.transaction('backup','readwrite'),s=tx.objectStore('backup'),op=data===undefined?s.get('last'):s.put(data,'last');tx.oncomplete=()=>{conn.close();resolve(op.result)};tx.onabort=()=>reject(tx.error)}
 })
}
