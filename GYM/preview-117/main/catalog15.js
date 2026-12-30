import reviews from './review152.js?v=15.2';
const changesById=new Map(reviews.map(({id,...patch})=>[id,patch]));
export * from './anatomy12.js?v=12.0';
import {studyAreas,exercises,inventory,metadata,byId,tools,sources,categories} from './anatomy12.js?v=12.0';
import {guideSets} from './guideSets.js';
import {plan} from './plan15.js';
for(const [id,name,englishName,category] of [
 ['lateral-machine','레터럴 레이즈 머신','Lateral raise machine','upper_machine'],
 ['high-row-machine','하이 로우 머신','High row machine','upper_machine'],
 ['lying-curl-machine','라잉 레그 컬 머신','Lying leg curl machine','lower_machine']]){
 inventory[id]={id,name,englishName,category,modelStrategy:'dedicated',assetStatus:'prototype'};
 tools['eq:'+id]=categories[category]+' · '+name
}
sources.AA15={title:'AAOS · Rotator Cuff and Shoulder Conditioning',url:'https://orthoinfo.aaos.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/'};
sources.Y15={title:'Y exercise and trapezius activity',url:'https://pubmed.ncbi.nlm.nih.gov/37458020/'};
sources.P15={title:'Push-up plus · systematic review',url:'https://pubmed.ncbi.nlm.nih.gov/31584855/'};
const mistakes=[
 '팔을 들면서 허리를 젖히기','패드에서 팔이 떨어지도록 반동 주기','손을 팔꿈치보다 먼저 높이기','팔꿈치를 몸에서 떼기',
 '바를 가슴에 튕기기','벤치를 레일에서 너무 멀리 놓기','팔을 벌릴 때 팔꿈치를 잠그기','무게를 머리 뒤로 떨어뜨리기',
 '배부터 벤치 쪽으로 내리기','목 뒤로 손잡이를 당기기','당기는 쪽으로 몸을 기울이기','상체 반동으로 손잡이를 당기기',
 '턱만 앞으로 내밀기','바를 바닥에서 튕기기','등을 둥글게 말며 당기기','팔꿈치를 뒤로 빼기',
 '몸을 비틀며 누르기','덤벨을 휘둘러 올리기','허리를 뒤로 젖히며 당기기','날개뼈를 벌릴 때 팔꿈치를 다시 굽히기',
 '목을 양손으로 당기기','속도를 높이며 좌우로 튕기기','지지하는 어깨가 무너지기','무게 반대쪽으로 몸을 기울이기',
 '무릎이 기구 회전축에서 벗어나기','뒷다리를 들며 골반 열기','무릎보다 엉덩이부터 급히 들어 올리기','뒷발로만 밀어 올리기',
 '로프를 팔로 당기기','무릎 위에 양손을 얹어 버티기','팔꿈치를 뒤로 빼면서 당기기','상체를 돌려 손잡이를 당기기'
];
for(const [i,[id,name,englishName,group,kit,p,a,alt,startPosition,move,tip]] of plan.entries()){
 const n=i+121,clip='GYM15_'+id,equipmentIds=kit.split(' '),primary=p.split(' '),secondary=a?a.split(' '):[];
 const tool=({smith:'machine',bb:'barbell',db:'dumbbell',band:'band',dap:'cable',mat:'body',rack:'body',support:'body','flat-bench':'body'})[equipmentIds[0]]||'machine';
 const mode=n===150?'hold':n===144?'carry':[138,141,142,143].includes(n)?'alternating':'repeat';
 const stabilizers=(group==='core'?['Multifidus']:['Transversus_Abdominis']).filter(k=>!primary.includes(k)&&!secondary.includes(k));
 const exp=metadata[id]={origin:'new',area:['lower','core'].includes(group)?group:'upper',group,equipmentIds,difficulty:[134,146,147].includes(n)?'advanced':[129,136,150].includes(n)?'beginner':'intermediate',
 alternatives:n===151?['cable-ir']:n===152?['band-ir']:[alt],variantOptions:[],releaseState:'development_only',verification:{source:'pending_individual_review',anatomy:'pending',maleAnimation:'prototype',femaleAnimation:'prototype',equipment:'prototype',iPhone:'pending',recording:'pending',translation:'pending'},recordType:n===144||n===150?'duration':'repetitions',loadTransfer:'never_automatic'};
 const both=[124,131,137,144,146,148,151,152].includes(n);
 const ex={id,name,englishName,clip,tool,primary,secondary,stabilizers,expansion:exp,equipment:equipmentIds.map(k=>inventory[k].name).join(' · '),unmappedMuscles:[],guide:move,startPosition,
 steps:[move,n===150?'손으로 허벅지를 누르지 않고 천천히 일어납니다.':n===144?'걸음을 멈추고 무게를 내려놓습니다.':'반동 없이 시작 자세로 돌아옵니다.',...(both?['반대쪽도 같은 방식으로 수행합니다.']:[])],
 breathing:[144,150].includes(n)?'호흡을 멈추지 않고 일정하게 이어갑니다.':'힘을 쓰며 내쉬고 돌아오며 들이쉽니다.',
 correctForm:[tip],commonMistakes:[mistakes[i]],precautions:['통증이 생기면 중단합니다.'],
 trajectory:{mode,description:move,coordinateSystem:'body-relative'},sourceIds:n===121?['Y15']:n===140?['P15']:[124,151,152].includes(n)?['AA15']:[],evidenceStatus:'pending',uncertainty:'개발용 시연 · 자세와 기구 접촉, 근육 분류 검토 중'};
 if(byId.has(id))throw Error(id);
 exercises.push(ex);byId.set(id,ex);
 const {changes,...review}=changesById.get(id);
 const original=ex.sourceIds.slice();
 Object.assign(ex,changes,review);
 exp.verification.source=review.verificationStatus.content;
 exp.verification.anatomy=review.verificationStatus.anatomy;
 ex.sourceMap=ex.evidenceUrls.map((url,index)=>{
  const match=Object.keys(sources).find(key=>sources[key].url===url);
  const key=match||'review152-'+id+'-'+index;
  if(!match)sources[key]={url,title:new URL(url).hostname+' · '+url.split('/').filter(Boolean).at(-1).replaceAll('-',' ')};
  return {key,url}
 });
 ex.sourceIds=[...new Set([...original,...ex.sourceMap.map(x=>x.key)])];
 const internal=k=>studyAreas[k];
 if([...ex.primary,...ex.secondary].some(internal))guideSets.clips[clip]={primary:ex.primary.filter(internal),secondary:ex.secondary.filter(internal),stabilizer:[],held:[]}
}
