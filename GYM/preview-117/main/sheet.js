// The drawer shares the canvas grid area, but never participates in camera sizing.
const gym=document.querySelector('#gym'),sheet=document.querySelector('#sheet');
const bar=sheet.querySelector('.sheetBar'),title=bar.querySelector('h1'),content=sheet.querySelector('#content');
const wide=matchMedia('(orientation: landscape) and (max-height: 540px)');
const rootPages=['area','equipment','all','muscle','choose'];
let page,enabled=false,level=0,drag=null,ignoreClick=0;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function stops(){
 const safe=getComputedStyle(gym);
 const total=gym.clientHeight-parseFloat(safe.paddingTop)-parseFloat(safe.paddingBottom);
 const peek=bar.offsetHeight+1;
 const max=Math.max(peek,gym.querySelector('nav').getBoundingClientRect().top-gym.querySelector('#stage').getBoundingClientRect().top-6);
 return [peek,clamp(Math.round(total*.45),peek,max),max]
}
function setHeight(px){sheet.style.height=Math.round(px)+'px'}
function snap(index,save=true){
 if(!enabled)return;
 drag=null;sheet.classList.remove('dragging');
 level=clamp(index,0,2);
 sheet.dataset.level=level;
 if(!level&&content.contains(document.activeElement)){document.activeElement.blur()}
 content.inert=!level;
 title.setAttribute('aria-expanded',String(level!==0));
 setHeight(stops()[level]);
 if(save&&page&&history.state?.gym02&&history.state.depth===page.depth){
  page.detent=level;
  history.replaceState({...history.state,detent:level},'')
 }
}
export function openMiddle(){snap(1)}
function setDrawer(next,picker=false){
 const before=page,prior=enabled;
 page=next;
 enabled=!wide.matches&&(picker||rootPages.includes(page.type)||['results','part'].includes(page.type));
 drag=null;ignoreClick=0;
 gym.classList.toggle('drawer',enabled);
 sheet.classList.remove('dragging');
 if(!enabled){
  sheet.style.removeProperty('height');delete sheet.dataset.level;
  content.inert=false;title.tabIndex=-1;
  for(const a of ['role','aria-expanded','aria-controls'])title.removeAttribute(a);
  return
 }
 title.tabIndex=0;title.setAttribute('role','button');title.setAttribute('aria-controls','content');
 const middle=page.type==='results'||page.type==='part';
 let start=picker||page.type==='choose'?2:middle?1:0;
 if(prior&&page.type==='results')start=Math.max(1,level);
 if(prior&&page.type==='part'&&before?.type==='part'&&!page.body)start=Math.max(1,level);
 if(prior&&page===before)start=level;
 snap(page.detent??start,false);
}
function toggle(){snap(level===2?0:level+1)}
bar.addEventListener('click',e=>{
 if(!enabled||e.target.closest('button'))return;
 if(e.detail&&performance.now()<ignoreClick)return;
 toggle()
});
title.addEventListener('keydown',e=>{
 if(!enabled)return;
 if(['Enter',' '].includes(e.key))toggle();
 else if(e.key==='ArrowUp')snap(level+1);
 else if(e.key==='ArrowDown')snap(level-1);
 else return;
 e.preventDefault()
});
bar.addEventListener('pointerdown',e=>{
 if(!enabled||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
 ignoreClick=0;
 drag={id:e.pointerId,y:e.clientY,start:sheet.getBoundingClientRect().height,
  stops:stops(),last:e.clientY,at:e.timeStamp,speed:0,moved:false};
 bar.setPointerCapture(e.pointerId)
});
bar.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,dy=d.y-e.clientY;
 if(!d.moved&&Math.abs(dy)<5)return;
 if(!d.moved){
  d.moved=true;sheet.classList.add('dragging');
  if(content.contains(document.activeElement))document.activeElement.blur()
 }
 const dt=e.timeStamp-d.at;
 if(dt>0)d.speed=(d.last-e.clientY)/dt;
 d.last=e.clientY;d.at=e.timeStamp;
 setHeight(clamp(d.start+dy,d.stops[0],d.stops[2]))
});
function end(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;
 if(!d.moved)return;
 ignoreClick=performance.now()+400;
 if(e.type!=='pointerup'){snap(level,false);return}
 const dy=d.y-e.clientY,v=e.timeStamp-d.at>95?0:clamp(d.speed,-1.5,1.5);
 const projected=d.start+dy+v*85;
 const nearest=d.stops.reduce((a,h,i)=>Math.abs(h-projected)<Math.abs(d.stops[a]-projected)?i:a,0);
 const advance=nearest===level&&(Math.abs(dy)>46||Math.abs(v)>.45&&Math.abs(dy)>12);
 snap(advance?level+Math.sign(dy):nearest)
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])bar.addEventListener(name,end);
content.addEventListener('focusin',e=>{
 if(enabled&&level===1&&e.target.matches('input[type=search]'))snap(2)
});
let pickerMode=false;
export function mountSheet(next,picker){pickerMode=picker;setDrawer(next,picker)}
wide.addEventListener('change',()=>{if(page)setDrawer(page,pickerMode)});
new ResizeObserver(()=>{if(enabled&&!drag)setHeight(stops()[level])}).observe(gym);
