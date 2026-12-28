import {db,pref,save,notify,weight,kg,hold,stats,groups} from './state.js?v=09.1';
import {byId,tools,muscleLabels} from './catalog.js?v=09.1';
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
export function editor(id,source,done,{mode='plan',remove,previous}={}){
 const e=structuredClone(source),ex=byId.get(id),timed=hold(id);
 modal(ex.name,(box,close,d)=>{
  const draw=()=>{
   const update=v=>{e.kg=kg(v,pref.unit);e.original=v;e.unit=pref.unit};
   const input=(label,k,max)=>labeled(label,field(label,e[k],v=>e[k]=v,'number',max));
   box.replaceChildren();
   if(!timed){
    const label=({barbell:'바 포함 총중량',dumbbell:'덤벨 1개 중량',body:'추가 중량'})[ex.tool]||'중량';
    box.append(labeled(t(label)+' ('+pref.unit+')',field(label,inputWeight(e),update,'decimal',9999)));
    if(ex.tool==='dumbbell')box.append(labeled('사용 수량',select([[1,'1'],[2,'2']],e.hands,v=>e.hands=+v)))
   }
   box.append(input(timed?'유지 시간 (초)':'횟수','amount',9999));
   if(mode!=='set')box.append(input('목표 세트 (선택)','goal',999),input('운동 시간 (초)','seconds',86400),input('휴식 (초)','rest',3600));
   if(previous)box.append(btn('이전 기록 불러오기',()=>{Object.assign(e,{original:undefined,unit:undefined},previous,{id,goal:e.goal,seconds:e.seconds,rest:e.rest});draw()}));
   box.append(primary('저장',()=>{if(!d.querySelectorAll('input:invalid').length&&e.amount>0){close();done(e)}else notify('입력값 확인')}));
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
 return norm([ex.name,ex.englishName,tools[ex.tool],ex.equipment,...[...ex.primary,...ex.secondary].map(k=>muscleLabels[k])].join(' ')).includes(norm(query))
}
export function fit(el){
 for(const b of el.querySelectorAll('.fit')){
  b.style.fontSize='';let size=parseFloat(getComputedStyle(b).fontSize);
  while(size>8&&b.scrollWidth>b.clientWidth+1){size-=.5;b.style.fontSize=size+'px'}
 }
}
export function announce(key,value){hooks.announce?.(key,value)}
export const changed=()=>{save();refresh()};
