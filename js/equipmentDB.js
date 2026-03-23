// MedOS Equipment Database
// Simulated DB of medical equipment by department/category

const DEPARTMENTS = [
  { id: 'dermatology', name: '피부과', icon: '🧴' },
  { id: 'plastic_surgery', name: '성형외과', icon: '💉' },
  { id: 'orthopedics', name: '정형외과', icon: '🦴' },
  { id: 'ophthalmology', name: '안과', icon: '👁' },
  { id: 'dentistry', name: '치과', icon: '🦷' },
  { id: 'obgyn', name: '산부인과', icon: '🤰' },
  { id: 'internal', name: '내과', icon: '🫀' },
  { id: 'rehabilitation', name: '재활의학과', icon: '🏃' },
  { id: 'urology', name: '비뇨기과', icon: '🏥' },
  { id: 'ent', name: '이비인후과', icon: '👂' },
  { id: 'general', name: '공통/범용', icon: '⚕' }
];

const EQUIPMENT_CATEGORIES = {
  dermatology: [
    { id: 'laser', name: '레이저 장비' },
    { id: 'skin_analysis', name: '피부 분석 장비' },
    { id: 'lifting', name: '리프팅 장비' },
    { id: 'body_contouring', name: '바디 컨투어링' },
    { id: 'injection', name: '주사/주입 장비' }
  ],
  plastic_surgery: [
    { id: 'laser', name: '레이저 장비' },
    { id: 'lifting', name: '리프팅 장비' },
    { id: 'liposuction', name: '지방흡입 장비' },
    { id: 'filler_injection', name: '필러/보톡스 장비' },
    { id: 'surgical', name: '수술 장비' }
  ],
  orthopedics: [
    { id: 'shockwave', name: '충격파 치료기' },
    { id: 'rehabilitation_equip', name: '재활 장비' },
    { id: 'imaging', name: '영상 진단 장비' },
    { id: 'surgical_ortho', name: '수술 장비' },
    { id: 'physical_therapy', name: '물리치료 장비' }
  ],
  ophthalmology: [
    { id: 'laser_eye', name: '레이저 수술 장비' },
    { id: 'diagnostic_eye', name: '안과 진단 장비' },
    { id: 'surgical_eye', name: '안과 수술 장비' }
  ],
  dentistry: [
    { id: 'dental_laser', name: '치과 레이저' },
    { id: 'dental_imaging', name: '치과 영상 장비' },
    { id: 'dental_surgical', name: '치과 수술 장비' },
    { id: 'dental_general', name: '일반 치과 장비' }
  ],
  obgyn: [
    { id: 'ultrasound_ob', name: '초음파 장비' },
    { id: 'laser_ob', name: '레이저 치료기' },
    { id: 'diagnostic_ob', name: '진단 장비' }
  ],
  internal: [
    { id: 'endoscopy', name: '내시경 장비' },
    { id: 'ultrasound_int', name: '초음파 장비' },
    { id: 'cardiac', name: '심장 관련 장비' },
    { id: 'diagnostic_int', name: '진단 장비' }
  ],
  rehabilitation: [
    { id: 'electro_therapy', name: '전기치료 장비' },
    { id: 'exercise_equip', name: '운동치료 장비' },
    { id: 'shockwave_rehab', name: '충격파 치료기' },
    { id: 'laser_rehab', name: '레이저 치료기' }
  ],
  urology: [
    { id: 'laser_uro', name: '레이저 장비' },
    { id: 'diagnostic_uro', name: '진단 장비' },
    { id: 'surgical_uro', name: '수술 장비' }
  ],
  ent: [
    { id: 'endoscope_ent', name: '내시경 장비' },
    { id: 'surgical_ent', name: '수술 장비' },
    { id: 'diagnostic_ent', name: '진단 장비' }
  ],
  general: [
    { id: 'body_composition', name: '체성분 분석' },
    { id: 'sterilization', name: '소독/멸균 장비' },
    { id: 'patient_monitor', name: '환자 모니터링' },
    { id: 'general_imaging', name: '범용 영상 장비' }
  ]
};

