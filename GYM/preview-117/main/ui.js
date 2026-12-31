import {kitTerms} from './catalog.js?v=10.1';
import {planned,time,db,pref,save,notify,weight,kg,hold,plan,goalOf,loaded,assisted,stats,groups} from './state.js?v=10.1';
import {byId,tools,muscleLabels} from './catalog.js?v=10.1';
export const $=id=>document.getElementById(id),gym=$('gym'),content=$('content'),overlay=$('overlay');
export const screens={},hooks={},api={};export const go=(type,data={},replace=false)=>api.go({type,...data},replace);
export function refresh(){const y=content.scrollTop;api.render(api.page);content.scrollTop=y}
export const t=s=>api.dict&&Object.hasOwn(api.dict,s)?api.dict[s]:s;
export const name=id=>byId.get(id)?.name||id;
export const fmt=n=>new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:3}).format(n);
export const inputWeight=e=>e.unit===pref.unit&&e.original!=null?e.original:weight(e.kg);
export const showWeight=e=>fmt(inputWeight(e))+pref.unit;
export const count=(n,label)=>fmt(n)+t(label);
export const amount=(id,e)=>count(e.amount,hold(id)?'초':'회');
export const labelSet=(id,s)=>[s.kg?showWeight(s)+(byId.get(id).tool==='dumbbell'?' × '+s.hands:'' ):'',amount(id,s)].filter(Boolean).join(' · ');
export function h(tag,cls='',...children){
 const el=document.createElement(tag);el.className=cls;
 for(const c of children.flat(2))if(c!=null&&c!==false)el.append(typeof c==='string'?t(c):c);
 return el
}
export const div=(cls,...c)=>h('div',cls,...c),line=(...c)=>div('flex',...c),stack=(...c)=>div('stack',...c),text=s=>h('span','',s),small=s=>h('small','muted',s),heading=s=>h('h3','label',s);
export function btn(label,fn,cls='chip',title){
 const b=h('button',cls,label);b.type='button';b.onclick=fn;
 if(title){b.setAttribute('aria-label',t(title));b.title=t(title)}return b
}
export const primary=(s,fn)=>btn(s,fn,'chip primary'),danger=(s,fn)=>btn(s,fn,'chip danger');
export function title(s){$('title').textContent=t(s)}
export function tab(options,value,fn,multi=false){
 return div('tabs',options.map(([k,s])=>{const on=multi?value.includes(k):k===value;const b=btn(s,()=>fn(k),'chip'+(on?' on':''));b.setAttribute('aria-pressed',on);return b}))
}
export function modeSwitch(mode,change){
 const choices=tab([['auto','자동'],['manual','수동']],mode,v=>{if(v!==mode)change(v)});
 choices.classList.add('modeSwitch');
 return div('pair',text('운동 모드'),choices)
}
export function select(options,value,fn){
 const el=h('select','field');for(const [k,s] of options)el.add(new Option(t(s),k));el.value=String(value);el.onchange=()=>fn(el.value);return el
}
export function field(label,value,fn,type='text',max=9999){
 const el=h('input','field');el.type=type==='decimal'||type==='number'?'text':type;el.value=value??'';el.setAttribute('aria-label',t(label));
 if(type==='decimal'||type==='number'){
  el.inputMode=type==='number'?'numeric':'decimal';el.maxLength=9;
  el.onfocus=()=>el.select();
  el.oninput=()=>{const s=el.value.trim().replace(',','.');const n=Number(s);
   const ok=(type==='decimal'?/^\d*(?:\.\d{0,3})?$/:/^\d*$/).test(s)&&n>=0&&n<=max&&s!=='.';
   el.setCustomValidity(ok?'':t('입력값 확인'));if(ok)fn(n)
  }
 }else{el.maxLength=240;el.oninput=()=>fn(el.value)}
 return el
}
export const labeled=(s,el)=>h('label','pair',text(s),el);
export function modal(title,render){
 const d=h('dialog','popup'),box=div('stack');
 const close=()=>d.close();
 d.append(line(h('strong','grow',title),btn('×',close,'iconBtn','닫기')),box);
 d.onclose=()=>d.remove();document.body.append(d);render(box,close,d);d.showModal();
 return d
}
export function confirmAction(label,fn){
 modal(label,(box,close)=>box.append(line(btn('취소',close),danger('확인',()=>{close();fn()}))))
}
export function timingSummary(e,setTotal){
 const host=div('timingSummary');
 if(!e.goal)return host;
 if(!hold(e.id)){
  const avg=(e.seconds||e.work*e.goal)/e.goal;
  const label='1세트 운동 시간';
  const value=Number.isInteger(avg)?time(avg):'≈ '+fmt(+avg.toFixed(2))+t('초');
  const change=()=>pickDuration(label,Math.max(1,Math.round(avg)),Math.floor(86400/e.goal),seconds=>setTotal(seconds*e.goal),1);
  host.append(labeled(label,btn(value,change,'chip duration perSet',label)))
 }
 host.append(div('pair',text('휴식 포함 총 시간'),h('strong','mint',time(planned(e)/1000))));
 return host
}
export function editor(id,source,done,{mode='plan',remove,previous}={}){
 const e=structuredClone(source),ex=byId.get(id),timed=hold(id);
 modal(ex.name,(box,close,d)=>{
  const draw=()=>{
   const update=v=>{e.kg=kg(v,pref.unit);e.original=v;e.unit=pref.unit};
   const summary=()=>timingSummary(e,v=>{e.seconds=v;draw()});
   const input=(label,k,max)=>labeled(label,field(label,e[k],v=>{e[k]=v;if(k==='goal')box.querySelector('.timingSummary')?.replaceWith(summary())},'number',max));
   box.replaceChildren();
   if(loaded(id)||e.kg>0){
    const label=assisted(id)?'보조 중량':({barbell:'바 포함 총중량',dumbbell:'덤벨 1개 중량',body:'추가 중량'})[ex.tool]||'중량';
    box.append(labeled(t(label)+' ('+pref.unit+')',field(label,inputWeight(e),update,'decimal',9999)));
    if(ex.tool==='dumbbell')box.append(labeled('사용 수량',select([[1,'1'],[2,'2']],e.hands,v=>e.hands=+v)))
   }
   box.append(timed?durationRow('유지 시간',e.amount,9999,v=>{e.amount=v;draw()},1):input('횟수','amount',9999));
   if(mode!=='set'){
    e.mode??=e.timer?'manual':pref.mode;e.work??=pref.work;e.prep??=pref.prep;
    const modes=modeSwitch(e.mode,v=>{e.mode=v;if(v==='auto'&&!e.goal)e.goal=Math.max(pref.target,(e.sets?.length||0)+1);draw()});
    box.append(modes,input(e.mode==='auto'?'목표 세트':'목표 세트 (선택)','goal',999));
    if(!timed||e.mode==='manual')box.append(durationRow('순수 운동 시간',e.seconds,86400,v=>{e.seconds=v;draw()},e.mode==='auto'?1:0));
    if(e.mode==='auto'){

     box.append(durationRow('시작 준비 시간',e.prep,300,v=>{e.prep=v;draw()}))
    }
    box.append(durationRow('세트 간 휴식 시간',e.rest,3600,v=>{e.rest=v;e.customRest=true;draw()}),summary())
   }
   if(previous)box.append(btn('이전 기록 불러오기',()=>{Object.assign(e,{original:undefined,unit:undefined},previous,{id,goal:e.goal,seconds:e.seconds,rest:e.rest,mode:e.mode,prep:e.prep,work:e.work});draw()}));
   box.append(primary('저장',()=>{if(!d.querySelectorAll('input:invalid').length&&e.amount>0&&(mode==='set'||e.mode!=='auto'||e.goal>0)){close();done(e)}else notify('입력값 확인')}));
   if(remove)box.append(danger('삭제',()=>confirmAction('삭제할까요?',()=>{close();remove()})))
  };draw()
 })
}
export function move(list,a,b){if(a!==b&&b>=0&&b<list.length)list.splice(b,0,list.splice(a,1)[0])}
export function sortable(host,items,build,changed,actions){
 items.forEach((e,i)=>{
  const row=div('sortRow'),face=div('sortFace'),handle=btn('☰',null,'handle','순서 변경');
  const shift=j=>{move(items,i,j);changed()};
  handle.onkeydown=ev=>{if(['ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();shift(i+(ev.key==='ArrowDown'?1:-1))}};
  const panel=div('swipe',actions(e,i));face.append(handle,...build(e,i));row.append(panel,face);host.append(row);
  let origin;
  face.onpointerdown=ev=>{origin={x:ev.clientX,y:ev.clientY,drag:ev.target===handle,open:row.classList.contains('opened')};if(origin.drag)handle.setPointerCapture(ev.pointerId)};
  face.onpointermove=ev=>{
   if(!origin)return;
   const dx=ev.clientX-origin.x,dy=ev.clientY-origin.y;
   if(origin.drag){
    row.classList.add('lift');face.style.transform='translateY('+dy+'px)';
    const rect=host.parentElement.getBoundingClientRect();
    if(ev.clientY<rect.top+35)content.scrollBy(0,-10);
    if(ev.clientY>rect.bottom-35)content.scrollBy(0,10)
   }else if(Math.abs(dx)>22&&Math.abs(dx)>Math.abs(dy)*1.4){row.classList.toggle('opened',dx<0);origin.swipe=true}
  };
  face.onpointerup=ev=>{
   const o=origin;origin=null;if(!o)return;
   row.classList.remove('lift');face.style.transform='';
   if(o.drag){const rows=[...host.children];let j=rows.findIndex(el=>ev.clientY<el.getBoundingClientRect().bottom);
    if(j<0)j=rows.length-1;if(j!==i)shift(j)}
   if(o.swipe){face.inert=true;setTimeout(()=>face.inert=false,240)}
  };
  face.onpointercancel=()=>{origin=null;row.classList.remove('lift');face.style.transform=''}
 })
}
export function searchMatch(ex,query){
 const norm=s=>s.toLowerCase().replace(/[\s·-]+/g,'');
 return norm([ex.name,ex.englishName,kitTerms(ex),tools[ex.tool],ex.equipment,...[...ex.primary,...ex.secondary].map(k=>muscleLabels[k])].join(' ')).includes(norm(query))
}
export function fit(el){
 for(const b of el.querySelectorAll('.fit')){
  b.style.fontSize='';let size=parseFloat(getComputedStyle(b).fontSize);
  while(size>8&&b.scrollWidth>b.clientWidth+1){size-=.5;b.style.fontSize=size+'px'}
 }
}
export function announce(key,value){hooks.announce?.(key,value)}
export const changed=()=>{save();refresh()};

export function durationRow(label,value,max,done,min=0){
 const m=Math.floor(value/60),s=value%60;
 return labeled(label,btn(count(m,'분')+(s||!m?' '+count(s,'초'):''),()=>pickDuration(label,value,max,done,min),'chip duration'))
}
export function pickDuration(label,value,max,done,min=0){
 const init=[];
 modal(label,(box,close,d)=>{
  d.classList.add('pickerSheet');
  const wheel=(unit,limit,v)=>{
   const el=div('wheel');el.tabIndex=0;el.role='spinbutton';el.setAttribute('aria-label',t(unit));
   el.setAttribute('aria-valuemin',0);el.setAttribute('aria-valuemax',limit);
   const pos=()=>Math.min(limit,Math.max(0,Math.round(el.scrollTop/44)));
   const move=n=>el.scrollTop=Math.min(limit,Math.max(0,n))*44;
   for(let i=0;i<=limit;i++){
    const item=div('digit',String(i).padStart(2,'0'));item.onclick=()=>move(i);el.append(item)
   }
   let last;
   el.onscroll=()=>{
    const n=pos();if(last===n)return;
    el.children[last]?.classList.remove('at');last=n;el.children[n].classList.add('at');el.setAttribute('aria-valuenow',n);
    sync()
   };
   el.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(pos()+(e.key==='ArrowUp'?-1:1))}};
   init.push(()=>{move(v);el.onscroll()});
   return {row:line(el,text(t(unit).trim())),pos}
  };
  const mins=wheel('분',Math.floor(max/60),Math.floor(value/60)),secs=wheel('초',59,value%60);
  const total=()=>mins.pos()*60+secs.pos();
  const ok=primary('확인',()=>{sync();if(!ok.disabled){const v=total();close();done(v)}});
  function sync(){ok.disabled=total()<min||total()>max}
  box.append(div('wheels',mins.row,secs.row),line(btn('취소',close),ok))
 });
 init.forEach(f=>f())
}

export function defaultsPanel(id){
 const base=db.exerciseDefaults?.[id], e=plan(id), ex=byId.get(id);
 const timed=hold(id),load=loaded(id),assist=assisted(id);
 const box=stack(),root=h('details','guide exerciseDefaults',h('summary','','운동 기본 설정'),box);
 e.mode??=pref.mode;e.prep??=pref.prep;e.goal||=pref.target;
 if(!load){e.kg=0;delete e.original;delete e.unit}
 let per=timed?e.amount:Math.max(1,Math.round((e.seconds||pref.work*e.goal)/e.goal));
 let step=base?.step||0;
 const total=h('strong','mint'),update=()=>{
  e.seconds=per*e.goal;
  total.textContent=time((per*e.goal)+Math.max(0,e.goal-1)*e.rest)
 };
 const draw=()=>{
  box.replaceChildren();
  const numeric=(label,value,fn,decimal=false,max=9999)=>{
   const input=field(label,value,fn,decimal?'decimal':'number',max);
   input.required=true;box.append(labeled(label,input))
  };
  numeric('목표 세트',e.goal,v=>{e.goal=v;update()},false,999);
  if(load){
   const label=assist?'보조 중량':({barbell:'바 포함 총중량',dumbbell:'덤벨 1개 중량'})[ex.tool]||'중량';
   numeric(t(label)+' ('+pref.unit+')',inputWeight(e),v=>Object.assign(e,{kg:kg(v,pref.unit),original:v,unit:pref.unit}),true);
   if(ex.tool==='dumbbell')box.append(labeled('사용 수량',select([[1,'1'],[2,'2']],e.hands,v=>e.hands=+v)))
  }
  if(!timed)numeric('횟수',e.amount,v=>e.amount=v);
  box.append(durationRow(timed?'유지 시간':'1세트 운동 시간',per,9999,v=>{per=v;if(timed)e.amount=v;draw()},1),
   durationRow('세트 간 휴식 시간',e.rest,3600,v=>{e.rest=v;draw()}),
   modeSwitch(e.mode,v=>{e.mode=v;draw()}));
  if(e.mode==='auto')box.append(durationRow('시작 준비 시간',e.prep,300,v=>{e.prep=v;draw()}));
  const toggle=btn(step?'ON':'OFF',()=>{step=step?0:load?kg(2.5,pref.unit):timed?5:1;draw()},'chip'+(step?' on':''));
  toggle.setAttribute('aria-pressed',String(!!step));
  box.append(div('pair',text('점진적 과부하'),toggle));
  if(step)numeric(t(assist?'감소 단위':'증가 단위')+' ('+(load?pref.unit:t(timed?'초':'회'))+')',load?weight(step):step,v=>step=load?kg(v,pref.unit):v,load);
  update();
  const submit=primary('기본값 저장',async()=>{
   if(box.querySelector(':invalid')||!e.goal||!e.amount||e.seconds>86400||(!step&&toggle.getAttribute('aria-pressed')==='true'))return notify('입력값 확인');
   const store=db.exerciseDefaults??={},old=store[id];
   store[id]={...goalOf(e),work:per,step};submit.disabled=true;
   if(await save()){root.open=false;notify('저장')}else if(old)store[id]=old;else delete store[id];
   submit.disabled=false
  });
  box.append(div('pair',text('휴식 포함 총 시간'),total),submit)
 };
 draw();return root
}
