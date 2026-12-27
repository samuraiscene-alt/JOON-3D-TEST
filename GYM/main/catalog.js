// Region codes are the Blender object names before the _L / _R suffix.
export const areas={
 shoulder:['어깨','Deltoid_Anterior Deltoid_Lateral Deltoid_Posterior'],
 chest:['가슴','Pectoralis_Upper Pectoralis_Middle Pectoralis_Lower'],
 back:['등','Latissimus_Dorsi Trapezius_Upper Trapezius_Middle Trapezius_Lower Rhomboids Erector_Spinae'],
 arms:['팔','Biceps_Long Biceps_Short Triceps_Long Triceps_Lateral Triceps_Medial Brachialis Forearm_Flexors Forearm_Extensors Brachioradialis'],
 core:['복부·코어','Rectus_Upper Rectus_Lower External_Oblique Internal_Oblique Transversus_Abdominis Serratus_Anterior Multifidus Quadratus_Lumborum'],
 hips:['엉덩이','Gluteus_Maximus Gluteus_Medius Gluteus_Minimus'],
 thighs:['허벅지','Rectus_Femoris Vastus_Lateralis Vastus_Medialis Vastus_Intermedius Biceps_Femoris Semitendinosus Semimembranosus Adductors Hip_Flexors'],
 lower:['종아리·정강이','Gastrocnemius Soleus Tibialis_Anterior']
};
export const regionArea={};
for(const [key,entry] of Object.entries(areas)){
 entry[1]=entry[1].split(' ');
 for(const name of entry[1])regionArea[name]=key;
}
export const tools={dumbbell:'덤벨',body:'맨몸',cable:'케이블',machine:'머신',barbell:'바벨'};
// GYM 05.1 · reviewed guide data, one record per exercise ID.
export const muscleLabels={"Deltoid_Anterior":"전면 삼각근","Deltoid_Lateral":"측면 삼각근","Deltoid_Posterior":"후면 삼각근","Pectoralis_Upper":"대흉근 상부(쇄골부)","Pectoralis_Middle":"대흉근 중부(흉골늑골부 표시 영역)","Pectoralis_Lower":"대흉근 하부(흉골늑골부 하단 표시 영역)","Latissimus_Dorsi":"광배근","Trapezius_Upper":"상부 승모근","Trapezius_Middle":"중부 승모근","Trapezius_Lower":"하부 승모근","Rhomboids":"능형근","Erector_Spinae":"척추기립근","Biceps_Long":"상완이두근 장두","Biceps_Short":"상완이두근 단두","Triceps_Long":"상완삼두근 장두","Triceps_Lateral":"상완삼두근 외측두","Triceps_Medial":"상완삼두근 내측두","Brachialis":"상완근","Forearm_Flexors":"전완 굴곡근군","Forearm_Extensors":"전완 신전근군","Brachioradialis":"상완요골근","Rectus_Upper":"복직근 상부 표시 영역","Rectus_Lower":"복직근 하부 표시 영역","External_Oblique":"외복사근","Internal_Oblique":"내복사근","Transversus_Abdominis":"복횡근","Serratus_Anterior":"전거근","Multifidus":"다열근","Quadratus_Lumborum":"요방형근","Gluteus_Maximus":"대둔근","Gluteus_Medius":"중둔근","Gluteus_Minimus":"소둔근","Rectus_Femoris":"대퇴직근","Vastus_Lateralis":"외측광근","Vastus_Medialis":"내측광근","Vastus_Intermedius":"중간광근","Biceps_Femoris":"대퇴이두근","Semitendinosus":"반건양근","Semimembranosus":"반막양근","Adductors":"고관절 내전근군","Hip_Flexors":"고관절 굽힘근군","Gastrocnemius":"비복근","Soleus":"가자미근","Tibialis_Anterior":"전경골근"};
export const sources={
 "A": {
  "title": "OpenStax – Muscles of the Pectoral Girdle and Upper Limbs",
  "url": "https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs",
  "type": "anatomy"
 },
 "B": {
  "title": "OpenStax – Axial Muscles of the Abdominal Wall and Thorax",
  "url": "https://openstax.org/books/anatomy-and-physiology/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax",
  "type": "anatomy"
 },
 "C": {
  "title": "OpenStax – Appendicular Muscles of the Pelvic Girdle and Lower Limbs",
  "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs",
  "type": "anatomy"
 },
 "D": {
  "title": "OpenStax – Types of Body Movements",
  "url": "https://openstax.org/books/anatomy-and-physiology/pages/9-5-types-of-body-movements",
  "type": "anatomy"
 },
 "N": {
  "title": "NSCA – Basics of Strength and Conditioning Manual",
  "url": "https://www.nsca.com/contentassets/116c55d64e1343d2b264e05aaf158a91/basics_of_strength_and_conditioning_manual.pdf",
  "type": "general_instruction"
 },
 "ACE": {
  "title": "ACE Exercise Library",
  "url": "https://www.acefitness.org/resources/everyone/exercise-library/",
  "type": "general_instruction"
 },
 "SH": {
  "title": "ACE Research – Top Shoulder Exercises",
  "url": "https://www.acefitness.org/continuing-education/prosource/september-2014/4972/dynamite-delts-ace-research-identifies-top-shoulder-exercises/",
  "type": "exercise_instruction_and_EMG"
 },
 "FP": {
  "title": "NASM – Face Pull",
  "url": "https://www.nasm.org/resource-center/exercise-library/face-pull",
  "type": "exercise_instruction"
 },
 "PU": {
  "title": "NASM – Push-Up",
  "url": "https://www.nasm.org/resource-center/exercise-library/push-up",
  "type": "exercise_instruction"
 },
 "PE": {
  "title": "The Effects of Push-ups with the Trunk Flexed on the Shoulder and Trunk Muscles",
  "url": "https://www.jstage.jst.go.jp/article/jpts/26/6/26_jpts-2013-537/_article/-char/en",
  "type": "EMG"
 },
 "IN": {
  "title": "Effect of Five Bench Inclinations on the Electromyographic Activity of the Pectoralis Major, Anterior Deltoid, and Triceps Brachii during the Bench Press Exercise",
  "url": "https://www.mdpi.com/1660-4601/17/19/7339/",
  "type": "EMG_barbell_not_dumbbell"
 },
 "BP": {
  "title": "Influence of bench press position on muscle activation",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6568408/",
  "type": "EMG"
 },
 "LP": {
  "title": "ACE – Seated Lat Pulldown",
  "url": "https://www.acefitness.org/resources/everyone/exercise-library/158/seated-lat-pulldown/",
  "type": "exercise_instruction"
 },
 "ROW": {
  "title": "ACE – Seated Row",
  "url": "https://www.acefitness.org/resources/everyone/exercise-library/48/seated-row/",
  "type": "exercise_instruction"
 },
 "HAM": {
  "title": "ACE – Hammer Curl",
  "url": "https://www.acefitness.org/resources/everyone/exercise-library/10/hammer-curl/",
  "type": "exercise_instruction"
 },
 "TRI": {
  "title": "Mayo Clinic – Triceps extension with weight machine",
  "url": "https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/triceps-extension/vid-20084691",
  "type": "exercise_instruction"
 },
 "BD": {
  "title": "ACE – Bird Dog",
  "url": "https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/",
  "type": "exercise_instruction"
 },
 "CORE": {
  "title": "Core muscle activity assessed by electromyography during exercises for chronic low back pain",
  "url": "https://vbn.aau.dk/ws/files/312158520/Core_muscle_activity_assessed_by_electromyography_during_exercises_for_chronic_low_back_pain.pdf",
  "type": "review_measurement_limits"
 },
 "LC": {
  "title": "Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179/",
  "type": "training_study"
 },
 "CA": {
  "title": "Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/",
  "type": "training_study"
 },
 "AA": {
  "title": "AAOS – Foot and Ankle Conditioning Program",
  "url": "https://preview.orthoinfo.org/globalassets/pdfs/foot-and-ankle-conditioning-program---2025.pdf",
  "type": "exercise_instruction"
 },
 "CE": {
  "title": "Electromyographic Assessment of the Lower Leg Muscles during Concentric and Eccentric Phases of Standing Heel Raise",
  "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8070905/",
  "type": "EMG"
 }
};
export const interpretation={
 "primary": "주된 운동 목표/공동 주동근; 활성 순위나 정량값 아님",
 "secondary": "관절 움직임 또는 견갑 움직임을 돕는 근육",
 "stabilizers": "자세 유지에 관여하는 대표 근육; 기본 운동 검색 또는 붉은 강조와 자동 합치지 않음",
 "unmappedMuscles": "기존 모델 식별자가 없어 표시용 배열에는 추가하지 않은 근육",
 "regionalIds": "Pectoralis_Upper/Middle/Lower는 대흉근 표시 영역, Rectus_Upper/Lower는 복직근 표시 영역. 독립 근육 또는 고립 운동 의미 아님.",
 "motion": "인체 기준 방향, 화면 좌표 아님. 실제 3D 클립 확인 후 화살표 배치. 정확한 궤적/각도/프레임은 미확정.",
 "colors": {
  "primary": "red",
  "secondary": "orange",
  "trajectory": "blue",
  "stabilizers": "optional_separate"
 },
 "safety": "초보자용 일반 안내로 통증이 생기면 중단한다. 호흡은 일반 저·중강도 기준이며 숨을 장시간 참지 않는다. 개별 의료·재활 처방이 아니다.",
 "evidence": "출처별 교육/해부학/연구 유형 표시. 운동별 분류는 문헌과 해부학적 기능을 종합한 앱용 제안이며, 모든 근육 조합이 직접 실험에서 확인된 것은 아니다. EMG는 근성장 또는 정확한 활성 순위를 의미하지 않는다."
};
export const exercises=[
 {"id":"db-press","name":"덤벨 숄더프레스","tool":"dumbbell","primary":["Deltoid_Anterior","Deltoid_Lateral"],"secondary":["Triceps_Long","Triceps_Lateral","Triceps_Medial","Trapezius_Upper","Trapezius_Lower","Serratus_Anterior"],"guide":"어깨 높이에서 두 덤벨을 위로 밀었다가 천천히 내리는 동작입니다.","clip":"Shoulder_Press","englishName":"Dumbbell Shoulder Press","equipment":"덤벨 2개; 서서 수행하는 기본형(앉은 변형 가능)","stabilizers":["Rectus_Upper","Rectus_Lower","Transversus_Abdominis"],"unmappedMuscles":["회전근개"],"startPosition":"발을 골반 너비로 두고 덤벨을 어깨 옆에 든다. 손목을 팔꿈치 위에 놓는다.","steps":["갈비뼈를 과하게 들지 않고 몸통을 고정한다.","팔을 머리 위로 밀어 올린다.","통제하며 어깨 높이로 내린다."],"breathing":"밀 때 내쉬고 내릴 때 들이쉰다.","correctForm":["팔꿈치가 몸통 정옆보다 약간 앞으로 향하도록 한다.","허리를 과하게 젖히지 않는다."],"commonMistakes":["허리 반동","덤벨끼리 부딪힘","손목이 뒤로 꺾임"],"precautions":["어깨 통증 없는 범위로 실시한다. 머리 위 중량을 제어할 수 있는 무게를 사용한다."],"trajectory":{"description":"어깨 굽힘·벌림 및 팔꿈치 폄; 손은 위쪽으로 약간 안쪽으로 모이는 호, 복귀는 역방향.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"삼두 내측두, 하부 승모근 및 전거근(견갑 상방회전) 보조 추가. 서기/앉기 영상 확인 필요.","sourceIds":["A","D","SH","N"],"evidenceStatus":"conditional_or_indirect","uncertainty":"서기/앉기와 그립은 영상 미확인"},
 {"id":"db-lateral","name":"덤벨 레터럴 레이즈","tool":"dumbbell","primary":["Deltoid_Lateral"],"secondary":["Deltoid_Anterior","Trapezius_Upper","Trapezius_Lower","Serratus_Anterior"],"guide":"양옆으로 팔을 들어 올린 뒤 시작 위치로 돌아옵니다.","clip":"Lateral_Raise","englishName":"Dumbbell Lateral Raise","equipment":"덤벨 2개","stabilizers":[],"unmappedMuscles":["극상근"],"startPosition":"발을 안정적으로 두고 양손에 덤벨을 든다. 팔꿈치를 편안하게 약간 굽힌다.","steps":["팔을 몸통 옆보다 약간 앞의 평면으로 벌린다.","편안한 어깨 높이 부근에서 멈춘다.","천천히 아래로 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["팔꿈치와 손목을 자연스럽게 정렬한다.","견갑은 자연스럽게 움직이게 한다."],"commonMistakes":["몸통 흔들기","어깨만 으쓱하기","엄지를 억지로 아래로 돌리기"],"precautions":["어깨가 끼이거나 아프면 범위와 중량을 줄인다."],"trajectory":{"description":"양손이 몸 옆에서 바깥·위쪽으로 원호를 그린다. 어깨 벌림, 팔꿈치 각도 거의 유지.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"측면 삼각근 유지; 하부 승모·전거근 보조 추가. 극상근은 기존 ID 없음.","sourceIds":["A","D","SH","N"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"db-reverse","name":"벤트오버 레터럴 레이즈","tool":"dumbbell","primary":["Deltoid_Posterior"],"secondary":["Trapezius_Middle","Trapezius_Lower","Rhomboids"],"guide":"상체를 앞으로 기울인 자세에서 양팔을 옆으로 벌렸다가 내립니다.","clip":"Bent_Over_Raise","englishName":"Bent-Over Lateral Raise (Dumbbell Reverse Fly)","equipment":"덤벨 2개","stabilizers":["Erector_Spinae","Transversus_Abdominis"],"unmappedMuscles":["회전근개"],"startPosition":"무릎을 살짝 굽히고 엉덩이를 뒤로 보내 상체를 기울인다. 덤벨은 어깨 아래에 둔다.","steps":["몸통 각도를 유지한다.","팔꿈치를 살짝 굽힌 채 양팔을 옆으로 벌린다.","천천히 원위치한다."],"breathing":"벌릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["목과 척추를 자연스럽게 유지한다.","팔을 몸통 기준 옆으로 움직인다."],"commonMistakes":["상체 들썩임","팔꿈치를 크게 굽혀 로우로 변형","허리 둥글게 말기"],"precautions":["허리 부담이 있으면 중량을 낮추거나 가슴 지지 변형을 별도 사용한다."],"trajectory":{"description":"기울어진 몸통 기준 양팔 수평 벌림 호; 지면 기준 위·바깥쪽으로 이동.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"후면 삼각근 분류 유지, 몸통 안정근 분리. ACE의 앉은 rear lateral raise를 참고하되 서서 수행하는 자세는 별도 검증.","sourceIds":["A","D","SH"],"evidenceStatus":"conditional_or_indirect","uncertainty":"서서 하는 정확한 클립 각도 미확인"},
 {"id":"db-front","name":"덤벨 프런트 레이즈","tool":"dumbbell","primary":["Deltoid_Anterior"],"secondary":["Pectoralis_Upper","Deltoid_Lateral","Trapezius_Upper","Trapezius_Lower","Serratus_Anterior"],"guide":"허벅지 앞에서 덤벨을 어깨 높이까지 들어 올린 뒤 천천히 내립니다.","clip":"Front_Raise","englishName":"Dumbbell Front Raise","equipment":"덤벨 2개","stabilizers":[],"unmappedMuscles":[],"startPosition":"허벅지 앞에 덤벨을 들고 무릎을 편안히 둔다.","steps":["팔꿈치를 살짝 굽힌 채 덤벨을 앞쪽으로 든다.","어깨 높이 부근에서 멈춘다.","반동 없이 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["갈비뼈와 골반을 안정시킨다.","손목을 중립에 가깝게 유지한다."],"commonMistakes":["허리 젖힘","중량을 튕기기","손목 꺾기"],"precautions":["통증 없는 범위에서 가볍게 실시한다."],"trajectory":{"description":"어깨 굽힘; 손이 허벅지 앞에서 앞·위로 원호 이동.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"견갑 상방회전 근육 및 측면 삼각근의 보조 역할 추가.","sourceIds":["A","D","SH","ACE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"face-pull","name":"페이스 풀","tool":"cable","primary":["Deltoid_Posterior","Trapezius_Middle"],"secondary":["Rhomboids","Trapezius_Lower","Biceps_Long","Biceps_Short","Brachialis"],"guide":"로프의 양끝을 벌리며 얼굴 쪽으로 당겼다가 되돌립니다.","clip":"Face_Pull","englishName":"Cable Face Pull","equipment":"케이블 머신(Dual Adjustable Pulley 가능), 로프","stabilizers":[],"unmappedMuscles":["극하근","소원근"],"startPosition":"도르래를 대략 눈높이에 맞추고 로프를 잡은 뒤 한 걸음 물러선다.","steps":["몸통을 세우고 로프를 얼굴 방향으로 당긴다.","양손을 얼굴 양옆으로 벌리며 어깨를 편안히 바깥돌림한다.","천천히 팔을 펴며 복귀한다."],"breathing":"당길 때 내쉬고 돌아갈 때 들이쉰다.","correctForm":["손과 팔꿈치가 편안한 위치에서 움직인다.","머리를 앞으로 내밀지 않는다."],"commonMistakes":["몸통 뒤로 젖히기","로프를 가슴 아래로 당기기","무리한 어깨 바깥돌림"],"precautions":["가벼운 무게로 시작하고 어깨 통증 시 가동범위를 줄인다."],"trajectory":{"description":"로프 중심은 얼굴 쪽, 손은 얼굴 양옆으로 뒤·바깥쪽 이동. 어깨 수평 벌림·외회전 및 팔꿈치 굽힘.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"중부 승모·후면 삼각근 유지; 하부 승모와 팔꿈치 굽힘근 추가. 극하근·소원근은 외회전 주요 관여지만 ID 없음.","sourceIds":["A","D","FP"],"evidenceStatus":"conditional_or_indirect","uncertainty":"그립과 외회전량은 클립 미확인"},
 {"id":"push-up","name":"푸시업","tool":"body","primary":["Pectoralis_Upper","Pectoralis_Middle","Pectoralis_Lower"],"secondary":["Triceps_Long","Triceps_Lateral","Triceps_Medial","Deltoid_Anterior","Serratus_Anterior"],"guide":"몸을 곧게 유지하며 팔꿈치를 굽혔다가 바닥을 밀어 올라옵니다.","clip":"Push_Up","englishName":"Push-Up","equipment":"맨몸, 바닥(초보는 높은 지지대 변형)","stabilizers":["Rectus_Upper","Rectus_Lower","Transversus_Abdominis","Gluteus_Maximus"],"unmappedMuscles":[],"startPosition":"손을 어깨보다 약간 넓게 두고 머리부터 발뒤꿈치까지 길게 유지한다.","steps":["팔꿈치를 굽혀 가슴을 바닥 쪽으로 내린다.","손으로 바닥을 밀어 올라간다.","어깨뼈를 자연스럽게 움직이며 시작 자세로 돌아온다."],"breathing":"내릴 때 들이쉬고 밀 때 내쉰다.","correctForm":["몸통이 한 덩어리로 움직인다.","팔꿈치를 과도하게 옆으로 벌리지 않는다."],"commonMistakes":["허리 처짐","엉덩이만 먼저 올라옴","목만 바닥으로 내밀기"],"precautions":["손목·어깨 통증 시 높은 지지대 등 쉬운 변형을 고려한다."],"trajectory":{"description":"손은 고정; 몸 전체가 아래·위로 이동. 어깨 수평 모음과 팔꿈치 폄.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"표준 푸시업을 가슴 전체로 분류(상부 동일 활성이라는 뜻 아님); 삼두 장두 및 안정근 추가.","sourceIds":["A","B","D","PU","PE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"incline-db","name":"인클라인 덤벨 프레스","tool":"dumbbell","primary":["Pectoralis_Upper"],"secondary":["Pectoralis_Middle","Pectoralis_Lower","Deltoid_Anterior","Triceps_Long","Triceps_Lateral","Triceps_Medial"],"guide":"경사진 벤치에 등을 대고 덤벨을 위로 밀었다가 가슴 옆으로 내립니다.","clip":"Incline_Press","englishName":"Incline Dumbbell Press","equipment":"덤벨 2개, 각도 조절 벤치","stabilizers":[],"unmappedMuscles":[],"startPosition":"벤치를 낮은 경사(예: 약 15~30도)에 두고 양발을 지지한다. 덤벨을 윗가슴 옆에 둔다.","steps":["손목을 팔꿈치 위에 둔다.","덤벨을 위로 밀며 약간 모은다.","가슴 옆으로 천천히 내린다."],"breathing":"밀 때 내쉬고 내릴 때 들이쉰다.","correctForm":["엉덩이를 벤치에 두고 팔꿈치를 편안한 각도로 유지한다.","어깨를 앞쪽으로 과도하게 말지 않는다."],"commonMistakes":["벤치를 너무 세워 어깨 프레스로 변형","덤벨 충돌","무리한 깊이"],"precautions":["무거운 덤벨을 다룰 때 보조자를 활용하고 통증 없는 깊이를 선택한다."],"trajectory":{"description":"벤치에 누운 몸통 기준 앞·위 방향; 덤벨은 위로 약간 모이는 호.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"가슴의 나머지 영역과 삼두 전체 추가. 경사 연구는 바벨이므로 덤벨에 동일 수치 적용 금지.","sourceIds":["A","D","IN","N"],"evidenceStatus":"conditional_or_indirect","uncertainty":"경사 각도 제안이며 최적값 단정 아님"},
 {"id":"bench","name":"벤치프레스","tool":"barbell","primary":["Pectoralis_Middle","Pectoralis_Lower"],"secondary":["Pectoralis_Upper","Deltoid_Anterior","Triceps_Long","Triceps_Lateral","Triceps_Medial"],"guide":"벤치에 누워 바벨을 가슴 쪽으로 내렸다가 위로 밀어 올립니다.","clip":"Bench_Press","englishName":"Barbell Bench Press","equipment":"바벨, 평벤치, 랙 및 안전바","stabilizers":[],"unmappedMuscles":[],"startPosition":"벤치에 누워 머리·등·엉덩이를 지지하고 발을 바닥에 둔다. 바를 안정적으로 잡는다.","steps":["안전하게 바를 랙에서 꺼낸다.","가슴 중앙~아래쪽으로 통제하며 내린다.","바를 어깨 위 방향으로 밀어 올리고 반복 후 랙에 건다."],"breathing":"내릴 때 들이쉬고 밀 때 내쉰다.","correctForm":["손목과 팔꿈치가 안정적으로 정렬된다.","어깨뼈는 안정시키고 엉덩이는 벤치에 둔다."],"commonMistakes":["가슴에서 바 튕기기","엉덩이 들기","손목 과신전"],"precautions":["안전바 또는 보조자 없이 실패 지점까지 수행하지 않는다. 목 위로 바를 내리지 않는다."],"trajectory":{"description":"바는 하강 시 가슴 중앙~아래쪽, 상승 시 위쪽 및 약간 머리 방향(개인차).","coordinateSystem":"body-relative","mode":"repeat"},"revision":"흉골·늑골부를 중·하부 표시로 확장, 삼두 3두 포함. 상부도 관여.","sourceIds":["A","D","IN","BP","N"],"evidenceStatus":"conditional_or_indirect","uncertainty":"바의 구체 궤적은 체형과 클립에 맞춰 검토"},
 {"id":"cable-fly","name":"하이 투 로우 케이블 플라이","tool":"cable","primary":["Pectoralis_Lower"],"secondary":["Pectoralis_Middle","Pectoralis_Upper","Deltoid_Anterior"],"guide":"높은 위치의 손잡이를 몸 앞쪽 아래로 모았다가 벌립니다.","clip":"Cable_Fly","englishName":"High-to-Low Cable Fly","equipment":"듀얼 케이블/Dual Adjustable Pulley, 손잡이 2개","stabilizers":[],"unmappedMuscles":[],"startPosition":"양쪽 도르래를 어깨보다 높게 맞추고 손잡이를 잡아 중앙에서 한 걸음 앞으로 선다.","steps":["팔꿈치를 살짝 굽히고 고정한다.","양손을 몸 앞 아래쪽으로 큰 호를 그리며 모은다.","어깨가 무리하지 않는 범위로 천천히 벌린다."],"breathing":"모을 때 내쉬고 벌릴 때 들이쉰다.","correctForm":["몸통은 안정적으로 유지한다.","손잡이를 밀어내는 프레스로 바꾸지 않는다."],"commonMistakes":["팔꿈치 각도 과도 변경","어깨 뒤로 너무 늘리기","상체 반동"],"precautions":["케이블 장력을 갑자기 놓지 않는다. 어깨 통증 없는 범위만 사용한다."],"trajectory":{"description":"높은 바깥 위치에서 앞·아래·안쪽으로 호. 어깨 수평 모음과 모음/폄 성분.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"하부 강조는 해부학적·역학적 추정, 하부 고립 또는 활성 우위 확정 아님. 상부 관여 가능 표시.","sourceIds":["A","D","ACE"],"evidenceStatus":"conditional_or_indirect","uncertainty":"정확히 일치하는 high-to-low 변형의 직접 비교 근거 미확인"},
 {"id":"pulldown","name":"랫 풀다운","tool":"machine","primary":["Latissimus_Dorsi"],"secondary":["Biceps_Long","Biceps_Short","Brachialis","Brachioradialis","Trapezius_Lower","Trapezius_Middle","Rhomboids"],"guide":"머리 위 바를 가슴 위쪽으로 당긴 뒤 천천히 올립니다.","clip":"Lat_Pulldown","englishName":"Lat Pulldown","equipment":"랫풀다운 머신, 바; 고정 가능한 허벅지 패드","stabilizers":[],"unmappedMuscles":["대원근"],"startPosition":"허벅지 패드를 맞추고 바를 잡는다. 몸통은 곧게 또는 살짝 뒤로 기울인다.","steps":["팔꿈치를 몸통 아래쪽으로 끌어내린다.","바를 가슴 윗부분으로 당긴다.","천천히 팔을 위로 펴고 견갑도 자연스럽게 움직인다."],"breathing":"당길 때 내쉬고 올라갈 때 들이쉰다.","correctForm":["목을 중립에 두고 몸통 각도를 일정하게 유지한다.","손으로만 당기지 않는다."],"commonMistakes":["목 뒤로 당기기","큰 몸통 스윙","중량을 떨어뜨리기"],"precautions":["어깨 통증 없는 그립과 범위를 사용한다."],"trajectory":{"description":"바가 머리 위에서 가슴 위쪽으로 아래·약간 뒤로 이동; 팔꿈치 굽힘과 어깨 모음/폄.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"상완근·상완요골근·견갑 보조근 추가. 대원근은 기존 ID 없음.","sourceIds":["A","D","LP"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"row","name":"시티드 케이블 로우","tool":"cable","primary":["Latissimus_Dorsi","Trapezius_Middle","Rhomboids"],"secondary":["Biceps_Long","Biceps_Short","Brachialis","Brachioradialis","Deltoid_Posterior","Trapezius_Lower"],"guide":"앉은 상태에서 손잡이를 몸통 쪽으로 당겼다가 팔을 펴 줍니다.","clip":"Cable_Row","englishName":"Seated Cable Row","equipment":"시티드 케이블 머신, 중립 그립 손잡이를 기본형으로 제안","stabilizers":["Erector_Spinae","Transversus_Abdominis"],"unmappedMuscles":[],"startPosition":"발판에 발을 놓고 무릎을 살짝 굽힌다. 손잡이를 잡고 척추를 중립에 둔다.","steps":["팔꿈치를 뒤쪽으로 보내 손잡이를 아랫가슴~윗배 쪽으로 당긴다.","어깨뼈를 자연스럽게 가까이한다.","몸통을 유지한 채 팔을 펴며 복귀한다."],"breathing":"당길 때 내쉬고 복귀하며 들이쉰다.","correctForm":["팔꿈치를 몸통 가까이 유지한다.","몸을 과도하게 뒤로 눕히지 않는다."],"commonMistakes":["허리 반동","어깨 으쓱","손잡이를 튕기기"],"precautions":["허리를 굽힌 채 무거운 중량을 당기지 않는다."],"trajectory":{"description":"손잡이는 수평 또는 약간 비스듬히 몸통 쪽; 역방향 복귀.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"능형근을 주동/공동 표적으로 이동, 양쪽 이두와 기타 굽힘근 추가. 그립에 따라 역할 달라짐.","sourceIds":["A","D","ROW"],"evidenceStatus":"conditional_or_indirect","uncertainty":"그립 및 당기는 위치는 클립 미확인"},
 {"id":"shrug","name":"덤벨 슈러그","tool":"dumbbell","primary":["Trapezius_Upper"],"secondary":[],"guide":"덤벨을 양옆에 들고 어깨를 위로 올렸다가 내립니다.","clip":"Shrug","englishName":"Dumbbell Shrug","equipment":"덤벨 2개","stabilizers":["Forearm_Flexors"],"unmappedMuscles":["견갑거근"],"startPosition":"몸 양옆에 덤벨을 들고 머리를 정면으로 둔다.","steps":["팔을 편안히 둔 채 어깨를 위쪽으로 올린다.","잠깐 멈춘다.","천천히 원위치한다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["목을 편안하게 유지하고 좌우를 균형 있게 움직인다."],"commonMistakes":["어깨를 크게 돌리기","머리를 앞으로 내밀기","팔꿈치 굽힘"],"precautions":["목·어깨가 아픈 범위는 피하고 과도한 중량을 사용하지 않는다."],"trajectory":{"description":"견갑 상승·하강; 덤벨이 세로 방향 이동.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"보조근 빈 배열은 유지하되 견갑거근(미등록) 및 그립 안정근 명시.","sourceIds":["A","D","N"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"curl","name":"덤벨 컬","tool":"dumbbell","primary":["Biceps_Long","Biceps_Short"],"secondary":["Brachialis","Brachioradialis"],"guide":"손바닥을 위로 향한 채 팔꿈치를 구부려 덤벨을 올렸다가 내립니다.","clip":"Curl","englishName":"Dumbbell Biceps Curl","equipment":"덤벨 2개","stabilizers":["Forearm_Flexors"],"unmappedMuscles":[],"startPosition":"덤벨을 잡고 손바닥이 앞을 향하게 하며 팔꿈치를 몸 옆에 둔다.","steps":["상완을 크게 움직이지 않고 팔꿈치를 굽힌다.","덤벨을 어깨 쪽으로 올린다.","천천히 팔을 편다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["손목을 중립에 가깝게 유지한다.","몸통 반동 없이 움직인다."],"commonMistakes":["허리 반동","팔꿈치 앞으로 크게 밀기","손목 꺾기"],"precautions":["팔꿈치가 편안한 가동범위에서 실시한다."],"trajectory":{"description":"손이 팔꿈치를 중심으로 앞·위 방향 원호 이동.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"기존 주·보조근 유지. 그립 안정근 별도 표시.","sourceIds":["A","D","ACE","N"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"hammer","name":"해머 컬","tool":"dumbbell","primary":["Brachioradialis","Brachialis"],"secondary":["Biceps_Long","Biceps_Short"],"guide":"양쪽 손바닥이 서로 마주 보도록 덤벨을 잡고 팔꿈치를 굽혔다가 폅니다.","clip":"Hammer_Curl","englishName":"Dumbbell Hammer Curl","equipment":"덤벨 2개","stabilizers":["Forearm_Flexors"],"unmappedMuscles":[],"startPosition":"손바닥이 서로 마주 보도록 덤벨을 잡고 팔을 몸 옆에 둔다.","steps":["엄지가 위로 향하는 그립을 유지하며 팔꿈치를 굽힌다.","어깨 가까이 올린다.","천천히 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["손목과 전완의 정렬 유지.","상완을 안정시킨다."],"commonMistakes":["손바닥을 위로 돌리기","몸통 반동","손목 꺾기"],"precautions":["통증 없는 범위에서 중량을 선택한다."],"trajectory":{"description":"팔꿈치 굽힘 호; 덤벨 손잡이 방향은 중립으로 유지.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"기존 분류 유지. 이두 역시 상당한 굽힘근이며 보조 표시가 낮은 활성 확정은 아니다.","sourceIds":["A","D","HAM"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"pushdown","name":"케이블 푸시다운","tool":"cable","primary":["Triceps_Lateral","Triceps_Medial","Triceps_Long"],"secondary":[],"guide":"상완을 몸 옆에 두고 팔꿈치를 펴서 손잡이를 아래로 내린 뒤 되돌립니다.","clip":"Pushdown","englishName":"Cable Triceps Pushdown","equipment":"높은 도르래 케이블, 직선 바 또는 로프","stabilizers":["Forearm_Flexors","Transversus_Abdominis"],"unmappedMuscles":[],"startPosition":"손잡이를 잡고 팔꿈치를 몸 옆에서 굽힌 상태로 선다.","steps":["팔꿈치를 몸 옆에 두고 아래로 편다.","편안한 끝 위치에서 멈춘다.","팔꿈치를 굽혀 천천히 시작점으로 돌아온다."],"breathing":"내려 밀 때 내쉬고 돌아올 때 들이쉰다.","correctForm":["상완의 움직임은 작게 유지한다.","손목을 과하게 꺾지 않는다."],"commonMistakes":["어깨로 누르기","몸통 체중을 실어 누르기","중량을 튕기기"],"precautions":["팔꿈치를 강하게 잠그거나 통증을 참지 않는다."],"trajectory":{"description":"팔꿈치 중심으로 손이 아래쪽으로 호 이동; 케이블 방향은 도르래 쪽.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"삼두 3두 유지. 그립과 몸통 안정근만 별도 분류.","sourceIds":["A","D","TRI"],"evidenceStatus":"conditional_or_indirect","uncertainty":"로프/바 실제 영상 확인"},
 {"id":"wrist","name":"리스트 컬","tool":"dumbbell","primary":["Forearm_Flexors"],"secondary":[],"guide":"전완을 받치고 손바닥을 위로 향해 손목을 굽혔다가 폅니다.","clip":"Wrist_Curl","englishName":"Dumbbell Wrist Curl","equipment":"덤벨, 벤치 또는 허벅지 지지","stabilizers":[],"unmappedMuscles":[],"startPosition":"앉아서 전완을 지지하고 손바닥을 위로 둔다. 손목은 지지대 끝 밖으로 나오게 한다.","steps":["손가락으로 덤벨을 안정적으로 쥔다.","손목을 굽혀 손바닥 쪽으로 들어 올린다.","편안한 범위로 천천히 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["전완 전체를 지지하고 손목만 움직인다.","가벼운 무게로 제어한다."],"commonMistakes":["팔꿈치 들기","과도한 손목 꺾임","덤벨을 손끝에서 놓치기"],"precautions":["손목·전완 통증이 있으면 중단한다."],"trajectory":{"description":"손목 굽힘; 손과 덤벨이 손목 중심으로 작은 호.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"기존 분류 유지. 손가락 굽힘근 등 포함된 집합 ID임을 명시.","sourceIds":["A","D","ACE"],"evidenceStatus":"conditional_or_indirect","uncertainty":"구체 변형은 해부학 기반 작성, 직접 일치 교육 페이지 미확인"},
 {"id":"reverse-wrist","name":"리버스 리스트 컬","tool":"dumbbell","primary":["Forearm_Extensors"],"secondary":[],"guide":"전완을 받치고 손등을 위로 들어 올렸다가 천천히 내립니다.","clip":"Reverse_Wrist","englishName":"Dumbbell Reverse Wrist Curl","equipment":"덤벨, 벤치 또는 허벅지 지지","stabilizers":[],"unmappedMuscles":[],"startPosition":"앉아 전완을 받치고 손바닥을 아래로 향하게 한다. 손목은 지지대 끝 밖에 둔다.","steps":["손등을 전완 위쪽 방향으로 들어 올린다.","짧게 멈춘다.","통제하며 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["손목 이외의 움직임을 최소화한다.","손목이 편안한 범위를 사용한다."],"commonMistakes":["팔 전체 들어 올리기","덤벨 반동","과중량"],"precautions":["일반 리스트 컬보다 가벼운 무게부터 시작한다. 통증 시 중단한다."],"trajectory":{"description":"손목 폄; 손등이 전완에 가까워지는 작은 원호.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"전완 신전근 유지. 손목 굽힘과 구분.","sourceIds":["A","D","ACE"],"evidenceStatus":"conditional_or_indirect","uncertainty":"구체 변형은 해부학 기반 작성, 직접 일치 교육 페이지 미확인"},
 {"id":"crunch","name":"크런치","tool":"body","primary":["Rectus_Upper","Rectus_Lower"],"secondary":["External_Oblique","Internal_Oblique"],"guide":"누운 자세에서 어깨를 바닥에서 들며 몸통을 살짝 말았다가 돌아옵니다.","clip":"Crunch","englishName":"Abdominal Crunch","equipment":"맨몸, 매트","stabilizers":["Transversus_Abdominis"],"unmappedMuscles":[],"startPosition":"등을 대고 누워 무릎을 굽히고 발을 바닥에 둔다. 손은 가슴 앞이나 머리 옆에 둔다.","steps":["갈비뼈를 골반 방향으로 가까이하며 어깨뼈를 살짝 띄운다.","복부 수축을 느끼고 멈춘다.","천천히 내려온다."],"breathing":"몸통을 말 때 내쉬고 내려올 때 들이쉰다.","correctForm":["허리를 크게 들어 올리지 않는다.","목을 당기지 않는다."],"commonMistakes":["윗몸일으키기로 변형","머리 잡아당기기","반동"],"precautions":["목·허리 통증 없는 작은 범위에서 한다."],"trajectory":{"description":"몸통 굽힘; 머리·어깨가 앞으로 위쪽으로 짧은 호, 골반은 대체로 고정.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"복직근 상·하 표시 모두 유지(별도 근육 아님), 내복사근 보조 추가.","sourceIds":["B","D","ACE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"side-plank","name":"사이드 플랭크","tool":"body","primary":["External_Oblique","Internal_Oblique","Quadratus_Lumborum"],"secondary":["Gluteus_Medius","Gluteus_Minimus","Transversus_Abdominis","Rectus_Upper","Rectus_Lower"],"guide":"옆으로 누워 아래팔로 몸을 지지하고 골반을 들어 올린 자세를 유지합니다.","clip":"Side_Plank","englishName":"Forearm Side Plank","equipment":"맨몸, 매트","stabilizers":["Serratus_Anterior"],"unmappedMuscles":[],"startPosition":"옆으로 누워 팔꿈치를 어깨 아래에 둔다. 다리를 펴 발을 겹치거나 앞뒤로 둔다.","steps":["골반을 들어 머리부터 발까지 긴 선을 만든다.","몸통 회전이나 골반 처짐 없이 유지한다.","천천히 내리고 반대쪽도 수행한다."],"breathing":"유지하는 동안 천천히 계속 호흡한다.","correctForm":["지지 어깨가 주저앉지 않도록 한다.","골반을 앞뒤로 돌리지 않는다."],"commonMistakes":["숨 참기","골반 처짐","팔꿈치가 어깨에서 멀어짐"],"precautions":["어깨가 힘들면 무릎을 굽힌 변형 사용. 통증 시 중단."],"trajectory":{"description":"골반이 위로 이동한 뒤 정지하는 등척성 동작. 반복 화살표 대신 유지 마커.","coordinateSystem":"body-relative","mode":"hold"},"revision":"요방형근을 공동 목표로 이동, 엉덩이·복부 보조 확장. 깊은 근육 기여도 정량 미확인.","sourceIds":["B","C","D","CORE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"bird-dog","name":"버드독","tool":"body","primary":["Erector_Spinae","Multifidus","Transversus_Abdominis"],"secondary":["Gluteus_Maximus","Deltoid_Anterior"],"guide":"네발 자세에서 한쪽 팔과 반대쪽 다리를 뻗었다가 제자리로 돌아옵니다.","clip":"Bird_Dog","englishName":"Bird Dog","equipment":"맨몸, 매트","stabilizers":["External_Oblique","Internal_Oblique","Gluteus_Medius"],"unmappedMuscles":[],"startPosition":"손은 어깨 아래, 무릎은 골반 아래에 두고 네발 자세를 만든다.","steps":["몸통을 고정하고 한쪽 팔과 반대 다리를 뻗는다.","척추가 움직이지 않도록 잠시 유지한다.","천천히 돌아온 뒤 반대쪽을 수행한다."],"breathing":"뻗을 때 가볍게 내쉬고 유지 중에도 호흡하며 복귀 시 들이쉰다.","correctForm":["골반을 바닥과 평행하게 유지한다.","팔·다리를 몸통 선보다 무리해 높이지 않는다."],"commonMistakes":["허리 꺾기","골반 회전","팔·다리 지나치게 높이 들기"],"precautions":["균형이 힘들면 팔 또는 다리 하나만 먼저 움직인다."],"trajectory":{"description":"대각선 팔다리가 각각 앞·뒤로 뻗음; 몸통은 항회전·항신전 유지.","coordinateSystem":"body-relative","mode":"alternating"},"revision":"척추 안정화가 목표라 복횡근을 공동 목표로 이동, 사지 움직임·안정근 구별. 정밀 깊은근 EMG 미확인.","sourceIds":["B","C","D","BD","CORE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"knee-raise","name":"니 레이즈","tool":"body","primary":["Hip_Flexors"],"secondary":[],"guide":"서 있는 자세에서 무릎을 번갈아 들어 올렸다가 내립니다.","clip":"Knee_Raise","englishName":"Standing Alternating Knee Raise","equipment":"맨몸, 필요 시 벽/의자 지지","stabilizers":["Rectus_Upper","Rectus_Lower","External_Oblique","Internal_Oblique","Transversus_Abdominis","Gluteus_Medius"],"unmappedMuscles":[],"startPosition":"발을 골반 너비로 두고 똑바로 선다. 필요하면 지지대를 잡는다.","steps":["한쪽 무릎을 앞쪽으로 들어 올린다.","골반이 기울지 않도록 유지한다.","발을 천천히 내리고 반대쪽을 반복한다."],"breathing":"무릎을 들 때 내쉬고 내릴 때 들이쉰다.","correctForm":["몸통을 세우고 지지발에 안정적으로 체중을 싣는다.","통증 없는 높이까지만 든다."],"commonMistakes":["허리 뒤로 젖힘","골반 흔들기","발을 바닥에 내던지기"],"precautions":["균형이 약하면 지지대를 사용한다."],"trajectory":{"description":"허벅지가 고관절을 중심으로 앞·위쪽으로 회전, 한쪽씩 교대.","coordinateSystem":"body-relative","mode":"alternating"},"revision":"아랫배 단독 자극 표기를 삭제하고 복직근 전체를 안정 역할로 분리. 힙플렉서 집합 ID 유지.","sourceIds":["B","C","D"],"evidenceStatus":"conditional_or_indirect","uncertainty":"서서 하는 기본형의 직접 교육자료 미확인; 행잉 니 레이즈와 다름"},
 {"id":"squat","name":"스쿼트","tool":"body","primary":["Gluteus_Maximus","Vastus_Lateralis","Vastus_Medialis","Rectus_Femoris","Vastus_Intermedius"],"secondary":["Adductors"],"guide":"엉덩이와 무릎을 함께 굽혀 앉았다가 발로 바닥을 밀며 일어섭니다.","clip":"Squat","englishName":"Bodyweight Squat","equipment":"맨몸","stabilizers":["Erector_Spinae","Rectus_Upper","Rectus_Lower","Transversus_Abdominis","Gluteus_Medius","Gastrocnemius","Soleus"],"unmappedMuscles":[],"startPosition":"발을 편한 너비로 두고 발끝을 자연스럽게 약간 바깥으로 향한다.","steps":["엉덩이와 무릎을 함께 굽혀 앉는다.","뒤꿈치를 포함한 발 전체로 지지하며 편안한 깊이까지 간다.","바닥을 밀며 엉덩이와 무릎을 펴 일어난다."],"breathing":"내려갈 때 들이쉬고 올라올 때 내쉰다.","correctForm":["무릎은 발끝과 대체로 같은 방향으로 움직인다.","개인 체형에 맞게 상체가 자연스럽게 기울 수 있다."],"commonMistakes":["무릎 안쪽 붕괴","뒤꿈치 들림","통제 없이 주저앉기"],"precautions":["통증 없는 깊이부터 시작. 필요하면 의자 스쿼트 변형을 사용한다."],"trajectory":{"description":"골반은 아래·뒤로 이동, 무릎은 앞쪽으로 자연스럽게 이동. 상승은 역방향.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"척추기립근·종아리 안정 역할 분리, 내전근(특히 대내전근 일부)은 보조. 무릎이 발끝을 넘으면 무조건 오류라는 규칙 금지.","sourceIds":["B","C","D","N","ACE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"abduction","name":"힙 어브덕션","tool":"machine","primary":["Gluteus_Medius","Gluteus_Minimus"],"secondary":["Gluteus_Maximus"],"guide":"앉아서 두 무릎을 양옆으로 벌린 뒤 천천히 모읍니다.","clip":"Abduction","englishName":"Seated Machine Hip Abduction","equipment":"힙 어브덕션 머신","stabilizers":[],"unmappedMuscles":["대퇴근막장근"],"startPosition":"등과 골반을 좌석에 안정적으로 두고 바깥 허벅지에 패드를 맞춘다.","steps":["엉덩이 힘으로 양 무릎을 옆으로 벌린다.","무리하지 않는 끝에서 멈춘다.","패드를 천천히 모아 시작점으로 돌아온다."],"breathing":"벌릴 때 내쉬고 모을 때 들이쉰다.","correctForm":["골반이 들리지 않도록 한다.","상체 각도를 일정하게 유지한다."],"commonMistakes":["상체 반동","중량판 충돌","무릎을 강하게 비틀기"],"precautions":["기구 크기에 맞게 패드와 시작 위치를 조절한다."],"trajectory":{"description":"고관절 벌림; 좌우 허벅지가 각각 바깥으로 회전하는 호.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"중둔·소둔 유지, 대둔근 일부 보조 추정. 대퇴근막장근은 미등록.","sourceIds":["C","D","ACE"],"evidenceStatus":"conditional_or_indirect","uncertainty":"기구 모델/몸통 각도별 근육 비율 미검증"},
 {"id":"leg-curl","name":"레그 컬","tool":"machine","primary":["Biceps_Femoris","Semitendinosus","Semimembranosus"],"secondary":["Gastrocnemius"],"guide":"무릎을 구부려 뒤꿈치를 몸 쪽으로 당겼다가 되돌립니다.","clip":"Leg_Curl","englishName":"Machine Leg Curl","equipment":"레그 컬 머신; 앉은형 또는 누운형 확인 필요","stabilizers":[],"unmappedMuscles":["박근","봉공근"],"startPosition":"기구의 무릎 회전축에 무릎을 맞추고 아래쪽 종아리에 패드를 둔다. 앉은형은 허벅지 고정 패드를 맞춘다.","steps":["엉덩이와 몸통을 지지한다.","무릎을 굽혀 뒤꿈치를 몸 쪽으로 이동시킨다.","천천히 무릎을 펴 시작점으로 돌아온다."],"breathing":"굽힐 때 내쉬고 펼 때 들이쉰다.","correctForm":["기구 회전축과 무릎을 맞춘다.","골반이 좌석이나 벤치에서 들리지 않는다."],"commonMistakes":["허리 과신전","몸통 반동","패드 위치 부정확"],"precautions":["무릎과 뒤쪽 허벅지에 통증이 없는 범위에서 실시한다."],"trajectory":{"description":"무릎 굽힘 축을 중심으로 종아리 원호. 앉은형은 발이 아래·뒤로, 엎드린형은 위·엉덩이 쪽으로 이동.","coordinateSystem":"body-relative","mode":"variant-dependent"},"revision":"주동근 및 비복근 유지. 앉은형/엎드린형 방향이 달라 실제 클립 확인 전 화살표 확정 금지.","sourceIds":["C","D","LC"],"evidenceStatus":"conditional_or_indirect","uncertainty":"기구 형태 미확인, 방향 조건부"},
 {"id":"calf","name":"스탠딩 카프 레이즈","tool":"body","primary":["Gastrocnemius","Soleus"],"secondary":[],"guide":"서서 양쪽 뒤꿈치를 들어 올렸다가 내립니다.","clip":"Calf_Raise","englishName":"Standing Calf Raise","equipment":"맨몸, 필요 시 균형 지지대","stabilizers":[],"unmappedMuscles":[],"startPosition":"발을 골반 너비로 두고 발 전체를 바닥에 둔다. 무릎은 자연스럽게 편다.","steps":["발 앞쪽을 바닥에 두고 뒤꿈치를 들어 올린다.","균형을 유지하며 잠깐 멈춘다.","뒤꿈치를 천천히 바닥으로 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["발목이 안팎으로 무너지지 않도록 한다.","무릎을 크게 구부리지 않는다."],"commonMistakes":["반동","발목 바깥/안쪽으로 치우침","빠르게 떨어지기"],"precautions":["균형이 불안하면 지지대를 잡는다. 아킬레스건 통증 시 중단한다."],"trajectory":{"description":"발목 발바닥굽힘; 뒤꿈치와 몸통이 위쪽으로 이동(발 앞부분 고정).","coordinateSystem":"body-relative","mode":"repeat"},"revision":"비복근·가자미근 유지. 무릎 편 자세는 비복근에 유리하지만 가자미근도 작용.","sourceIds":["C","D","CA","AA","CE"],"evidenceStatus":"education_and_anatomy_synthesis","uncertainty":"개별 근육 활성 강도 및 클립 일치 여부는 직접 검증하지 않음."},
 {"id":"tibialis","name":"토 레이즈","tool":"body","primary":["Tibialis_Anterior"],"secondary":[],"guide":"뒤꿈치를 바닥에 둔 채 발 앞부분을 들어 올렸다가 내립니다.","clip":"Toe_Raise","englishName":"Standing Toe Raise (Tibialis Raise)","equipment":"맨몸, 필요 시 벽/지지대","stabilizers":[],"unmappedMuscles":["장무지신근","장지신근"],"startPosition":"뒤꿈치를 바닥에 놓고 발을 평행하게 둔다. 필요하면 벽이나 지지대를 잡는다.","steps":["뒤꿈치는 고정하고 발 앞부분 전체를 정강이 쪽으로 든다.","잠깐 멈춘다.","천천히 발 앞부분을 바닥에 내린다."],"breathing":"올릴 때 내쉬고 내릴 때 들이쉰다.","correctForm":["발가락만 펴는 대신 발목에서 움직인다.","상체를 흔들지 않는다."],"commonMistakes":["뒤꿈치 들기","발가락만 들어 올리기","반동"],"precautions":["정강이·발목에 통증이 있으면 멈춘다."],"trajectory":{"description":"발목 발등굽힘; 발 앞부분이 발목 중심으로 위쪽 원호, 뒤꿈치 고정.","coordinateSystem":"body-relative","mode":"repeat"},"revision":"전경골근 유지. 발가락 폄근 등 미등록 보조 가능, calf와 반대 방향.","sourceIds":["C","D","AA"],"evidenceStatus":"conditional_or_indirect","uncertainty":"직접 일치하는 맨몸 변형 근거 미확인"}
];
export const byId=new Map(exercises.map(x=>[x.id,x]));
export const forRegions=keys=>exercises.filter(x=>[...x.primary,...x.secondary].some(k=>keys.includes(k))).sort((a,b)=>Number(b.primary.some(k=>keys.includes(k)))-Number(a.primary.some(k=>keys.includes(k))));
export const forTool=id=>exercises.filter(e=>e.tool===id);