const EQUIPMENT_DB = [
  // ── 피부과 / 성형외과 레이저 ──
  { id: 'db-001', name: 'IPL 레이저', category: 'laser', departments: ['dermatology','plastic_surgery'], manufacturer: 'Lumenis', model: 'M22', avgPrice: 45000000, description: '색소/혈관 치료용 IPL 시스템' },
  { id: 'db-002', name: 'Nd:YAG 레이저', category: 'laser', departments: ['dermatology','plastic_surgery'], manufacturer: 'Cutera', model: 'Excel V+', avgPrice: 60000000, description: '혈관 병변 및 색소 치료' },
  { id: 'db-003', name: 'CO2 프랙셔널 레이저', category: 'laser', departments: ['dermatology','plastic_surgery'], manufacturer: 'DEKA', model: 'SmartXide Touch', avgPrice: 55000000, description: '흉터/주름 개선용 프랙셔널 레이저' },
  { id: 'db-004', name: '알렉산드라이트 레이저', category: 'laser', departments: ['dermatology'], manufacturer: 'Candela', model: 'GentleMax Pro', avgPrice: 70000000, description: '제모 및 색소 치료' },
  { id: 'db-005', name: '피코초 레이저', category: 'laser', departments: ['dermatology','plastic_surgery'], manufacturer: 'Cynosure', model: 'PicoSure', avgPrice: 90000000, description: '문신 제거 및 피부 재생' },
  { id: 'db-006', name: '다이오드 레이저', category: 'laser', departments: ['dermatology'], manufacturer: 'Alma Lasers', model: 'Soprano Titanium', avgPrice: 50000000, description: '무통 제모 레이저' },
  { id: 'db-007', name: '어븀야그 레이저', category: 'laser', departments: ['dermatology','plastic_surgery'], manufacturer: 'Sciton', model: 'Joule', avgPrice: 65000000, description: '피부 리서피싱 및 절제' },
  { id: 'db-008', name: 'Q-스위치 레이저', category: 'laser', departments: ['dermatology'], manufacturer: 'Lutronic', model: 'Spectra XT', avgPrice: 40000000, description: '색소 질환 치료' },
  { id: 'db-009', name: '엑시머 레이저', category: 'laser', departments: ['dermatology'], manufacturer: 'Pharos', model: 'EX-308', avgPrice: 35000000, description: '백반증/건선 치료' },
  { id: 'db-010', name: 'RF 마이크로니들', category: 'laser', departments: ['dermatology','plastic_surgery'], manufacturer: 'Lutronic', model: 'Infini', avgPrice: 38000000, description: '주름 개선 및 피부 탄력' },

  // ── 리프팅 ──
  { id: 'db-011', name: 'HIFU 울트라포머', category: 'lifting', departments: ['dermatology','plastic_surgery'], manufacturer: 'Classys', model: 'Ultraformer MPT', avgPrice: 80000000, description: '고강도 초음파 리프팅' },
  { id: 'db-012', name: '울쎄라', category: 'lifting', departments: ['dermatology','plastic_surgery'], manufacturer: 'Merz', model: 'Ulthera', avgPrice: 120000000, description: 'FDA 승인 초음파 리프팅' },
  { id: 'db-013', name: '써마지', category: 'lifting', departments: ['dermatology','plastic_surgery'], manufacturer: 'Solta Medical', model: 'Thermage FLX', avgPrice: 95000000, description: 'RF 기반 피부 타이트닝' },
  { id: 'db-014', name: '슈링크', category: 'lifting', departments: ['dermatology','plastic_surgery'], manufacturer: 'Classys', model: 'Shurink Universe', avgPrice: 60000000, description: 'HIFU 리프팅 시스템' },
  { id: 'db-015', name: '올리지오', category: 'lifting', departments: ['dermatology','plastic_surgery'], manufacturer: 'Solta Medical', model: 'Oligio', avgPrice: 85000000, description: '모노폴라 RF 리프팅' },

  // ── 바디 컨투어링 ──
  { id: 'db-016', name: '쿨스컬프팅', category: 'body_contouring', departments: ['dermatology','plastic_surgery'], manufacturer: 'Allergan', model: 'CoolSculpting Elite', avgPrice: 70000000, description: '냉각 지방 분해' },
  { id: 'db-017', name: '바디 타이트', category: 'body_contouring', departments: ['plastic_surgery'], manufacturer: 'InMode', model: 'BodyTite', avgPrice: 55000000, description: 'RF 지방분해 및 타이트닝' },
  { id: 'db-018', name: '엠스컬프트', category: 'body_contouring', departments: ['dermatology','plastic_surgery'], manufacturer: 'BTL', model: 'Emsculpt NEO', avgPrice: 90000000, description: '근육 강화 및 지방 감소' },

  // ── 피부 분석 ──
  { id: 'db-019', name: '피부 분석기 (VISIA)', category: 'skin_analysis', departments: ['dermatology'], manufacturer: 'Canfield', model: 'VISIA', avgPrice: 25000000, description: '자외선/가시광선 피부 분석' },
  { id: 'db-020', name: '더모스코피', category: 'skin_analysis', departments: ['dermatology'], manufacturer: 'FotoFinder', model: 'Dermoscope', avgPrice: 8000000, description: '피부 병변 확대 진단' },

  // ── 정형외과 ──
  { id: 'db-021', name: '체외충격파 치료기', category: 'shockwave', departments: ['orthopedics','rehabilitation'], manufacturer: 'Storz Medical', model: 'Duolith SD1', avgPrice: 35000000, description: '근골격계 통증 치료' },
  { id: 'db-022', name: '집중형 충격파', category: 'shockwave', departments: ['orthopedics','rehabilitation'], manufacturer: 'Dornier', model: 'Aries 2', avgPrice: 40000000, description: '집중형 체외충격파' },
  { id: 'db-023', name: 'C-ARM', category: 'imaging', departments: ['orthopedics'], manufacturer: 'GE Healthcare', model: 'OEC One', avgPrice: 150000000, description: '수술 중 실시간 영상' },
  { id: 'db-024', name: 'DR X-ray', category: 'imaging', departments: ['orthopedics','internal'], manufacturer: 'Samsung', model: 'GC85A', avgPrice: 120000000, description: '디지털 X선 촬영' },
  { id: 'db-025', name: 'MRI', category: 'imaging', departments: ['orthopedics'], manufacturer: 'Siemens', model: 'MAGNETOM Sola', avgPrice: 2000000000, description: '자기공명영상 장비' },
  { id: 'db-026', name: 'CT', category: 'imaging', departments: ['orthopedics','internal'], manufacturer: 'Canon Medical', model: 'Aquilion ONE', avgPrice: 1500000000, description: '전산화 단층촬영' },
  { id: 'db-027', name: '골밀도 측정기 (DEXA)', category: 'imaging', departments: ['orthopedics'], manufacturer: 'Hologic', model: 'Horizon DXA', avgPrice: 80000000, description: '골밀도 측정' },

  // ── 안과 ──
  { id: 'db-028', name: '엑시머 레이저 (라식/라섹)', category: 'laser_eye', departments: ['ophthalmology'], manufacturer: 'Alcon', model: 'EX500', avgPrice: 500000000, description: '시력교정 수술용' },
  { id: 'db-029', name: '펨토초 레이저', category: 'laser_eye', departments: ['ophthalmology'], manufacturer: 'Zeiss', model: 'VisuMax 800', avgPrice: 800000000, description: '스마일라식 수술용' },
  { id: 'db-030', name: 'OCT (광학 단층촬영)', category: 'diagnostic_eye', departments: ['ophthalmology'], manufacturer: 'Zeiss', model: 'Cirrus 6000', avgPrice: 80000000, description: '망막/시신경 정밀 진단' },
  { id: 'db-031', name: '자동 굴절검사기', category: 'diagnostic_eye', departments: ['ophthalmology'], manufacturer: 'Topcon', model: 'KR-1', avgPrice: 15000000, description: '시력 굴절 측정' },

  // ── 치과 ──
  { id: 'db-032', name: '치과용 CT (CBCT)', category: 'dental_imaging', departments: ['dentistry'], manufacturer: 'Vatech', model: 'PaX-i3D', avgPrice: 80000000, description: '3D 구강 CT 촬영' },
  { id: 'db-033', name: '파노라마 X-ray', category: 'dental_imaging', departments: ['dentistry'], manufacturer: 'Vatech', model: 'PaX-i', avgPrice: 30000000, description: '파노라마 방사선 촬영' },
  { id: 'db-034', name: '구강 스캐너', category: 'dental_general', departments: ['dentistry'], manufacturer: '3Shape', model: 'TRIOS 5', avgPrice: 35000000, description: '디지털 치아 스캐닝' },
  { id: 'db-035', name: '임플란트 수술 장비', category: 'dental_surgical', departments: ['dentistry'], manufacturer: 'NSK', model: 'Surgic Pro2', avgPrice: 15000000, description: '임플란트 식립용' },
  { id: 'db-036', name: '치과 레이저', category: 'dental_laser', departments: ['dentistry'], manufacturer: 'Biolase', model: 'Waterlase', avgPrice: 40000000, description: '연조직/경조직 레이저' },

  // ── 산부인과 ──
  { id: 'db-037', name: '3D/4D 초음파', category: 'ultrasound_ob', departments: ['obgyn'], manufacturer: 'Samsung', model: 'HERA W10', avgPrice: 120000000, description: '산과/부인과 정밀 초음파' },
  { id: 'db-038', name: '질식 초음파', category: 'ultrasound_ob', departments: ['obgyn'], manufacturer: 'GE Healthcare', model: 'Voluson E10', avgPrice: 90000000, description: '부인과 진단 초음파' },
  { id: 'db-039', name: '여성 레이저 (모나리자터치)', category: 'laser_ob', departments: ['obgyn'], manufacturer: 'DEKA', model: 'MonaLisa Touch', avgPrice: 45000000, description: '여성 건강 레이저 치료' },

  // ── 내과 ──
  { id: 'db-040', name: '위내시경', category: 'endoscopy', departments: ['internal'], manufacturer: 'Olympus', model: 'EVIS X1', avgPrice: 80000000, description: '상부 소화기 내시경' },
  { id: 'db-041', name: '대장내시경', category: 'endoscopy', departments: ['internal'], manufacturer: 'Olympus', model: 'CF-HQ290', avgPrice: 60000000, description: '하부 소화기 내시경' },
  { id: 'db-042', name: '복부 초음파', category: 'ultrasound_int', departments: ['internal'], manufacturer: 'GE Healthcare', model: 'LOGIQ E10', avgPrice: 70000000, description: '복부 장기 진단' },
  { id: 'db-043', name: '심전도 (ECG)', category: 'cardiac', departments: ['internal'], manufacturer: 'GE Healthcare', model: 'MAC 2000', avgPrice: 8000000, description: '심장 전기 활동 측정' },
  { id: 'db-044', name: '심장 초음파', category: 'cardiac', departments: ['internal'], manufacturer: 'Philips', model: 'EPIQ CVx', avgPrice: 200000000, description: '심장 구조/기능 진단' },
  { id: 'db-045', name: '동맥경화 측정기', category: 'diagnostic_int', departments: ['internal'], manufacturer: 'Omron', model: 'VP-1000', avgPrice: 15000000, description: '혈관 탄성도 측정' },

  // ── 재활의학과 ──
  { id: 'db-046', name: '간섭파 치료기 (ICT)', category: 'electro_therapy', departments: ['rehabilitation'], manufacturer: 'BTL', model: 'BTL-4000', avgPrice: 5000000, description: '간섭파 전기자극 치료' },
  { id: 'db-047', name: '초음파 치료기', category: 'electro_therapy', departments: ['rehabilitation'], manufacturer: 'Chattanooga', model: 'Intelect Mobile 2', avgPrice: 4000000, description: '초음파 물리치료' },
  { id: 'db-048', name: '경피신경전기자극(TENS)', category: 'electro_therapy', departments: ['rehabilitation'], manufacturer: 'Zynex Medical', model: 'NexWave', avgPrice: 2000000, description: '통증 관리 전기자극' },
  { id: 'db-049', name: '도수치료 테이블', category: 'exercise_equip', departments: ['rehabilitation'], manufacturer: 'Chattanooga', model: 'Galaxy', avgPrice: 5000000, description: '도수치료용 전동 테이블' },
  { id: 'db-050', name: '레이저 치료기 (LLLT)', category: 'laser_rehab', departments: ['rehabilitation'], manufacturer: 'K-Laser', model: 'Cube 4', avgPrice: 12000000, description: '저출력 레이저 치료' },

  // ── 비뇨기과 ──
  { id: 'db-051', name: '홀뮴 레이저', category: 'laser_uro', departments: ['urology'], manufacturer: 'Lumenis', model: 'Pulse 120H', avgPrice: 200000000, description: '전립선/결석 레이저 수술' },
  { id: 'db-052', name: '요역동학 검사기', category: 'diagnostic_uro', departments: ['urology'], manufacturer: 'Laborie', model: 'Goby', avgPrice: 30000000, description: '방광 기능 검사' },

  // ── 이비인후과 ──
  { id: 'db-053', name: '비인두 내시경', category: 'endoscope_ent', departments: ['ent'], manufacturer: 'Karl Storz', model: 'IMAGE1 S', avgPrice: 40000000, description: '이비인후과 내시경' },
  { id: 'db-054', name: '청력 검사기', category: 'diagnostic_ent', departments: ['ent'], manufacturer: 'Interacoustics', model: 'Equinox 2.0', avgPrice: 15000000, description: '순음/어음 청력 검사' },
  { id: 'db-055', name: '수면다원검사기', category: 'diagnostic_ent', departments: ['ent'], manufacturer: 'Nox Medical', model: 'Nox T3s', avgPrice: 20000000, description: '수면무호흡 진단' },

  // ── 공통 ──
  { id: 'db-056', name: '인바디 (체성분분석기)', category: 'body_composition', departments: ['general','internal','rehabilitation'], manufacturer: 'InBody', model: 'BWA 2.0', avgPrice: 12000000, description: '체성분 정밀 분석' },
  { id: 'db-057', name: '혈압/체온 자동측정기', category: 'patient_monitor', departments: ['general'], manufacturer: 'Omron', model: 'HBP-1120', avgPrice: 3000000, description: '환자 바이탈 자동 측정' },
  { id: 'db-058', name: '고압멸균기 (오토클레이브)', category: 'sterilization', departments: ['general'], manufacturer: 'Tuttnauer', model: 'Elara 11', avgPrice: 8000000, description: '의료기기 고압증기멸균' },
  { id: 'db-059', name: 'AED (자동심장충격기)', category: 'patient_monitor', departments: ['general'], manufacturer: 'Philips', model: 'HeartStart FRx', avgPrice: 3000000, description: '응급 심장충격 장비' },
  { id: 'db-060', name: '환자 모니터', category: 'patient_monitor', departments: ['general'], manufacturer: 'Mindray', model: 'BeneVision N1', avgPrice: 10000000, description: '다중 생체신호 모니터링' }
];

// ── DB Query Functions ──

function getEquipmentByDepartment(deptId) {
  return EQUIPMENT_DB.filter(e => e.departments.includes(deptId));
}

function getEquipmentByCategory(categoryId) {
  return EQUIPMENT_DB.filter(e => e.category === categoryId);
}

function getCategoriesForDepartment(deptId) {
  return EQUIPMENT_CATEGORIES[deptId] || [];
}

function searchEquipmentDB(query) {
  const q = query.toLowerCase();
  return EQUIPMENT_DB.filter(e =>
    e.name.toLowerCase().includes(q) ||
    e.manufacturer.toLowerCase().includes(q) ||
    e.model.toLowerCase().includes(q) ||
    e.description.toLowerCase().includes(q)
  );
}

function getEquipmentById(dbId) {
  return EQUIPMENT_DB.find(e => e.id === dbId);
}

function getDepartmentById(deptId) {
  return DEPARTMENTS.find(d => d.id === deptId);
}
