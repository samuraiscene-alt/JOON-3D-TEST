import {db,pref,uid,save,notify,groups,defaults,plan,newDraft,entry,previous,goalOf,weight,day,stats} from './state.js?v=10.1';
import {api,hooks,screens,$,content,go,refresh,h,div,line,stack,small,text,heading,btn,primary,danger,title,tab,select,field,labeled,modal,confirmAction,editor,sortable,changed,t,fmt,name,count,amount,showWeight} from './ui.js?v=10.1';
import {pickList} from './workout.js?v=10.1';
import {validateRoutine,receive,download} from './archive.js?v=10.1';
import {chart,localDate,shift} from './records.js?v=10.1';
import {byId} from './catalog.js?v=10.1';
const presets=[['상체',['db-press','db-lateral','row','curl']],['복부',['crunch','bird-dog','side-plank']],['하체',['squat','leg-curl','calf']],['전신',['squat','push-up','row','bird-dog']]];
const find=id=>db.routines.find(x=>x.id===id);
const runs=id=>db.history.filter(h=>h.routine?.id===id).sort((a,b)=>b.start-a.start);
export const fresh=(label,items=[])=>({id:uid(),name:label,items:items.map(goalOf),note:'',fav:false,archived:false});
export function seed(){
 if(db.seeded)return;
 db.routines.push(...presets.map(([g,ids])=>fresh(t(g)+' · GYM',ids.map(id=>({...plan(id,false),goal:3})))));
 db.seeded=true;save()
}
export function execute(r,recent){
 const d=newDraft();d.routine=structuredClone(r);
 d.routine.items=r.items.map(x=>goalOf(entry(x)));
 d.items=d.routine.items.map(x=>{
  const source=recent&&previous(x.id)?.sets.at(-1);
  const config=source?{...x,amount:source.amount,kg:source.kg,hands:source.hands,unit:source.unit,original:source.original}:goalOf(x);return entry({...config,mode:config.mode??pref.mode,work:config.work??pref.work,prep:config.prep??pref.prep})
 });return d
}
function launch(r){
 if(db.draft?.items.length){modal('진행 중 운동',(box,close)=>box.append(primary('이어하기',()=>{close();go('start')})));return}
 modal(r.name,(box,close)=>{
  const start=recent=>{close();db.draft=execute(r,recent);r.last=Date.now();save();go('start')};
  box.append(small(r.items.map(x=>name(x.id)).join(' · ')),primary('원본 설정으로 시작',()=>start(false)),btn('최근 기록으로 시작',()=>start(true)))
 })
}
export function planned(date,s=db.schedule){
 if(Object.hasOwn(s.exceptions,date))return s.exceptions[date];
 if(s.mode==='week')return s.week[new Date(date+'T12:00:00').getDay()];
 const n=s.cycle.length;
 if(!n)return '';
 const distance=(Date.parse(date)-Date.parse(s.anchor))/86400000;
 return distance<0?'':s.cycle[distance%n]
}
const options=()=>[['','미지정'],['rest','휴식일'],...db.routines.filter(r=>!r.archived).map(r=>[r.id,r.name])];
function exception(date){
 modal(localDate(date),(box,close)=>{
  const set=value=>{if(value==null)delete db.schedule.exceptions[date];else db.schedule.exceptions[date]=value;close();changed()};
  box.append(select(options(),planned(date)||'',set),btn('건너뛰기',()=>set('')),btn('일정으로 복귀',()=>set(null)))
 })
}
hooks.home=()=>{
 const id=planned(day()),r=find(id);
 if(!id||r?.archived)return;
 const el=div('scheduled glass',btn(r?r.name:'휴식일',()=>r?launch(r):exception(day()),'planned'),btn('···',()=>exception(day()),'iconBtn','일정 변경'));
 el.id='schedule';$('stage').append(el)
};
screens.schedule=()=>{
 title('운동 일정');const s=db.schedule;
 const host=stack(tab([['week','요일별'],['cycle','순환']],s.mode,k=>{s.mode=k;changed()}));
 if(s.mode==='week'){
  for(const i of [1,2,3,4,5,6,0])host.append(labeled(localDate(shift('2026-12-27',i),{weekday:'long'}),select(options(),s.week[i]||'',v=>{s.week[i]=v;changed()})))
 }else{
  host.append(labeled('시작일',field('시작일',s.anchor,v=>{if(v){s.anchor=v;changed()}},'date')));
  s.cycle.forEach((id,i)=>host.append(line(text(String(i+1)),select(options(),id,v=>{s.cycle[i]=v;changed()}),btn('×',()=>{s.cycle.splice(i,1);changed()},'iconBtn','삭제'))));
  host.append(btn('+',()=>{s.cycle.push('rest');changed()},'chip','추가'))
 }
 host.append(heading('예정'));
 for(let i=0;i<7;i++){
  const date=shift(day(),i),r=options().find(([k])=>k===planned(date));
  host.append(btn(localDate(date,{weekday:'short',month:'numeric',day:'numeric'})+' · '+t(r?.[1]||'미지정'),()=>exception(date)))
 }
 content.append(host)
};
function unlink(id){
 const a=db.schedule;for(const m of [a.exceptions,a.week,a.cycle])for(const k of Object.keys(m))if(m[k]===id)m[k]=''
}
function store(r){validateRoutine(r);const dest=find(r.id);if(dest)Object.assign(dest,r);else db.routines.push(r);save()}
let working;
function edit(r){
 working=structuredClone(r);go('routineEdit',{id:r.id})
}
function copy(r){const x=fresh(r.name.slice(0,225)+' (2)',r.items);x.note=r.note;return x}
function remove(r){
 confirmAction('루틴을 삭제할까요?',()=>{unlink(r.id);db.routines=db.routines.filter(x=>x!==r);save();go('routines',{},true)})
}
export function shareBody(r,weights){
 return {format:'GYM-routine',version:1,name:r.name,items:r.items.map(x=>weights?goalOf(x):goalOf({...x,kg:0,unit:null}))}
}
export function importBody(obj,weights){
 if(obj.format!=='GYM-routine'||obj.version!==1||!Array.isArray(obj.items))throw Error();
 const r=fresh(obj.name,obj.items);validateRoutine(r);
 if(!weights)r.items.forEach(e=>{e.kg=0;delete e.original;delete e.unit});return r
}
function share(r){
 modal('루틴 공유',(box,close)=>{
  async function send(yes){
   const file='GYM-routine.json',json=JSON.stringify(shareBody(r,yes));close();
   try{
    const files=[new File([json],file,{type:'application/json'})];
    if(navigator.canShare?.({files})){await navigator.share({files});return}
   }catch(e){if(e.name==='AbortError')return}
   download(file,json)
  }
  box.append(small('이름과 목표만 공유합니다. 메모와 기록은 제외됩니다.'),primary('중량 제외',()=>send(false)),btn('목표 중량 포함',()=>send(true)))
 })
}
function importFile(){
 receive(obj=>{
  const r=importBody(obj,true);
  modal(r.name,(box,close)=>{
   box.append(small(r.items.map(x=>name(x.id)).join(' · ')),primary('중량 제외',()=>{close();edit(importBody(obj,false))}),btn('목표 중량 포함',()=>{close();edit(r)}))
  })
 })
}
screens.routines=s=>{
 title('루틴');const archived=!!s.archived;
 const host=stack(line(primary('+ '+t('새 루틴'),()=>edit(fresh(''))),btn('일정',()=>go('schedule')),btn('가져오기',importFile)),
 tab([['active','내 루틴'],['fav','즐겨찾기'],['box','보관함']],archived?'box':s.fav?'fav':'active',key=>go('routines',{archived:key==='box',fav:key==='fav'},true)));
 const list=db.routines.filter(r=>!!r.archived===archived&&(!s.fav||r.fav)),order=div('order');
 sortable(order,list,r=>{
  const last=r.last||runs(r.id)[0]?.start;
  const main=btn(stack(text(r.name),small(count(r.items.length,'종')+(last?' · '+localDate(day(last)):''))),()=>edit(r),'pick grow');
  return [div('portrait routinePic'),stack(main,btn(archived?'복원':'시작',()=>{if(archived){r.archived=false;changed()}else launch(r)},'chip on')),
   btn(r.fav?'★':'☆',()=>{r.fav=!r.fav;changed()},'iconBtn'+(r.fav?' mint':''),'즐겨찾기')]
 },()=>{let i=0;db.routines=db.routines.map(r=>list.includes(r)?list[i++]:r);changed()},
 r=>[btn('복제',()=>edit(copy(r))),danger('삭제',()=>remove(r))]);
 host.append(order);content.append(host)
};
screens.routineEdit=s=>{
 const orig=find(s.id);if(working?.id!==s.id)working=orig&&structuredClone(orig);
 const r=working;if(!r){queueMicrotask(()=>go('routines',{},true));return}
 title(orig?'루틴 수정':'새 루틴');
 const host=stack(labeled('루틴 이름',field('루틴 이름',r.name,v=>r.name=v)),labeled('메모',field('메모',r.note,v=>r.note=v)));
 const order=div('order');
 sortable(order,r.items,x=>[btn(stack(text(name(x.id)),small([showWeight(x),amount(x.id,x),x.goal?count(x.goal,'세트'):null].filter(Boolean).join(' · '))),()=>editor(x.id,x,y=>{Object.assign(x,goalOf(y));refresh()},{remove:()=>{r.items.splice(r.items.indexOf(x),1);refresh()}}),'pick grow')],refresh,x=>[danger('삭제',()=>{r.items.splice(r.items.indexOf(x),1);refresh()})]);
 host.append(order,btn('+ '+t('운동 추가'),()=>{
  const popup=modal('운동 추가',(box,close)=>box.append(pickList({exclude:r.items.map(x=>x.id),add:ids=>{
   r.items.push(...ids.map(id=>plan(id,false)));close();refresh()
  }})));
  popup.classList.add('routinePicker');
  popup.addEventListener('close',()=>{if(api.page.type==='routineEdit')refresh()},{once:true})
 }),
 primary('저장',()=>{if(!r.name.trim()||!r.items.length)return notify('이름과 운동을 입력하세요');store(structuredClone(r));working=null;go('routines',{},true)}));
 if(orig)host.append(line(btn('발전 기록',()=>go('routineStats',{id:orig.id})),btn('복제',()=>edit(copy(r))),btn('공유',()=>share(orig))),
 btn(orig.archived?'복원':'보관함 이동',()=>{orig.archived=!orig.archived;if(orig.archived)unlink(orig.id);save();go('routines',{},true)}),danger('삭제',()=>remove(orig)));
 content.append(host)
};
function fromHistory(r){
 const list=r.items.map(x=>{
  const s=x.sets.at(-1);
  return {...plan(x.id,false),amount:s.amount,kg:s.kg,goal:x.sets.length,hands:s.hands}
 });
 edit(fresh(localDate(r.date),list))
}
hooks.fromRecord=(block,r)=>block.append(btn('루틴으로 저장',()=>fromHistory(r)));
hooks.after=(host,r)=>host.append(btn('루틴으로 저장',()=>fromHistory(r),'chip saveRoutine'));
hooks.options=(box,d,commit)=>{
 if(!d.routine||JSON.stringify(d.routine.items)===JSON.stringify(d.items.map(goalOf)))return false;
 const input=field('루틴 이름',d.routine.name.slice(0,215)+' (2)',()=>{});
 box.append(primary('원본 유지',()=>commit('keep')));
 if(find(d.routine.id))box.append(btn('기존 루틴 업데이트',()=>commit('update')));
 box.append(input,btn('새 루틴으로 저장',()=>{if(input.value.trim())commit({label:input.value.trim()})}));return true
};
hooks.onFinish=(choice,d,r)=>{
 if(choice==='update'&&find(d.routine?.id))find(d.routine.id).items=d.items.map(goalOf);
 if(choice?.label)db.routines.push(fresh(choice.label,d.items))
};
screens.routineStats=s=>{
 title('루틴 발전 기록');const history=runs(s.id);
 if(!history.length){content.append(h('p','','기록이 없습니다.'));return}
 const average=history.reduce((n,x)=>n+x.duration,0)/history.length;
 content.append(heading(history[0].routine.name),div('stats',text(count(history.length,'회')),text(t('평균')+' '+count(Math.round(average/60000),'분'))));
 const ratio=r=>{
  const goal=r.routine.items.reduce((n,x)=>n+x.goal,0);
  return goal?Math.round(r.routine.items.reduce((n,x)=>n+Math.min(x.goal,r.items.find(e=>e.id===x.id)?.sets.length||0),0)/goal*100):null
 };
 content.append(heading('완료율 (%)'),chart(history.map(r=>r.date.slice(5)),history.map(r=>ratio(r)??0)));
 const all=history.flatMap(r=>r.items);
 for(const id of new Set(all.map(x=>x.id))){
  const sets=all.filter(x=>x.id===id).flatMap(x=>x.sets);
  content.append(div('recordRow',text(name(id)),small([fmt(weight(Math.max(...sets.map(x=>x.kg))))+pref.unit,count(Math.max(...sets.map(x=>x.amount)),byId.get(id).trajectory.mode==='hold'?'초':'회')].join(' · '))))
 }
 history.forEach((r,i)=>content.append(btn(stack(text((i===0?t('최근'):i===1?t('직전'):i===history.length-1?t('최초'):'')+' '+localDate(r.date)),small(count(r.stats.sets,'세트')+' · '+(ratio(r)==null?'—':ratio(r)+'%'))),()=>go('daily',{date:r.date}),'pick wide')))
};
