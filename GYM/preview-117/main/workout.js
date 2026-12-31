import {matchesTool} from './catalog.js?v=10.1';
import {selectPoses} from './posing.js?v=10.1';
import {remaining,applyPlan,slot,advance,automatic,loaded,progression,span,startCycle,db,pref,save,notify,clock,precise,elapsed,pause,time,hold,plan,previous,entry,newDraft,begin,stop,logSet,reached,stats,summarize,activation,kg,groups,zones,day} from './state.js?v=10.1';
import {byId,exercises,areas,regionArea,tools,muscleLabels} from './catalog.js?v=10.1';
import {api,hooks,screens,$,gym,content,overlay,go,refresh,h,div,line,stack,small,text,heading,btn,primary,danger,title,tab,select,field,labeled,modal,confirmAction,pickDuration,editor,sortable,searchMatch,fit,changed,t,fmt,name,amount,count,inputWeight,showWeight,labelSet,announce} from './ui.js?v=10.1';
import {canSwap,swapSide,display,toggleMotion,frameBody} from './body.js?v=10.1';
let interval,resize,filter,completion;
const draft=()=>db.draft;
const active=()=>draft()?.items.findIndex(x=>!!x.timer)??-1;
export function homeLabel(){
 $('today').textContent=t(draft()?.items.length?'오늘 운동 이어하기':'오늘 운동 시작');hooks.home?.()
}
export function clearSessionUI(){
 hooks.pickExercise=null;overlay.classList.remove('resting');overlay.inert=false;clearTimeout(completion);cancelAnimationFrame(interval);resize?.disconnect();overlay.replaceChildren();gym.classList.remove('full','training','finished','alarm','daily');gym.style.removeProperty('--daily');$('schedule')?.remove();
}
export function addExercise(id,alternative=false){
 const d=db.draft??=newDraft();
 if(!d.items.some(e=>e.id===id))d.items.push(entry(plan(id,!alternative)));
 save();go('start')
}
export function pickList({initial=[],add,exclude=[],groupOnly=false}){
 let picked=new Set(initial),zonesOn=[],mode='all',tool='',area='',muscle='',query='';
 const root=stack(),rows=div('results'),submit=primary('추가',()=>{if(picked.size)add([...picked])});
 const recent=[...new Set([...db.history].sort((a,b)=>b.start-a.start).flatMap(h=>h.items.map(i=>i.id)))];
 const input=field('운동 검색','',v=>{query=v;list()},'search');input.placeholder=t('운동명 · 기구 · 근육');
 const category=div('stack'),quick=div('quick'),advanced=h('details','moreFilters');
 advanced.append(h('summary','','☰'),category);
 advanced.querySelector('summary').ariaLabel=t('세부 근육');
 root.classList.add('picker119');input.placeholder=t('운동 검색');
 function options(){
  const chips=[['','전체'],['chest',areas.chest[0]],['back',areas.back[0]],['shoulder',areas.shoulder[0]],['legs',groups[2]],['arms',areas.arms[0]],['core',areas.core[0]]];
  quick.replaceChildren(...chips.map(([key,label])=>btn(label,()=>{
   mode='all';tool=muscle='';area=key==='legs'?'':key;zonesOn=key==='legs'?[2]:[];options()
  },'chip'+((key==='legs'?zonesOn.includes(2):area===key&&!zonesOn.length)?' on':''))));
 
  category.replaceChildren(tab(groups.map((g,i)=>[i,g]),zonesOn,i=>{zonesOn=zonesOn.includes(i)?zonesOn.filter(v=>v!==i):[...zonesOn,i];options()},true),
   tab([['all','전체'],['recent','최근'],['fav','즐겨찾기']],mode,k=>{mode=k;options()}),
   div('pickFilters',select([['','운동 기구'],...Object.entries(tools)],tool,v=>{tool=v;list()}),
    select([['','신체 영역'],...Object.entries(areas).map(([k,[n]])=>[k,n])],area,v=>{area=v;muscle='';options()}),
    select([['','세부 근육'],...Object.entries(muscleLabels).filter(([k])=>!area||regionArea[k]===area)],muscle,v=>{muscle=v;list()})));
  list()
 }
 function list(){
  rows.replaceChildren();
  const data=mode==='recent'?recent.map(id=>byId.get(id)):exercises;
  for(const ex of data){
   if(!ex||exclude.includes(ex.id))continue;
   const id=ex.id,fav=db.favorites.includes(id),keys=[...ex.primary,...ex.secondary];
   if(mode==='fav'&&!fav||zonesOn.length&&!zones(ex).some(k=>zonesOn.includes(k))||tool&&!matchesTool(ex,tool)||area&&!keys.some(k=>regionArea[k]===area)||muscle&&!keys.includes(muscle)||!searchMatch(ex,query))continue;
   const on=picked.has(id);
   const show=()=>{if(gym.classList.contains('drawer'))api.openMiddle();display({clip:ex.clip,regions:ex.primary,assist:ex.secondary,lit:true,preview:true,paused:pref.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches})};
   const toggle=()=>{on?picked.delete(id):picked.add(id);list()};
   const tile=div('exTile'),i=exercises.indexOf(ex);
   if(i>=120){tile.classList.add('tile15');tile.style.backgroundPosition=((i-120)%8*100/7)+'% '+(Math.floor((i-120)/8)*100/3)+'%'}else tile.style.backgroundPosition=(i%10*100/9)+'% '+(Math.floor(i/10)*100/11)+'%';
   const sample=btn([tile,text(ex.name)],show,'pick grow');
   const favorite=btn(fav?'★':'☆',()=>{db.favorites=fav?db.favorites.filter(k=>k!==id):[...db.favorites,id];save();list()},'iconBtn'+(fav?' mint':''),'즐겨찾기');
   const check=btn(on?'✓':'+',toggle,'round'+(on?' on':''),ex.name);check.setAttribute('aria-pressed',on);
   rows.append(line(sample,advanced.open?favorite:null,check))
  }
  if(!rows.childElementCount)rows.append(small('검색 결과가 없습니다.'));
  submit.disabled=!picked.size;submit.textContent=(picked.size?count(picked.size,'개')+' ':'')+t('추가')
 }
 if(api.page?.type==='choose'||api.page?.type==='start')hooks.pickExercise=(key,side)=>{
  mode='all';tool='';area=regionArea[key];muscle=key;zonesOn=[];input.value=query='';
  advanced.open=true;options();content.scrollTop=0;
  display({focus:true,fromBody:true,regions:[key],selected:key,side});
  api.openMiddle();
  const top=category.querySelector('.pickFilters').getBoundingClientRect().top;
  content.scrollTop=Math.max(0,top-content.getBoundingClientRect().top-7);
  return true
 };
 advanced.ontoggle=list;options();root.append(div('filterHead',input,advanced),quick,rows,div('sticky',submit));return root
}
screens.choose=()=>{
 title('운동 추가');
 const d=db.draft??=newDraft();
 content.append(pickList({exclude:d.items.map(e=>e.id),add:ids=>{
  d.items.push(...ids.map(id=>entry(plan(id))));save();go('start',{},true)
 }}))
};
function editItem(e){
 const last=previous(e.id)?.sets.at(-1);
 if(e.timer&&!e.timer.pause){pause(e.timer);if(e.break&&!e.break.pause)pause(e.break);save();refresh()}
 editor(e.id,e,x=>{
  const prior=reached(e);applyPlan(e,x);
  const d=draft();e.todayOnly=true;
  if(reached(e)){
   stop(d,d.items.indexOf(e));save();
   if(api.page.type==='train')go('start',{},true);else refresh()
  }else{
   if(prior){e.done=false;d.index=d.items.indexOf(e)}
   changed()
  }
 },{previous:last?{kg:last.kg,original:last.original,unit:last.unit,amount:last.amount,hands:last.hands}:null})
}
export function editSet(e,s,update){
 editor(e.id,s,x=>{Object.assign(s,x);update()},{mode:'set',remove:()=>{const prior=reached(e);e.sets=e.sets.filter(a=>a!==s);if(!e.sets.length||prior&&!reached(e))e.done=false;update()}})
}
export function setsPanel(e,update){
 const el=h('details','sets');el.append(h('summary','',count(e.sets.length,'세트')+' · '+t('수정')));
 e.sets.forEach((s,j)=>el.append(btn(count(j+1,'세트')+'　'+labelSet(e.id,s),()=>editSet(e,s,update),'setLine')));return el
}
function finish(d){
 const result=summarize(d);
 if(!result){confirmAction('완료한 세트가 없습니다. 운동을 취소할까요?',()=>{db.draft=null;save();go('home')});return}
 modal('오늘 운동 종료',(box,close)=>{
  box.append(text(count(result.items.length,'종')+' · '+count(result.stats.sets,'세트')));
  const pending=d.items.filter(e=>e.sets.some(x=>x.pending));
  if(pending.length){
   box.append(heading('자동 기록 확인 · 실제 횟수와 중량을 확인하세요'));
   for(const e of pending)box.append(text(name(e.id)),setsPanel(e,()=>{save();close();refresh();finish(d)}))
  }
  const commit=async choice=>{
   if(d!==draft()||!box.closest('dialog')?.open)return;
   const result=summarize(d);
   if(!result)return;
   const snapshot=structuredClone(db);db.history.push(result);db.draft=null;
   hooks.onFinish?.(choice,d,result);
   if(!await save()){Object.assign(db,snapshot,{prefs:pref});return}
   close();announce('오늘 운동 완료');go('finish',{id:result.id},true)
  };
  if(!hooks.options?.(box,d,commit))box.append(primary('저장',()=>commit('keep')))
 })
}
screens.start=()=>{
 const d=db.draft??=newDraft();title('오늘 운동');
 if(!d.items.length){screens.choose();return}
 const selected=d.items[active()]||d.items[d.index]||d.items[0];
 const open=e=>{if(active()>=0&&d.items[active()]!==e){notify('진행 중인 운동을 먼저 멈춰 주세요');return}
  if(reached(e))return editItem(e);
  d.index=d.items.indexOf(e);save();go('train',{id:e.id})};
 const order=div('order');
 sortable(order,d.items,(e,i)=>{
  const ex=byId.get(e.id);
  const subtitle=[count(e.sets.length,'세트')+(e.goal?' / '+e.goal:''),...(loaded(e.id)&&e.kg?[showWeight(e)]:[]),amount(e.id,e)].join(' · ');
  const main=btn(stack(text((e.done?'✓ ':'')+ex.name),small(subtitle)),()=>open(e),'pick grow'+(e.done?' completed':'')+(e===selected?' marked':''));
  const next=!d.routine&&progression(e);
  const suggestion=next?btn(t('점진적 과부하')+' · '+(next.kg!=null?showWeight(next):amount(e.id,next)),()=>{Object.assign(e,next,{todayOnly:true});changed()},'chip mint'):null;
  return [stack(main,suggestion,e.sets.length?setsPanel(e,changed):null),btn('▷',()=>go('detail',{exercise:e.id}),'iconBtn','운동 방법'),btn('···',()=>editItem(e),'iconBtn','목표 설정')]
 },()=>{d.index=Math.max(0,d.items.indexOf(selected));changed()},e=>[danger('삭제',()=>confirmAction('운동과 세트를 삭제할까요?',()=>{d.items=d.items.filter(x=>x!==e);d.index=Math.max(0,d.items.indexOf(selected));changed()}))]);
 content.append(stack(d.routine?heading(d.routine.name):null,d.items.every(e=>e.done)?null:primary((selected.timer?t('이어하기'):t('운동 시작'))+' · '+name(selected.id),()=>open(selected)),order,btn('+ '+t('운동 추가'),()=>go('choose')),btn('오늘 운동 종료',()=>finish(d),'chip finishBtn')))
};
function numPad(e,k,draw){
 if(e.phase&&!e.timer.pause){pause(e.timer);save();draw()}
 if(k==='amount'&&hold(e.id))return pickDuration('유지 시간',e.amount,9999,v=>{e.amount=v;e.todayOnly=true;save();draw()},1);
 const w=k==='kg',id=e.id,label=w?({barbell:'바 포함 총중량',dumbbell:'덤벨 1개 중량',body:'추가 중량'})[byId.get(id).tool]||'중량':hold(id)?'유지 시간 (초)':'횟수';
 modal(label,(box,close)=>{
  let n=w?inputWeight(e):e.amount;
  const input=field(label,n,x=>n=x,w?'decimal':'number');input.autofocus=true;
  function submit(){if(!input.checkValidity()||!w&&n<1)return input.focus();
   if(w)Object.assign(e,{todayOnly:true,kg:kg(n,pref.unit),original:n,unit:pref.unit});else {e.amount=n;e.todayOnly=true}
   save();close();draw()
  }
  input.onkeydown=ev=>{if(ev.key==='Enter')submit()};box.append(line(input,small(w?pref.unit:hold(id)?'초':'회')),primary('확인',submit))
 })
}
screens.train=s=>{
 const d=draft(),e=d?.items.find(x=>x.id===s.id);
 if(!e||reached(e)||active()>=0&&e!==d.items[active()]){queueMicrotask(()=>go('start',{},true));return}
 const ex=byId.get(e.id);gym.classList.add('full','training');
 let paused=pref.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const back=()=>go('start',{},true);
 const timer=btn('',()=>{if(automatic(e)&&e.timer)return control();if(e.timer){pause(e.timer);if(e.break&&!!e.break.pause!==!!e.timer.pause)pause(e.break);save();draw()}else editItem(e)},'clock','타이머 일시정지 및 재개');
 const rest=btn('',()=>{
  if(e.timer?.pause)return;
  if(e.break)pause(e.break);
  else if(e.waiting&&e.rest>0){e.waiting=false;e.break=clock();announce('휴식 시작')}
  else return;
  save();draw()
 },'rest','휴식');
 const auto=btn('자동',()=>{pref.restEnabled=!pref.restEnabled;save();draw()},'autoRest','휴식 타이머');
 auto.setAttribute('role','switch');
 const top=div('trainTop glass',btn(stack(h('strong','',ex.name),ex.name!==ex.englishName?small(ex.englishName):null),back,'pick grow','오늘 운동'),timer);
 const rail=div('rail');
 const tools=btn('···',()=>{if(e.phase&&!e.timer.pause)control();return modal('운동 설정',(box,close)=>{
  const action=(s,fn)=>btn(s,()=>{close();fn()});

  if(e.timer&&e.sets.length)box.append(action('종목 완료',()=>commitSet(true)));
  if(canSwap(ex.clip))box.append(action('좌우 전환',swapSide));
  box.append(action('동작 재생',()=>toggleMotion()),action('오늘 운동',back),action('목표 설정',()=>editItem(e)),action('운동 방법',()=>go('detail',{exercise:e.id})),
   action('운동 추가',()=>go('choose')),line(...['전신',...groups].map((g,i)=>action(g,()=>frameBody(i)))));
  if(e.sets.length)box.append(setsPanel(e,changed));
  if(e.break)box.append(action('휴식 종료',()=>{e.break=null;save();draw()}))
 })},'mini glass','운동 설정');
 rail.append(div('restBox glass',rest,auto),tools);
 const bottom=div('caps glass');
 const center=div('cycleHint glass'),hint=text(''),digits=h('b'),extras=line(
  btn('+10'+t('초'),()=>{if(e.phase?.kind==='rest'&&!busy){e.phase.until+=10000;save();paint()}},'chip'),
  btn('건너뛰기',()=>{if(e.phase?.kind==='rest'&&!e.timer.pause)transition(true)},'chip')
 );
 center.hidden=true;center.append(hint,digits);
 extras.classList.add('restActions');extras.hidden=true;
 const handle=btn('',()=>expand(!expanded),'setHandle','세트'),cards=div('setCards'),drawer=div('setDrawer glass',handle,cards);
 let expanded=false,downY=null,ignore=0,previousPhase='';
 function expand(v){
  expanded=v;drawer.classList.toggle('expanded',v);handle.setAttribute('aria-expanded',v);
  if(v)cards.scrollTop=Math.max(0,e.sets.length-1)*44
 }
 handle.onpointerdown=ev=>{downY=ev.clientY;handle.setPointerCapture(ev.pointerId)};
 handle.onpointerup=ev=>{if(downY!==null&&Math.abs(ev.clientY-downY)>8){expand(ev.clientY<downY);ignore=performance.now()+400}downY=null};
 handle.onclick=()=>{if(performance.now()>ignore)expand(!expanded)};
 function changeSlot(i){
  if(busy)return;
  if(e.phase&&!e.timer.pause){pause(e.timer);save();draw()}
  if(i<e.sets.length)return editSet(e,e.sets[i],changed);
  const x=slot(e,i);
  editor(e.id,{kg:x.kg,original:x.original??inputWeight(x),unit:x.unit??pref.unit,hands:x.hands,amount:x.amount},v=>{
   (e.targets??={})[i]=v;save();draw()
  },{mode:'set'})
 }
 function drawCards(){
  const phase=e.phase?.kind||(e.break?'rest':'');
  if(phase!==previousPhase){expand(phase==='rest');previousPhase=phase}
  const restNow=phase==='rest'&&!e.timer?.pause&&autoMode;
  overlay.classList.toggle('resting',restNow);
  extras.hidden=!restNow;
  const nodes=[];
  for(let i=0;i<(e.goal||e.sets.length+1);i++){
   const x=e.sets[i]||slot(e,i);
   nodes.push(btn([text(count(i+1,'세트')),text(!loaded(e.id)?'—':showWeight(x)),text(amount(e.id,x)),text(i<e.sets.length?'✓':'')],()=>changeSlot(i),'planRow'+(i===e.sets.length?' current':'')))
  }
  cards.replaceChildren(...nodes);expand(expanded)
 }
 const preset=btn('',()=>editItem(e),'preset glass');
 const setText=(el,str)=>{if(el.textContent!==str)el.textContent=str};
 const autoMode=!!automatic(e);
 if(autoMode)rail.firstChild.replaceWith(preset);
 let cue='',warning='',lastSeen='';
 const say=msg=>{if(pref.voice)window.speechSynthesis?.cancel();announce(msg)};
 function paint(){
  const p=e.phase,kind=p?.kind,paused=!!e.timer?.pause;
  const left=p?Math.max(0,p.until-elapsed(e.timer)):span(e);
  const n=Math.min(e.goal,e.sets.length+1),sec=Math.ceil(left/1000);
  tick();
  setText(preset,t('자동')+' · '+(kind==='prep'?t('준비'):t('세트'))+' '+time(kind==='rest'?Math.ceil(span(e)/1000):sec));
  if(!p){center.hidden=true;return}
  const token=kind+n;
  let msg=kind==='prep'?t('준비'):kind==='rest'?t('{n}세트 완료').replace('{n}',e.sets.length):n===e.goal?t('마지막 세트입니다'):t('{n}세트 시작합니다').replace('{n}',n);

  if(!paused&&cue!==token){
   cue=token;say(kind==='prep'&&sec===5?t('5초 후 시작합니다'):msg);
   if(kind==='prep'&&sec===5)warning=token
  }
  if(!paused&&kind!=='work'&&sec===5&&warning!==token){warning=token;say('5초 후 시작합니다')}
  const hidden=!paused&&kind==='work'&&span(e)-left>=2200;
  const key=[token,paused,hidden,sec].join('/');
  if(key===lastSeen)return;
  lastSeen=key;center.hidden=hidden;
  center.dataset.phase=kind;
  setText(hint,paused?t('일시정지'):kind!=='work'&&sec===5?t('5초 후 시작합니다'):kind==='rest'?'✓ '+msg:msg);
  digits.hidden=!paused&&kind==='work';
  setText(digits,(kind==='rest'?t('휴식')+'  ':'')+time(sec));
 }
 function control(){
  if(busy||!bottom.isConnected||reached(e))return;
  if(e.timer){
   if(!e.timer.pause&&e.phase.until<=elapsed(e.timer))return transition();
   pause(e.timer)
  }else if(!startCycle(d,e))return;
  save();draw()
 }
 function transition(skip=false,finishWork=false){
  if(busy||!bottom.isConnected||!e.phase)return;
  const old=structuredClone(e),index=d.index;
  if(advance(d,e,Date.now(),skip,finishWork))persist(old,index,false)
 }
 function drawCycle(){
  const cell=(s,fn,c='')=>btn(s,fn,'cap fit '+c);
  const live=e.timer&&!e.timer.pause;
  const number=e.sets.length+1;
  const done=cell(t('{n}세트 완료').replace('{n}',number),()=>{
   if(!done.isConnected||number!==e.sets.length+1||e.phase?.kind!=='work'||e.timer.pause)return;
   transition(false,true)
  },'go');
  done.disabled=!live||e.phase.kind!=='work';
  const pauseButton=cell('Ⅱ',control);pauseButton.ariaLabel=t('일시정지');
  const start=cell('START',control,'go');
  bottom.replaceChildren(cell((e.sets.length+1)+'/'+e.goal,()=>editItem(e)),
   cell(!loaded(e.id)?'—':showWeight(slot(e)),()=>slot(e)===e?numPad(e,'kg',draw):changeSlot(e.sets.length)),cell(amount(e.id,slot(e)),()=>slot(e)===e?numPad(e,'amount',draw):changeSlot(e.sets.length)),
   live?done:start,live?pauseButton:cell('종목 완료',()=>commitSet(true)));
  if(!live)bottom.children[4].disabled=!e.timer||!e.sets.length;
  bottom.children[1].disabled=!loaded(e.id);
  fit(bottom);sizeTitle();paint()
 }
 let over=false;
 function sizeTitle(){
  const label=top.querySelector('.stack');
  for(const item of label.children){
   item.style.fontSize='';item.style.transform='';
   const scale=label.clientWidth/Math.max(1,item.offsetWidth);
   if(scale<1){
    item.style.fontSize=Math.max(item.tagName==='STRONG'?11:10,parseFloat(getComputedStyle(item).fontSize)*scale)+'px';
    item.style.transform='scaleX('+Math.min(1,label.clientWidth/Math.max(1,item.offsetWidth))+')'
   }
  }
 }
 let busy=false;
 async function commitSet(early=false){
  if(busy||!bottom.isConnected||!e.timer||early&&!e.sets.length)return;
  const old=structuredClone(e),index=d.index;
  if(early)stop(d,d.items.indexOf(e));
  else if(!logSet(d,e))return;
  return persist(old,index,early)
 }
 async function persist(old,index,early){
  busy=true;bottom.inert=rail.inert=top.inert=true;
  if(e.done){drawer.hidden=true;extras.hidden=true;rest.hidden=true;gym.classList.remove('alarm')}
  const saved=await save();
  if(!saved&&draft()===d){drawer.hidden=false;
   for(const k of Object.keys(e))delete e[k];
   Object.assign(e,old);d.index=index
  }
  if(!bottom.isConnected)return;
  if(saved&&!early&&!autoMode&&!e.done){
   const msg=t('{n}세트 완료').replace('{n}',e.sets.length);
   announce(msg);center.hidden=false;hint.textContent='✓ '+msg;digits.hidden=true;
   clearTimeout(completion);completion=setTimeout(()=>center.hidden=true,1800)
  }
  if(saved&&e.done){
   const badge=div('goalCheck',h('b','','✓'));badge.role='status';badge.ariaLabel=t('종목 완료');
   if(autoMode||!early){
    center.hidden=true;
    const msg=t('{n}세트 완료').replace('{n}',e.sets.length);
    say(msg);badge.className='cycleHint glass achieved';badge.replaceChildren(text('✓ '+msg));
    timer.textContent='00:00:00'
   }
   overlay.append(badge);
   completion=setTimeout(()=>{
    if(!badge.isConnected)return;
    const next=d.items[d.index];
    if(next&&!next.done)go('train',{id:next.id},true);
    else back()
   },pref.reduce?350:2000);
   return
  }
  busy=false;bottom.inert=rail.inert=top.inert=false;
  if(!saved&&e.phase&&!e.timer.pause)pause(e.timer);
  
  draw()
 }
 function draw(){
  drawCards();
  if(autoMode)return drawCycle();
  const live=!!e.timer&&!e.timer.pause&&!e.waiting&&!e.break;
  auto.setAttribute('aria-checked',String(pref.restEnabled));
  rest.disabled=!!e.timer?.pause||!e.break&&(!e.waiting||!e.rest);
  rest.textContent=t('휴식')+' '+time(e.rest);
  const cell=(s,fn,c='')=>btn(s,fn,'cap fit '+c);
  const done=cell('종목 완료',()=>commitSet(true),'go');
  done.disabled=!e.timer||!e.sets.length;
  const action=cell(live?t('{n}세트 완료').replace('{n}',e.sets.length+1):'START',()=>{
   if(busy||!action.isConnected)return;
   if(live)return commitSet();
   if(e.timer){
    if(e.timer.pause)pause(e.timer);
    if(e.break?.pause)pause(e.break);else e.break=null;e.waiting=false
   }else if(!begin(d,d.items.indexOf(e)))return;
   save();announce('운동 시작');draw()
  },'go');
  action.disabled=!!e.break&&!e.timer?.pause;
  bottom.replaceChildren(cell(e.goal?(e.sets.length+1)+'/'+e.goal:count(e.sets.length+1,'세트'),()=>editItem(e)),cell(!loaded(e.id)?'—':showWeight(slot(e)),()=>slot(e)===e?numPad(e,'kg',draw):changeSlot(e.sets.length)),
   cell(amount(e.id,slot(e)),()=>slot(e)===e?numPad(e,'amount',draw):changeSlot(e.sets.length)),done,action);
  bottom.children[1].disabled=!loaded(e.id);
  fit(bottom);tick();sizeTitle()
 }
 function tick(){
  if(!e.timer&&timer.dataset.running==='yes')return;
  const left=remaining(e);
  const stamp=precise(left);
  if(timer.textContent!==stamp)timer.textContent=stamp;
  timer.dataset.paused=!!e.timer?.pause;
  timer.classList.toggle('long',Math.abs(left)>=6000000||e.seconds>=6000);
  timer.dataset.running=e.timer?'yes':'no';
  timer.dataset.tone=left<0?'red':(autoMode||e.seconds)&&left<=10000?'orange':'';
  gym.classList.toggle('alarm',left<0&&pref.warning&&!pref.reduce&&!e.timer?.pause);
  if(left<0&&!over){over=true;announce('시간 초과')}
  
  if(e.break){
   const wait=e.rest-Math.floor(elapsed(e.break)/1000);
   rest.textContent=(e.break.pause?'Ⅱ ':t('휴식')+' ')+time(wait);
   if(wait<=0){e.break=null;center.hidden=true;save();announce('휴식 종료');draw()}
  }

 }
 overlay.append(top,rail,bottom,center,drawer,extras);draw();
 function step(){
  if(!timer.isConnected)return;
  if(autoMode){
   if(e.phase&&!busy&&!e.timer.pause){
    if(elapsed(e.timer)>=e.phase.until)transition();else paint()
   }
  }else if(e.timer&&!e.timer.pause||e.break&&!e.break.pause)tick();
  interval=requestAnimationFrame(step)
 }
 interval=requestAnimationFrame(step);
 resize=new ResizeObserver(()=>{fit(bottom);sizeTitle()});resize.observe(bottom);resize.observe(timer);
 return {clip:ex.clip,regions:ex.primary,assist:ex.secondary,paused,lit:true,training:true}
};
screens.finish=s=>{
 const r=db.history.find(x=>x.id===s.id);
 if(!r){queueMicrotask(()=>go('home'));return}
 gym.classList.add('full','finished');
 const bar=div('caps glass',...[count(r.items.length,'종'),count(r.stats.sets,'세트'),count(Math.round(r.duration/60000),'분')].map(s=>div('cap fit',s)),
  btn('기록',()=>go('daily',{date:r.date}),'cap fit go'),btn('홈',()=>go('home'),'cap fit'));
 const top=div('congrats',h('b','','✓'),text('오늘 운동 완료'));
 overlay.append(top,bar);hooks.after?.(top,r);
 resize=new ResizeObserver(()=>fit(bar));resize.observe(bar);fit(bar);
 const today=db.history.filter(h=>h.date===r.date);
 return {...activation(r.items),celebrate:true,order:selectPoses(today)}
};
