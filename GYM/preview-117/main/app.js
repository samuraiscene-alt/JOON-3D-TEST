/* GYM112 */
import {guideSets} from './guideSets.js';
import {mountSheet,openMiddle} from './sheet.js?v=10.1';
import {api,screens,hooks,btn,t,searchMatch,defaultsPanel} from './ui.js?v=10.1';
import {openStore} from './state.js?v=10.1';
import {clearSessionUI,homeLabel,addExercise} from './workout.js?v=10.1';
import {studyAreas,areas,regionArea,exercises,byId,tools,forRegions,forTool,muscleLabels,sources,interpretation} from './catalog.js?v=10.1';
import {canSwap,swapSide,init,display,toggleMotion,toggleDeep} from './body.js?v=10.1';
const names={"Pectoralis_Upper":"대흉근·상부","Pectoralis_Middle":"대흉근·중부","Pectoralis_Lower":"대흉근·하부","Deltoid_Anterior":"삼각근·전면","Deltoid_Lateral":"삼각근·측면","Deltoid_Posterior":"삼각근·후면","Latissimus_Dorsi":"광배근","Trapezius_Upper":"승모근·상부","Trapezius_Middle":"승모근·중부","Trapezius_Lower":"승모근·하부","Rhomboids":"능형근","Biceps_Long":"상완이두근·장두","Biceps_Short":"상완이두근·단두","Triceps_Long":"상완삼두근·장두","Triceps_Lateral":"상완삼두근·외측두","Triceps_Medial":"상완삼두근·내측두","Brachialis":"상완근","Forearm_Flexors":"전완·굴곡근","Forearm_Extensors":"전완·신전근","Brachioradialis":"상완요골근","Serratus_Anterior":"전거근","Rectus_Upper":"복직근·상부","Rectus_Lower":"복직근·하부","External_Oblique":"외복사근","Internal_Oblique":"내복사근","Transversus_Abdominis":"복횡근","Erector_Spinae":"척추기립근","Multifidus":"다열근","Quadratus_Lumborum":"요방형근","Gluteus_Maximus":"대둔근","Gluteus_Medius":"중둔근","Gluteus_Minimus":"소둔근","Rectus_Femoris":"대퇴직근","Vastus_Lateralis":"외측광근","Vastus_Medialis":"내측광근","Vastus_Intermedius":"중간광근","Biceps_Femoris":"대퇴이두근","Semitendinosus":"반건양근","Semimembranosus":"반막양근","Adductors":"내전근군","Hip_Flexors":"고관절굴곡근군","Gastrocnemius":"비복근","Soleus":"가자미근","Tibialis_Anterior":"전경골근"};
const $=id=>document.getElementById(id),gym=$('gym'),content=$('content');
const arrow='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6"/></svg>';
for(const k of Object.keys(studyAreas))names[k]=muscleLabels[k];
const shoulder=areas.shoulder[1].filter(k=>!studyAreas[k]);
const studyNote=()=>document.documentElement.lang==='ko'?'검토용':'Preview';
const groupFor=key=>{
 if(shoulder.includes(key))return shoulder;
 const stem=key.split('_')[0];
 return ['Pectoralis','Trapezius','Biceps','Triceps','Rectus'].includes(stem)&&key!=='Biceps_Femoris'&&key!=='Rectus_Femoris'
  ?areas[regionArea[key]][1].filter(m=>m.startsWith(stem+'_')&&m!=='Biceps_Femoris'&&m!=='Rectus_Femoris'):[key]
};
let page,toastTimer;
window.addEventListener('gym-notice',e=>toast(t(e.detail)));
function toast(text){
 $('toast').textContent=text;$('toast').hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2000)
}
function node(tag,text,cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=t(text);return el
}
function row(host,name,detail,next){
 const btn=node('button','','line');btn.append(node('span',name),node('small',detail));
 btn.insertAdjacentHTML('beforeend',arrow);btn.onclick=()=>go(next);
 if(next.exercise)btn.dataset.id=next.exercise;
 host.append(btn)
}
function search(placeholder){
 const input=node('input','');input.type='search';input.placeholder=t(placeholder);input.setAttribute('aria-label',t(placeholder));
 const out=node('div','');content.append(input,out);
 input.oninput=()=>{
  const normalize=s=>s.toLowerCase().replace(/[\s·-]+/g,'');
  const q=normalize(input.value);let found=false;
  for(const line of out.querySelectorAll('.line')){
   const ex=byId.get(line.dataset.id);
   const extra=ex?ex.englishName+' '+ex.equipment:muscleLabels[line.dataset.muscle]||'';
   line.hidden=ex?!searchMatch(ex,input.value):!normalize(line.textContent+' '+extra).includes(q);
   if(!line.hidden)found=true
  }
  for(const group of out.querySelectorAll('section'))group.hidden=!group.querySelector('.line:not([hidden])');
  empty.hidden=found
 };
 const empty=node('p','검색 결과가 없습니다.');empty.hidden=true;content.append(empty);return out
}
function list(items,host=content){
 for(const item of items)row(host,item.name,tools[item.tool],{type:'detail',exercise:item.id});
 if(!items.length)host.append(node('p','연결된 운동이 없습니다.'))
}
function selectPart(s){
 const options=groupFor(s.key);
 const groupName=document.documentElement.lang!=='ko'?areas[regionArea[s.key]][0]:s.key.startsWith('Deltoid_')?'어깨':names[s.key].split('·')[0];
 const group=s.group&&options.length>1;
 const regions=group?options:[s.key];
 $('title').textContent=group?t(groupName):names[s.key];
 if(options.length>1){
  const bar=node('div','','sub');content.append(bar);
  for(const key of [null,...options]){
   const btn=node('button',key?names[key].split('·').at(-1):'전체');
   btn.dataset.part=key||'all';
   btn.setAttribute('aria-pressed',key?(!group&&s.key===key):group);
   btn.onclick=()=>go({...s,key:key||s.key,group:!key},true);
   bar.append(btn)
  }
 }
 if(studyAreas[s.key])content.append(node('p',studyNote(),'caption'));
 list(forRegions(regions));
 return {focus:true,side:s.side,fromBody:s.body,regions,selected:s.key}
}
const clipNotes={
 'db-press':'서서 두 덤벨을 위로 밀어 올리는 동작입니다.',
 'leg-curl':'앉은 자세에서 두 발이 아래로 내려가며 뒤로 이동합니다.',
 'face-pull':'두 손이 얼굴 양옆으로 벌어집니다. 어깨의 바깥돌림 각도는 확인되지 않았습니다.',
 'knee-raise':'선 자세에서 왼쪽과 오른쪽 무릎을 번갈아 들어 올립니다.',
 'side-plank':'골반을 들어 올린 뒤의 유지 자세만 보여 줍니다.',
 'bird-dog':'한쪽 팔과 반대쪽 다리를 뻗고 돌아온 뒤 좌우를 바꿉니다.',
 pushdown:'이 시연에서는 로프를 사용합니다.',
 bench:'시연에는 랙과 안전바가 생략돼 있습니다.'
};
function guideDetails(ex){
 function section(title){
  const el=node('details','','guide');
  el.append(node('summary',title));content.append(el);return el
 }
 function paragraph(host,title,text){
  host.append(node('h3',title),node('p',text))
 }
 function items(host,title,lines,tag='ul'){
  const list=node(tag,'');
  for(const line of lines)list.append(node('li',line));
  host.append(node('h3',title),list)
 }
 const steps=section('운동 방법과 호흡');
 const kit=ex.id==='leg-curl'&&document.documentElement.lang==='ko'?'시티드 레그 컬 머신':ex.equipment.replaceAll('; ', ' · ');
 paragraph(steps,'준비물',kit);
 paragraph(steps,'시작 자세',ex.startPosition);
 items(steps,'동작 순서',ex.steps,'ol');
 paragraph(steps,'호흡',ex.breathing);
 paragraph(steps,ex.trajectory.mode==='hold'?'자세 유지':'이동 방향과 궤적',ex.trajectory.description.replaceAll('; ', '. '));
 if(document.documentElement.lang==='ko'&&clipNotes[ex.id])paragraph(steps,'3D 시연',clipNotes[ex.id]);
 const posture=section('자세와 주의사항');
 items(posture,'올바른 자세',ex.correctForm);
 items(posture,'흔한 실수',ex.commonMistakes);
 items(posture,'주의사항',ex.precautions);
 posture.append(node('p',interpretation.safety,'note'));
 const info=section('근육 분류와 참고 문헌');
 if(ex.stabilizers.length)paragraph(info,'안정근',ex.stabilizers.map(k=>muscleLabels[k]).join(', '));
 const study=guideSets.clips[ex.clip];
 if(study){
  const namesOf=keys=>keys.map(key=>guideSets.regions[key]).join(', ');
  for(const [k,title] of [['primary','주동근'],['secondary','보조근'],['stabilizer','안정근']]){
   const other=study[k].filter(key=>!studyAreas[key]);if(other.length)paragraph(info,title+' · 검토용 모형',namesOf(other))
  }
  if(study.held.length)paragraph(info,'겹침 보정 중 · 표시 보류',namesOf(study.held));
  info.append(node('p','내부 모형은 해부학 검토 전입니다. 안정근은 강조하지 않습니다.','note'))
 }else if(ex.unmappedMuscles.length)paragraph(info,'모델에 표시되지 않는 근육',ex.unmappedMuscles.map(m=>m.nameKo||m).join(', '));
 if(document.documentElement.lang==='ko'&&[...ex.primary,...ex.secondary,...ex.stabilizers].some(k=>/^Pectoralis_|^Rectus_(Upper|Lower)$/.test(k)))
  info.append(node('p','대흉근의 상·중·하부와 복직근의 상·하부는 각 근육 안의 강조 영역을 뜻합니다.','note'));
 if(ex.expansion){
  const a=ex.expansion;
  paragraph(steps,'난이도',{beginner:'초급',intermediate:'중급',advanced:'고급'}[a.difficulty]);
  const more=a.alternatives.length||a.variantOptions.length?section('대체 운동 · 변형'):null;
  for(const key of a.alternatives)more.append(btn(byId.get(key).name,()=>go({type:'detail',exercise:key,alternative:true}),'chip'));
  for(const variant of a.variantOptions)more.append(node('p',variant.label));
 }
 const status=ex.expansion?'검증 진행 중 · 개발 전용':ex.evidenceStatus==='conditional_or_indirect'?'조건부 또는 간접 근거':'운동 교육 자료와 해부학 자료 종합';
 paragraph(info,'검토 상태',status);
 const limits={'db-press':'그립의 세부 각도는 확인되지 않았습니다.','leg-curl':'시연은 앉은형 기준입니다.','pushdown':'시연은 로프 기준입니다.'};
 info.append(node('p',document.documentElement.lang==='ko'?(limits[ex.id]||ex.uncertainty):ex.uncertainty,'note'),node('p',interpretation.evidence,'note'));
 if(ex.rationaleKo){
  paragraph(info,'분류 근거',ex.rationaleKo);
  paragraph(info,'동작 구분',ex.animationNotes.duplicateAssessment);
  paragraph(info,'변형 및 대체',ex.animationNotes.variantsAndAlternatives)
 }
 if(ex.sourceIds.length)info.append(node('h3','참고 문헌'));
 for(const id of ex.sourceIds){
  const ref=sources[id],a=node('a',ref.title);
  a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';a.lang='en';info.append(a)
 }
}
function detail(id,selection,alternative){
 const ex=byId.get(id);$('title').textContent=ex.name;
 const heading=node('div','','guideHead');
 if(ex.englishName!==ex.name)heading.append(node('span',ex.englishName));
 const paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(ex.clip){
  const control=node('button',paused?'동작 재생':'일시 정지','action');
  control.onclick=()=>{control.textContent=t(toggleMotion()?'일시 정지':'동작 재생')};heading.append(control)
 }
 if(canSwap(ex.clip))heading.append(btn('좌우 전환',swapSide,'action'));
 const mode=ex.trajectory.mode;
 const tag=ex.expansion?'검증 진행 중 · 개발 전용':mode==='hold'?'자세 유지':mode==='alternating'?'좌우 교대':ex.id==='leg-curl'?'앉은 자세':ex.id==='db-press'?'선 자세':'';
 content.append(heading,node('p',[tools[ex.tool],t(tag)].filter(Boolean).join(' · '),'caption'),node('p',ex.guide,'intro'));
 for(const [text,keys,cls] of [['주동근',ex.primary,''],['보조근',ex.secondary,'assist']]){
  if(!keys.length)continue;
  const p=node('p',t(text)+'　'+keys.map(k=>names[k]+(studyAreas[k]?' · '+studyNote():'')).join(', '));
  p.prepend(node('i','','swatch '+cls));content.append(p)
 }
 const draft=guideSets.clips[ex.clip];
 const hasDraft=draft&&(draft.primary.length||draft.secondary.length);
 if(hasDraft)for(const [allKeys,title,cls] of [[draft.primary,'주동근',''],[draft.secondary,'보조근','assist']]){
  const keys=allKeys.filter(k=>!studyAreas[k]);
  if(!keys.length)continue;
  const p=node('p',title+' · 검토용　'+keys.map(k=>guideSets.regions[k]).join(', '));
  p.prepend(node('i','','swatch '+cls));
  const assist=content.querySelector('.swatch.assist')?.parentNode;
  if(!cls&&assist)content.insertBefore(p,assist);else content.append(p)
 }
 const deep=node('button','심부 근육 보기','deepView');
 deep.hidden=true;deep.onclick=toggleDeep;content.append(deep);
 const onDeep=(available,active,status)=>{
  deep.hidden=!available;
  deep.disabled=status==='loading';
  deep.textContent=status==='loading'?'불러오는 중…':status==='error'?'모형 다시 불러오기':active?t('표면으로 돌아가기'):hasDraft?'내부 모형 보기 · 검토용':t('심부 근육 보기');
  deep.setAttribute('aria-pressed',String(active))
 };
 content.append(btn('+ '+t('오늘 운동에 추가'),()=>addExercise(id,alternative),'chip wide'));
 content.append(defaultsPanel(id));
 guideDetails(ex);hooks.guide?.(ex);
 const selected=ex.primary.includes(selection?.key)?selection.key:
  selection?.group?ex.primary.find(key=>groupFor(selection.key).includes(key)):undefined;
 return {regions:ex.primary,assist:ex.secondary,clip:ex.clip,paused,selected,side:selected?selection.side:undefined,onDeep}
}
function render(s){
 document.body.classList.toggle('quiet',pref.reduce);
 if(page?.type==='detail')window.speechSynthesis?.cancel();content.onscroll=null;clearSessionUI();page=s;api.page=s;
 const home=s.type==='home',browse=['muscle','all','start','equipment','area','results'].includes(s.type);
 gym.classList.toggle('panel',!home);gym.classList.toggle('browse',browse||!!screens[s.type]);
 $('sheet').hidden=home;$('actions').hidden=!home;
 for(const b of document.querySelectorAll('nav [data-route]')){
  if(b.dataset.route===(home?'home':api.nav?.[s.type]||'all'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
 }
 $('toast').hidden=true;content.replaceChildren();
 let state={};
 if(home){mountSheet(s,false);homeLabel();display();return}
 if(screens[s.type]){state=screens[s.type](s)||{};mountSheet(s,!!content.querySelector(".pickFilters")&&s.type==="start");content.scrollTop=0;display(state);return}
 switch(s.type){
  case 'equipment':
   $('title').textContent=t('운동 기구');
   for(const [key,name] of Object.entries(tools))row(content,name,forTool(key).length+t('개'),{type:'results',tool:key});
   break;
  case 'area':
   $('title').textContent=t('신체 영역');
   for(const [key,[name,regions]] of Object.entries(areas))row(content,name,forRegions(regions).length+t('개'),{type:'results',area:key});
   break;
  case 'results':{
   const [title,listItems]=s.tool?[tools[s.tool],forTool(s.tool)]:[areas[s.area][0],forRegions(areas[s.area][1])];
   $('title').textContent=title;list(listItems);break
  }
  case 'muscle':{
   $('title').textContent=t('세부 근육');const out=search('근육명 검색');
   for(const [label,keys] of Object.values(areas)){
    const section=node('section','');section.append(node('p',label,'caption'));out.append(section);
    for(const key of keys){
     row(section,names[key]+(studyAreas[key]?" · "+studyNote():""),forRegions([key]).length+t('개'),{type:'part',key,side:1});
     section.lastElementChild.dataset.muscle=key
    }
   }
   break
  }
  case 'part':state=selectPart(s);break;
  case 'detail':state=detail(s.exercise,s.selection,s.alternative);break;
  case 'all':case 'start':
   $('title').textContent=t('운동');list(exercises,search('운동명 또는 기구 검색'));break
 }
 mountSheet(s,false);content.scrollTop=0;display(state);
}
function go(next,replace=false){
 if(page?.type==='train'&&next.type==='start')replace=true;
 if(page?.type==='part'&&next.type==='detail')next={...next,selection:{key:page.key,side:page.side,group:page.group}};
 if(next.type==='home'){
  if(page?.depth)history.go(-page.depth);
  else render({type:'home',depth:0});
  return
 }
 const depth=(page?.depth||0)+(replace?0:1);
 const s={...next,depth,gym02:true};
 const hash='#'+(s.exercise?'exercise/'+s.exercise:s.type+(s.key?'/'+s.key:''));
 history[replace?'replaceState':'pushState'](s,'',hash);render(s)
}
function pickRegion(key,side){
 if(page.type==='train'||page.type==='finish')return;
 if(hooks.pick?.(page,key)||hooks.pickExercise?.(key,side))return;
 const same=page.type==='part'&&groupFor(page.key).includes(key);
 go({type:'part',key,side,body:true,group:!same&&groupFor(key).length>1},page.type==='part')
}
$('exit').onclick=()=>go({type:'home'});
$('prev').onclick=()=>history.back();
document.querySelector('.logo').onclick=e=>{e.preventDefault();go({type:'home'})};
document.querySelectorAll('[data-route]').forEach(btn=>btn.onclick=()=>{
 const type=btn.dataset.route;
 if(type==='home'||page.type!==type)go({type})
});
document.querySelectorAll('nav [aria-disabled]').forEach(el=>el.onclick=()=>toast(el.textContent+' 기능은 준비 중입니다.'));
addEventListener('popstate',e=>render(e.state?.gym02?e.state:{type:'home',depth:0}));
addEventListener('keydown',e=>{if(e.key==='Escape'&&page.depth)history.back()});
const home={type:'home',depth:0,gym02:true};
const previous=history.state,link=location.hash.split('/')[1];
import './records.js?v=10.1';
api.tools=tools;api.nav=Object.fromEntries(['records','week','daily','find','muscles','progress','backup'].map(k=>[k,'records']));
import {seed} from './routines.js?v=10.1';
Object.assign(api.nav,{routineEdit:'routines',routines:'routines',routineStats:'routines',schedule:'routines'});
import {language} from './settings.js?v=11.7.2';
import {pref} from './state.js?v=10.1';
api.nav.settings='settings';
function startupFailed(err){
 $('loading').hidden=true;$('error').hidden=false;
 $('error').querySelector('p').textContent=navigator.language.startsWith('ko')?'저장 데이터 또는 언어 파일을 열지 못했습니다.':'Unable to load saved data or language files.';
 $('retry').onclick=()=>location.reload();throw err
}
await openStore().catch(startupFailed);
const originalNames={...names};
hooks.language=code=>{
 Object.assign(names,code==='ko'?originalNames:muscleLabels);
};
await language(pref.language).catch(startupFailed);seed();
Object.assign(api,{render,go,openMiddle});
init(pickRegion);
if(previous?.gym02)render(previous);
else{
 history.replaceState(home,'',location.pathname+location.search);render(home);
 if(byId.has(link))go({type:'detail',exercise:link})
}
if(false){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
}
