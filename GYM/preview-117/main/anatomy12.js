export * from './catalog.js?v=12.0';
import {areas,regionArea,muscleLabels,exercises} from './catalog.js?v=12.0';
import {guideSets} from './guideSets.js';
export const studyAreas={
 Supraspinatus:'shoulder',Infraspinatus:'shoulder',Teres_Minor:'shoulder',Subscapularis:'shoulder',
 Teres_Major:'back',Levator_Scapulae:'back',Tensor_Fasciae_Latae:'hips'
};
const translations={
 en:'Supraspinatus|Infraspinatus|Teres minor|Subscapularis|Teres major|Levator scapulae|Tensor fasciae latae',
 ja:'棘上筋|棘下筋|小円筋|肩甲下筋|大円筋|肩甲挙筋|大腿筋膜張筋',
 'zh-CN':'冈上肌|冈下肌|小圆肌|肩胛下肌|大圆肌|肩胛提肌|阔筋膜张肌',
 'zh-TW':'棘上肌|棘下肌|小圓肌|肩胛下肌|大圓肌|提肩胛肌|闊筋膜張肌',
 es:'Supraespinoso|Infraespinoso|Redondo menor|Subescapular|Redondo mayor|Elevador de la escápula|Tensor de la fascia lata',
 fr:'Supra-épineux|Infra-épineux|Petit rond|Subscapulaire|Grand rond|Élévateur de la scapula|Tenseur du fascia lata',
 de:'Obergrätenmuskel|Untergrätenmuskel|Kleiner Rundmuskel|Unterschulterblattmuskel|Großer Rundmuskel|Schulterblattheber|Schenkelbindenspanner'
};
export function studyLanguage(code){
 const words=(translations[code]||translations.en).split('|');
 Object.keys(studyAreas).forEach((key,i)=>muscleLabels[key]=code==='ko'?guideSets.regions[key]:words[i])
}
studyLanguage('ko');
for(const [key,area] of Object.entries(studyAreas)){
 regionArea[key]=area;areas[area][1].push(key)
}
// Only use reviewed role assignments from the existing preview, never inferred names.
for(const ex of exercises){
 const draft=guideSets.clips[ex.clip];
 if(!draft)continue;
 const used=new Set([...ex.primary,...ex.secondary,...ex.stabilizers]);
 for(const [src,dst] of [['primary','primary'],['secondary','secondary'],['stabilizer','stabilizers']]){
  for(const key of draft[src]){
   if(!studyAreas[key]||draft.held.includes(key)||used.has(key))continue;
   ex[dst].push(key);used.add(key)
  }
 }
 ex.unmappedMuscles=ex.unmappedMuscles.filter(n=>![...used].some(k=>guideSets.regions[k]===n))
}
