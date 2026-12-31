import {hold,syncDefaults,db,pref,save,notify,defaults,day} from './state.js?v=10.1';
import {timingSummary,modeSwitch,durationRow,modal,api,hooks,screens,$,content,go,refresh,h,div,line,stack,small,text,heading,btn,primary,title,select,field,labeled,t,announce} from './ui.js?v=10.1';
import {studyLanguage,byId,tools,areas,exercises,muscleLabels,interpretation,sources} from './catalog.js?v=10.1';
import {model} from './body.js?v=10.1';
import {archiveUI} from './archive.js?v=10.1';
export const languages={ko:'한국어',en:'English',ja:'日本語','zh-CN':'简体中文','zh-TW':'繁體中文',es:'Español',fr:'Français',de:'Deutsch'};
export function detect(value){
 const code=value.toLowerCase();
 if(code.startsWith('zh'))return /tw|hk|hant|mo/.test(code)?'zh-TW':'zh-CN';
 return Object.keys(languages).find(k=>k===code.split('-')[0])||'en'
}
const originalTools={...tools},originalAreas=Object.fromEntries(Object.entries(areas).map(([id,[label]])=>[id,label]));
const load=async code=>{const r=await fetch('./lang/'+code+'.json?v=10.1');if(!r.ok)throw Error('language');return r.json()};
function fill(base,local){
 if(Array.isArray(base))return Array.isArray(local)&&local.length&&local.every(s=>typeof s==='string'&&s.trim())?local:base;
 if(base&&typeof base==='object')return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,fill(v,local?.[k])]));
 return typeof local==='string'&&local.trim()?local:base
}
let epoch=0;
export async function language(requested){
 const gen=++epoch;
 let code=requested==='auto'?detect(navigator.language):requested;
 const english=await load('en');let loc;
 try{loc=code==='en'?english:await load(code)}catch{loc=english;code='en'}
 if(gen!==epoch)return;
 const data=fill(english,loc);
 api.dict=data.dict;
 const extra={
 ko:'운동 모드|수동|목표 세트|세트 운동 시간|시작 준비 시간|준비|5초 후 시작합니다|마지막 세트입니다|휴식 시간입니다|건너뛰기|일시정지|자동 기록 확인 · 실제 횟수와 중량을 확인하세요|{n}세트 시작합니다|{n}세트 완료',
 en:'Workout mode|Manual|Target sets|Time per set|Countdown|Get ready|Starting in 5 seconds|Last set|Rest now|Skip|Pause|Check timed sets, reps and weights|Starting set {n}|{n} sets complete',
 ja:'運動モード|手動|目標セット数|セット時間|準備時間|準備|5秒後に開始|最終セット|休憩です|スキップ|一時停止|自動記録の回数と重量を確認|第{n}セット開始|{n}セット完了',
 'zh-CN':'训练模式|手动|目标组数|每组时间|准备时间|准备|5秒后开始|最后一组|休息时间|跳过|暂停|请确认自动记录的次数和重量|第{n}组开始|完成{n}组',
 'zh-TW':'訓練模式|手動|目標組數|每組時間|準備時間|準備|5秒後開始|最後一組|休息時間|跳過|暫停|請確認自動記錄的次數和重量|第{n}組開始|完成{n}組',
 es:'Modo|Manual|Series objetivo|Tiempo por serie|Preparación|Prepárate|Empieza en 5 segundos|Última serie|Descanso|Saltar|Pausa|Revisa las repeticiones y los pesos registrados|Empieza la serie {n}|{n} series completas',
 fr:'Mode|Manuel|Séries prévues|Durée par série|Préparation|Préparez-vous|Début dans 5 secondes|Dernière série|Repos|Passer|Pause|Vérifiez les répétitions et les charges|Début de la série {n}|{n} séries terminées',
 de:'Modus|Manuell|Satzziel|Satzdauer|Vorbereitung|Bereit|Start in 5 Sekunden|Letzter Satz|Pause|Weiter|Pause|Wiederholungen und Gewichte prüfen|Satz {n} beginnt|{n} Sätze beendet'
 };
 const terms=extra[code].split('|');extra.ko.split('|').forEach((key,i)=>api.dict[key]=terms[i]);
 document.documentElement.lang=code;
 const clocks={ko:'종목 전체 운동 시간|1세트 운동 시간|세트 간 휴식 시간',en:'Exercise total|Time per set|Rest between sets',ja:'種目の合計時間|1セットの時間|セット間休憩','zh-CN':'项目总时间|每组时间|组间休息','zh-TW':'項目總時間|每組時間|組間休息',es:'Tiempo total|Tiempo por serie|Descanso entre series',fr:'Durée totale|Durée par série|Repos entre séries',de:'Gesamtzeit|Satzdauer|Satzpause'};
 const budget={ko:['순수 운동 시간','휴식 포함 총 시간'],en:['Active time','Total with rests'],ja:['運動時間（休憩除く）','休憩込みの合計'],es:['Tiempo activo','Total con descansos'],fr:['Temps actif','Total avec pauses'],de:['Trainingszeit','Gesamt mit Pausen'],'zh-CN':['净训练时间','含休息总时间'],'zh-TW':['淨訓練時間','含休息總時間']};
 const labels={ko:'운동 기본 설정|점진적 과부하|증가 단위|보조 중량|감소 단위|기본값 저장',en:'Exercise defaults|Progression|Increment|Assistance|Decrement|Save defaults',ja:'種目別の初期設定|漸進性過負荷|増加幅|補助重量|減少幅|初期値を保存','zh-CN':'动作默认设置|渐进超负荷|增量|辅助重量|减量|保存默认值','zh-TW':'動作預設|漸進超負荷|增量|輔助重量|減量|儲存預設',es:'Ajustes del ejercicio|Progresión|Incremento|Asistencia|Reducción|Guardar ajustes',fr:'Réglages par exercice|Progression|Augmentation|Assistance|Réduction|Enregistrer',de:'Übungsvorgaben|Progression|Erhöhung|Unterstützung|Abnahme|Vorgaben speichern'};
 labels.ko.split('|').forEach((k,i)=>api.dict[k]=labels[code].split('|')[i]);
 budget.ko.forEach((k,i)=>api.dict[k]=budget[code][i]);
 clocks.ko.split('|').forEach((k,i)=>api.dict[k]=clocks[code].split('|')[i]);
 Object.assign(muscleLabels,data.labels);studyLanguage(code);
 for(const [key,v] of Object.entries(originalTools))tools[key]=t(v);
 for(const [key,v] of Object.entries(originalAreas))areas[key][0]=t(v);
 for(const e of exercises)Object.assign(e,data.ex[e.id]);
 interpretation.safety=data.safety;interpretation.evidence=data.evidence;
 for(const el of document.querySelectorAll('header button,#actions button,nav button,#error p,#retry')){
  const txt=[...el.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());
  if(!txt)continue;
  el.dataset.key??=txt.nodeValue.trim();txt.nodeValue=t(el.dataset.key)
 }
 $('prev').ariaLabel=t('이전');$('exit').ariaLabel=t('홈');$('today').ariaLabel=null;
 document.querySelector('.logo').ariaLabel='GYM '+t('홈');
 document.querySelector('nav').ariaLabel='GYM';
 if(code!=='ko')document.querySelectorAll('.toggle').forEach(e=>e.removeAttribute('aria-label'));
 hooks.language?.(code)
}
const speech=()=>window.speechSynthesis;
function speak(message,manual=false){
 if(!pref.voice&&!manual)return;
 const code=document.documentElement.lang,voice=speech()?.getVoices().find(v=>detect(v.lang)===code&&v.lang.toLowerCase().startsWith(code.slice(0,2)));
 if(!voice){notify(t('음성 없음 · 화면 안내 사용'));return}
 const u=new SpeechSynthesisUtterance(message);u.voice=voice;u.lang=voice.lang;
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))notify(t('음성 없음 · 화면 안내 사용'))};
 if(manual)speech().cancel();speech().speak(u)
}
let audio;
document.addEventListener('pointerdown',()=>{
 if(pref.sound&&window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}
},{passive:true});
hooks.announce=(key,value)=>{
 if(pref.vibrate)navigator.vibrate?.(80);
 if(pref.sound&&audio?.state==='running'){
  const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=760;
  gain.gain.setValueAtTime(.055,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.14);
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.15)
 }
 speak(t(key))
};
hooks.guide=ex=>{
 const panel=stack(line(btn('음성 안내',()=>speak([ex.name,ex.startPosition,...ex.steps,ex.breathing,...ex.precautions].join('. '),true)),btn('그만 듣기',()=>speech()?.cancel())));
 content.append(panel)
};
function toggle(label,k){
 const el=btn('',()=>{
  if(k==='vibrate'&&!navigator.vibrate){notify('이 기기에서 지원하지 않습니다.');return}
  pref[k]=!pref[k];if(k==='voice'){if(pref.voice)speak(t('음성 안내'));else speech()?.cancel()}
  save();refresh()
 },'switch',label);
 el.setAttribute('aria-pressed',pref[k]);return labeled(label,el)
}
function dataMenu(){
 const dialog=modal('데이터',(box,close)=>{
  function draw(){box.replaceChildren();archiveUI(box,draw);box.append(btn('닫기',close))}
  draw()
 });
 dialog.classList.add('dataSheet')
}
function updateDefault(k,v){
 pref[k]=v;
 if(!['mode','target','reps','hold','work','rest','seconds','prep'].includes(k))return;
 for(const e of db.draft?.items||[]){
  if(k==='reps'&&hold(e.id)||k==='hold'&&!hold(e.id))continue;
  syncDefaults(e,({target:'goal',reps:'amount',hold:'amount'})[k]||k)
 }
}
function durationSetting(label,key,max){
 return durationRow(label,pref[key],max,v=>{
  updateDefault(key,v);
  save();refresh()
 },key==='hold'||key==='seconds'&&pref.mode==='auto'?1:0)
}
screens.settings=()=>{
 title('설정');
 const options=(label,k,values,cb)=>labeled(label,select(values,pref[k],async v=>{
  updateDefault(k,typeof pref[k]==='number'?+v:v);await save();
  if(cb)await cb(v);refresh()
 }));
 const summary=()=>timingSummary({...pref,goal:pref.target},v=>{updateDefault('seconds',v);save();refresh()});
 const number=(label,k,max)=>{const el=field(label,pref[k],v=>{if(v||!['hold','reps','target'].includes(k)){updateDefault(k,v);if(k==='target')content.querySelector('.timingSummary')?.replaceWith(summary());save()}},'number',max);
  el.onblur=()=>el.value=pref[k];return labeled(label,el)};
 const weekdays=Array.from({length:7},(_,i)=>[i,new Date(2026,11,27+i).toLocaleDateString(document.documentElement.lang,{weekday:'long'})]);
 const host=stack(heading('일반'),options('언어','language',[['auto','자동'],...Object.entries(languages)],language),
 options('중량','unit',[['kg','kg'],['lb','lb']]),
 options('월간 시작 요일','month',weekdays),options('주간 시작 요일','week',weekdays),
 heading('운동 설정'),modeSwitch(pref.mode,v=>{updateDefault('mode',v);save();refresh()}),durationSetting('순수 운동 시간','seconds',86400),
 ...(pref.mode==='auto'?[number('목표 세트','target',999),durationSetting('시작 준비 시간','prep',300)]:[toggle(t('휴식')+' · '+t('자동'),'restEnabled')]),durationSetting('세트 간 휴식 시간','rest',3600),pref.mode==='auto'?summary():null,number('횟수','reps',9999),durationSetting('유지 시간','hold',9999),
 toggle('음성 안내','voice'),toggle('효과음','sound'),toggle('진동','vibrate'),toggle('경고 조명','warning'),toggle('동작 줄이기','reduce'),
 heading('3D'),options('3D','sex',[['Male','남성'],['Female','여성']],model),
 options('그래픽 품질','quality',[['auto','자동'],['low','절전'],['balanced','균형'],['high','고품질']]),toggle('조명','light'),toggle('그림자','shadows'),toggle('근육 발광','glow'),btn([text('데이터'),text('›')],dataMenu,'dataLink pair'));
 host.append(heading('앱 정보'),small('GYM 15.3 Test · Developed by JOON'),small('기기에만 저장됩니다. 초기화 전 백업하세요.'),small(interpretation.safety),small(interpretation.evidence));
 const refs=h('details','guide',h('summary','','참고 문헌'));
 for(const ref of Object.values(sources)){const a=h('a','',ref.title);a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';refs.append(a)}
 host.append(refs);content.append(host)
}
