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
const entry=(id,name,tool,primary,secondary,guide,clip=null)=>({
 id,name,tool,primary:primary.split(' '),secondary:secondary?secondary.split(' '):[],guide,clip
});
export const exercises=[
 entry('db-press','덤벨 숄더프레스','dumbbell','Deltoid_Anterior Deltoid_Lateral','Triceps_Lateral Triceps_Long Trapezius_Upper','어깨 높이에서 두 덤벨을 위로 밀었다가 천천히 내리는 동작입니다.','Shoulder_Press'),
 entry('db-lateral','덤벨 레터럴 레이즈','dumbbell','Deltoid_Lateral','Deltoid_Anterior Trapezius_Upper','양옆으로 팔을 들어 올린 뒤 시작 위치로 돌아옵니다.','Lateral_Raise'),
 entry('db-reverse','벤트오버 레터럴 레이즈','dumbbell','Deltoid_Posterior','Trapezius_Middle Trapezius_Lower Rhomboids','상체를 앞으로 기울인 자세에서 양팔을 옆으로 벌렸다가 내립니다.','Bent_Over_Raise'),
 entry('db-front','덤벨 프런트 레이즈','dumbbell','Deltoid_Anterior','Pectoralis_Upper','허벅지 앞에서 덤벨을 어깨 높이까지 들어 올린 뒤 천천히 내립니다.','Front_Raise'),
 entry('face-pull','페이스 풀','cable','Deltoid_Posterior Trapezius_Middle','Rhomboids','로프의 양끝을 벌리며 얼굴 쪽으로 당겼다가 되돌립니다.','Face_Pull'),
 entry('push-up','푸시업','body','Pectoralis_Middle Pectoralis_Lower','Triceps_Lateral Triceps_Medial Deltoid_Anterior Serratus_Anterior','몸을 곧게 유지하며 팔꿈치를 굽혔다가 바닥을 밀어 올라옵니다.','Push_Up'),
 entry('incline-db','인클라인 덤벨 프레스','dumbbell','Pectoralis_Upper','Deltoid_Anterior Triceps_Long','경사진 벤치에 등을 대고 덤벨을 위로 밀었다가 가슴 옆으로 내립니다.','Incline_Press'),
 entry('bench','벤치프레스','barbell','Pectoralis_Middle','Pectoralis_Upper Deltoid_Anterior Triceps_Lateral','벤치에 누워 바벨을 가슴 쪽으로 내렸다가 위로 밀어 올립니다.','Bench_Press'),
 entry('cable-fly','하이 투 로우 케이블 플라이','cable','Pectoralis_Lower','Pectoralis_Middle Deltoid_Anterior','높은 위치의 손잡이를 몸 앞쪽 아래로 모았다가 벌립니다.','Cable_Fly'),
 entry('pulldown','랫 풀다운','machine','Latissimus_Dorsi','Biceps_Long Biceps_Short Trapezius_Lower','머리 위 바를 가슴 위쪽으로 당긴 뒤 천천히 올립니다.','Lat_Pulldown'),
 entry('row','시티드 케이블 로우','cable','Latissimus_Dorsi Trapezius_Middle','Rhomboids Biceps_Short Deltoid_Posterior','앉은 상태에서 손잡이를 몸통 쪽으로 당겼다가 팔을 펴 줍니다.','Cable_Row'),
 entry('shrug','덤벨 슈러그','dumbbell','Trapezius_Upper','','덤벨을 양옆에 들고 어깨를 위로 올렸다가 내립니다.','Shrug'),
 entry('curl','덤벨 컬','dumbbell','Biceps_Long Biceps_Short','Brachialis Brachioradialis','손바닥을 위로 향한 채 팔꿈치를 구부려 덤벨을 올렸다가 내립니다.','Curl'),
 entry('hammer','해머 컬','dumbbell','Brachioradialis Brachialis','Biceps_Long Biceps_Short','양쪽 손바닥이 서로 마주 보도록 덤벨을 잡고 팔꿈치를 굽혔다가 폅니다.','Hammer_Curl'),
 entry('pushdown','케이블 푸시다운','cable','Triceps_Lateral Triceps_Medial Triceps_Long','','상완을 몸 옆에 두고 팔꿈치를 펴서 손잡이를 아래로 내린 뒤 되돌립니다.','Pushdown'),
 entry('wrist','리스트 컬','dumbbell','Forearm_Flexors','','전완을 받치고 손바닥을 위로 향해 손목을 굽혔다가 폅니다.','Wrist_Curl'),
 entry('reverse-wrist','리버스 리스트 컬','dumbbell','Forearm_Extensors','','전완을 받치고 손등을 위로 들어 올렸다가 천천히 내립니다.','Reverse_Wrist'),
 entry('crunch','크런치','body','Rectus_Upper Rectus_Lower','External_Oblique','누운 자세에서 어깨를 바닥에서 들며 몸통을 살짝 말았다가 돌아옵니다.','Crunch'),
 entry('side-plank','사이드 플랭크','body','External_Oblique Internal_Oblique','Quadratus_Lumborum Gluteus_Medius Transversus_Abdominis','옆으로 누워 아래팔로 몸을 지지하고 골반을 들어 올린 자세를 유지합니다.','Side_Plank'),
 entry('bird-dog','버드독','body','Erector_Spinae Multifidus','Gluteus_Maximus Transversus_Abdominis','네발 자세에서 한쪽 팔과 반대쪽 다리를 뻗었다가 제자리로 돌아옵니다.','Bird_Dog'),
 entry('knee-raise','니 레이즈','body','Hip_Flexors','Rectus_Lower','서 있는 자세에서 무릎을 번갈아 들어 올렸다가 내립니다.','Knee_Raise'),
 entry('squat','스쿼트','body','Gluteus_Maximus Vastus_Lateralis Vastus_Medialis Rectus_Femoris Vastus_Intermedius','Erector_Spinae Adductors Gastrocnemius','엉덩이와 무릎을 함께 굽혀 앉았다가 발로 바닥을 밀며 일어섭니다.','Squat'),
 entry('abduction','힙 어브덕션','machine','Gluteus_Medius Gluteus_Minimus','','앉아서 두 무릎을 양옆으로 벌린 뒤 천천히 모읍니다.','Abduction'),
 entry('leg-curl','레그 컬','machine','Biceps_Femoris Semitendinosus Semimembranosus','Gastrocnemius','무릎을 구부려 뒤꿈치를 몸 쪽으로 당겼다가 되돌립니다.','Leg_Curl'),
 entry('calf','스탠딩 카프 레이즈','body','Gastrocnemius Soleus','','서서 양쪽 뒤꿈치를 들어 올렸다가 내립니다.','Calf_Raise'),
 entry('tibialis','토 레이즈','body','Tibialis_Anterior','','뒤꿈치를 바닥에 둔 채 발 앞부분을 들어 올렸다가 내립니다.','Toe_Raise')
];
export const byId=new Map(exercises.map(x=>[x.id,x]));
export const forRegions=keys=>exercises.filter(x=>[...x.primary,...x.secondary].some(k=>keys.includes(k))).sort((a,b)=>Number(b.primary.some(k=>keys.includes(k)))-Number(a.primary.some(k=>keys.includes(k))));
export const forTool=id=>exercises.filter(e=>e.tool===id);
