import {matchesTool} from './catalog.js?v=10.1';
import {db,pref,save,stats,activation,day,groups,hold,weight,notify} from './state.js?v=10.1';
import {byId,muscleLabels,areas} from './catalog.js?v=10.1';
import {api,hooks,screens,$,gym,content,go,refresh,h,div,line,stack,small,text,heading,btn,primary,danger,title,tab,select,field,labeled,confirmAction,searchMatch,changed,t,fmt,name,count,showWeight,labelSet,amount} from './ui.js?v=10.1';
import {editSet,setsPanel} from './workout.js?v=10.1';
import {face} from './body.js?v=10.1';
import {archiveUI} from './archive.js?v=10.1';
export const dateOf=str=>new Date(str+'T12:00:00');
export function shift(str,n){const d=dateOf(str);d.setDate(d.getDate()+n);return day(d)}
export function monthShift(str,n){
 const d=dateOf(str),k=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);
 d.setDate(Math.min(k,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return day(d)
}
export const localDate=(s,options={year:'numeric',month:'short',day:'numeric'})=>dateOf(s).toLocaleDateString(document.documentElement.lang,options);
const sorted=()=>[...db.history].sort((a,b)=>b.start-a.start);
const on=d=>sorted().filter(r=>r.date===d);
const ids=items=>[...new Set(items.flatMap(e=>[...e.primary,...e.secondary]))];
export function totals(history){
 const items=history.flatMap(r=>r.items);
 return {...stats(items),days:new Set(history.map(h=>h.date)).size,items,duration:history.reduce((n,r)=>n+r.duration,0)}
}
export const days=(start)=>Array.from({length:7},(_,i)=>shift(start,i));
export function weekStart(date){return shift(date,-((dateOf(date).getDay()-pref.week+7)%7))}
export function aggregate(history,metric){
 const values={};
 for(const date of new Set(history.map(h=>h.date))){
  const items=history.filter(r=>r.date===date).flatMap(h=>h.items);
  for(const k of ids(items))values[k]=(values[k]||0)+(metric==='days'?1:items.reduce((n,i)=>n+(ids([i]).includes(k)?i.sets.length:0),0))
 }
 return values
}
function totalsBar(history){
 const x=totals(history);
 return div('stats',...[count(x.sets,'세트'),count(Math.round(x.duration/60000),'분'),fmt(weight(x.kg))+pref.unit,x.seconds?count(x.seconds,'초'):count(x.reps,'회')].map(s=>text(s)))
}
const period=(label,fn)=>div('period',btn('‹',()=>fn(-1),'iconBtn','이전'),text(label),btn('›',()=>fn(1),'iconBtn','다음'));
const weekdays=d=>localDate(d,{weekday:'short'});
const ranges=[['w','1주'],['1','1개월'],['3','3개월'],['12','1년']];
const since=(span,d=day())=>span==='w'?shift(d,-6):shift(monthShift(d,-Number(span)),1);
function navigation(s){
 title('운동 기록');
 const date=s.date||day();
 content.append(line(tab([['records','월간'],['week','주간'],['daily','일간'],['muscles','근육']],s.type,type=>go(type,{date},true)),btn(h('i','magnify'),()=>go('find'),'iconBtn','검색')));
 return date
}
function shortcuts(){
 content.append(line(btn('오늘',()=>go('daily',{date:day()})),btn('발전 기록',()=>go('progress')),btn('데이터',()=>go('backup'))))
}
screens.records=s=>{
 const date=navigation(s),first=date.slice(0,8)+'01',next=monthShift(first,1);
 const worked=new Set(db.history.filter(r=>r.date>=first&&r.date<next).map(r=>r.date));
 const total=dateOf(shift(next,-1)).getDate(),offset=(dateOf(first).getDay()-pref.month+7)%7;
 const grid=div('calendar',days(shift(first,-offset)).map(d=>small(weekdays(d))));
 for(let i=0;i<offset;i++)grid.append(text(''));
 for(let i=0;i<total;i++){
  const d=shift(first,i);const b=btn(String(i+1),()=>go('daily',{date:d}),'date'+(worked.has(d)?' trained':'')+(date===d?' selected':'')+(day()===d?' today':''),d);
  grid.append(b)
 }
 content.append(period(localDate(date,{year:'numeric',month:'long'}),i=>go('records',{date:monthShift(date,i)},true)),grid,
  div('stats',text(t('운동일')+' '+worked.size+' / '+total),text(t('운동률')+' '+fmt(Math.round(worked.size/total*100))+'%')));
 shortcuts()
};
screens.week=s=>{
 const date=navigation(s),start=weekStart(date),dates=days(start);
 content.append(period(localDate(start,{month:'short',day:'numeric'})+' – '+localDate(dates[6],{month:'short',day:'numeric'}),n=>go('week',{date:shift(date,n*7)},true)));
 const grid=div('weekly',small(''),dates.map(d=>small(weekdays(d))),small('합계'));
 groups.forEach((g,i)=>{
  let n=0;
  grid.append(stack(div('portrait crop'+i),small(g)));
  for(const d of dates){
   const hit=on(d).some(r=>r.items.some(e=>e.zones.includes(i)));if(hit)n++;
   grid.append(btn(hit?'✓':'·',()=>go('daily',{date:d}),'dayHit'+(hit?' mint':''),d))
  }
  grid.append(text(String(n)))
 });content.append(grid);shortcuts()
};
function removeItem(r,e){
 r.items=r.items.filter(x=>x!==e);if(!r.items.length)db.history=db.history.filter(x=>x!==r);r.stats=stats(r.items);changed()
}
hooks.pick=(s,k)=>{
 if(s.type==='daily'){go('daily',{date:s.date||day(),key:s.key===k?null:k},true);return true}
 if(s.type==='muscles'){go('find',{key:k,from:since(s.span||'1',s.date||day()),to:s.date||day()});return true}
 return false
};
function livePanel(){
 gym.classList.add('daily');content.onscroll=()=>{const ratio=Math.min(1,content.scrollTop/110);gym.style.setProperty('--daily',(38-19*ratio)+'%')};
}
screens.daily=s=>{
 const d=navigation(s),records=on(d),all=totals(records);
 livePanel();
 content.append(period(localDate(d),i=>go('daily',{date:shift(d,i)},true)),line(btn('정면',()=>face(0)),btn('후면',()=>face(Math.PI)),btn('발전 기록',()=>go('progress'))),totalsBar(records));
 if(!records.length)content.append(h('p','','기록이 없습니다.'));
 if(s.key)content.append(btn(muscleLabels[s.key]+' ×',()=>go('daily',{date:d},true)));
 for(const r of records){
  const stamp=x=>new Date(x).toLocaleTimeString(document.documentElement.lang,{hour:'2-digit',minute:'2-digit'});
  const items=r.items.filter(x=>!s.key||ids([x]).includes(s.key));
  if(!items.length)continue;
  const block=stack(line(h('strong','grow',count(r.round,'회차')+' · '+stamp(r.start)+' – '+stamp(r.end)),danger('삭제',()=>confirmAction('이 회차를 삭제할까요?',()=>{db.history=db.history.filter(x=>x!==r);changed()}))));
  if(r.routine)block.append(small(r.routine.name));
  for(const e of items){
   const el=stack(line(btn(name(e.id)+' ›',()=>go('progress',{id:e.id}),'pick grow'),btn('×',()=>confirmAction('운동과 세트를 삭제할까요?',()=>removeItem(r,e)),'iconBtn','삭제')));
   e.sets.forEach((x,i)=>el.append(btn(count(i+1,'세트')+'　'+labelSet(e.id,x)+'　›',()=>editSet(e,x,()=>{if(!e.sets.length)return removeItem(r,e);r.stats=stats(r.items);changed()}),'setLine')));
   block.append(el)
  }
  hooks.fromRecord?.(block,r);content.append(div('surface',block))
 }
 return {...activation(all.items),...(s.key?{regions:[s.key],assist:[]}:{}),record:true}
};
export function chart(labels,values){
 const top=Math.max(1,...values);
 const graph=div('bars');
 labels.forEach((label,i)=>{const b=div('bar');b.style.height=Math.max(1,values[i]*92/top)+'%';graph.append(div('column',small(fmt(values[i])),b,small(label)))});
 return graph
}
screens.progress=s=>{
 title('발전 기록');
 const id=s.id||sorted()[0]?.items[0].id||'db-press',span=s.span||'12',to=s.to||day(),from=s.from||since(span,to);
 const rows=sorted().filter(h=>h.date>=from&&h.date<=to&&h.items.some(x=>x.id===id)).map(h=>({h,x:h.items.find(x=>x.id===id)}));
 const change=obj=>go('progress',{...s,id,...obj},true);
 content.append(stack(select([...byId].map(([k,v])=>[k,v.name]),id,id=>change({id})),tab(ranges,span,span=>change({span,from:null})),line(field('시작일',from,v=>v&&change({from:v}),'date'),field('종료일',to,v=>v&&change({to:v}),'date'))));
 if(!rows.length){content.append(h('p','','기록이 없습니다.'));return}
 const sets=rows.flatMap(r=>r.x.sets),max=key=>Math.max(...sets.map(x=>x[key]));
 const values=rows.map(({x})=>{const a=stats([x]);return hold(id)?a.seconds:a.kg?weight(a.kg):a.reps});
 const unit=hold(id)?'초':max('kg')?pref.unit:'회';
 content.append(heading('개인 최고'),div('stats',max('kg')?text(fmt(weight(max('kg')))+pref.unit):null,text(count(max('amount'),hold(id)?'초':'회'))),heading(t('운동량')+' · '+t(unit)),
  chart(rows.map(r=>r.h.date.slice(5)),values));
 if(values.length>1)content.append(small(t('직전 대비')+' '+fmt(+(values[0]-values[1]).toFixed(2))+t(unit)));
 rows.forEach(({h:r,x})=>content.append(div('surface',btn(localDate(r.date)+' · '+count(r.round,'회차'),()=>go('daily',{date:r.date}),'pick'),x.sets.map((s,i)=>div('recordRow',count(i+1,'세트'),small(labelSet(id,s)))))))
};
screens.muscles=s=>{
 const to=navigation(s),span=s.span||'1',metric=s.metric||'days',from=since(span,to);
 const change=obj=>go('muscles',{...s,...obj},true);
 const scores=aggregate(sorted().filter(r=>r.date>=from&&r.date<=to),metric);
 const top=Math.max(1,...Object.values(scores)),levels={};
 content.append(stack(tab(ranges,span,span=>change({span})),tab([['days','운동일'],['sets','완료 세트']],metric,metric=>change({metric})),small(localDate(from)+' – '+localDate(to)),small('운동 기록 기준 · 실제 근활성도 측정값이 아닙니다.')));
 for(const [k,v] of Object.entries(scores).sort((a,b)=>b[1]-a[1])){
  levels[k]=.28+.72*v/top;
  const fill=div('fill');fill.style.width=v/top*100+'%';
  content.append(btn([stack(text(muscleLabels[k]),div('track',fill)),text(String(v))],()=>go('find',{from,to,key:k}),'statLine'))
 }
 if(!Object.keys(scores).length)content.append(h('p','','기록이 없습니다.'));
 return {regions:Object.keys(scores),lit:true,levels,record:true}
};
screens.find=s=>{
 title('기록 검색');
 let from=s.from||'',to=s.to||'',query='',key=s.key||'',area='',tool='';
 const result=stack();
 function list(){
  result.replaceChildren();
  for(const r of sorted()){
   if(from&&r.date<from||to&&r.date>to)continue;
   for(const x of r.items){
    const ex=byId.get(x.id);
    if(tool&&!matchesTool(ex,tool)||area&&!ids([x]).some(k=>areas[area][1].includes(k))||key&&!ids([x]).includes(key)||!searchMatch(ex,query))continue;
    result.append(btn(stack(text(ex.name),small(localDate(r.date)+' · '+count(r.round,'회차')+' · '+count(x.sets.length,'세트'))),()=>go('daily',{date:r.date}),'pick'))
   }
  }
  if(!result.childElementCount)result.append(small('검색 결과가 없습니다.'))
 }
 const input=field('기록 검색','',v=>{query=v;list()},'search');input.placeholder=t('운동명 · 기구 · 근육');
 content.append(stack(input,div('pickFilters',select([['','운동 기구'],...Object.entries((api.tools))],tool,v=>{tool=v;list()}),select([['','신체 영역'],...Object.entries(areas).map(([k,[s]])=>[k,s])],area,v=>{area=v;list()}),select([['','세부 근육'],...Object.entries(muscleLabels)],key,v=>{key=v;list()})),line(field('시작일',from,v=>{from=v;list()},'date'),field('종료일',to,v=>{to=v;list()},'date')),result));list()
};
screens.backup=()=>{title('데이터');const host=stack();archiveUI(host);content.append(host)};
