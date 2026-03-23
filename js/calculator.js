// MedOS Core Calculation Engine

const FREQUENCY_WEIGHTS = {
  'very_low': 0.2,
  'low': 0.4,
  'normal': 0.6,
  'high': 0.8,
  'very_high': 1.0
};

const FREQUENCY_LABELS = {
  'very_low': '매우 낮음',
  'low': '낮음',
  'normal': '보통',
  'high': '높음',
  'very_high': '매우 높음'
};

function calculateEquipmentMetrics(equipment) {
  const usageCount = equipment.pricePerSession > 0
    ? equipment.monthlyRevenue / equipment.pricePerSession
    : 0;

  const frequencyWeight = FREQUENCY_WEIGHTS[equipment.frequency] || 0.6;
  const utilization = usageCount * frequencyWeight;
  const roi = equipment.purchasePrice > 0
    ? (equipment.monthlyRevenue * 12) / equipment.purchasePrice
    : 0;

  const equipmentAge = new Date().getFullYear() - equipment.purchaseYear;
  const status = evaluateStatus(utilization, roi);
  const recommendations = generateRecommendations(status, utilization, roi, equipmentAge, equipment);

  return {
    ...equipment,
    usageCount: Math.round(usageCount * 10) / 10,
    frequencyWeight,
    utilization: Math.round(utilization * 100) / 100,
    roi: Math.round(roi * 100) / 100,
    equipmentAge,
    status,
    recommendations
  };
}

function evaluateStatus(utilization, roi) {
  if (utilization < 10 && roi < 0.5) return 'UNDERUTILIZED';
  if (roi >= 1.5 && utilization >= 20) return 'HIGH_PERFORMING';
  if (roi >= 1.0 && utilization >= 15) return 'HIGH_PERFORMING';
  if (utilization < 15 || roi < 0.8) return 'UNDERUTILIZED';
  return 'STABLE';
}

const STATUS_INFO = {
  'UNDERUTILIZED': { label: '저활용', color: '#EF4444', bgColor: '#FEF2F2', icon: '⚠' },
  'STABLE': { label: '안정', color: '#F59E0B', bgColor: '#FFFBEB', icon: '✓' },
  'HIGH_PERFORMING': { label: '고성과', color: '#10B981', bgColor: '#ECFDF5', icon: '★' }
};

function generateRecommendations(status, utilization, roi, age, equipment) {
  const recs = [];

  if (status === 'UNDERUTILIZED') {
    recs.push({
      action: '환자 교육 콘텐츠 제작',
      detail: `현재 월 사용 횟수가 약 ${Math.round(utilization)}회로 낮습니다. 환자 대상 시술 효과 안내 자료를 제작하여 인지도를 높이세요.`,
      type: 'marketing',
      priority: 'high'
    });
    if (roi < 0.3) {
      recs.push({
        action: '매각 검토',
        detail: `연간 ROI가 ${(roi * 100).toFixed(0)}%로 매우 낮습니다. 중고 장비 시장을 통한 매각을 검토하세요. 예상 회수 금액: ${formatCurrency(equipment.purchasePrice * 0.3)}`,
        type: 'sell',
        priority: 'high'
      });
    }
    recs.push({
      action: '가격 전략 조정',
      detail: `시술 1회 가격(${formatCurrency(equipment.pricePerSession)})을 10~20% 할인한 패키지 상품을 구성해보세요.`,
      type: 'pricing',
      priority: 'medium'
    });
    if (age >= 5) {
      recs.push({
        action: '장비 업그레이드 검토',
        detail: `${age}년된 장비입니다. 최신 모델로 교체 시 시술 효율과 환자 만족도가 개선될 수 있습니다.`,
        type: 'upgrade',
        priority: 'medium'
      });
    }
  }

  if (status === 'STABLE') {
    recs.push({
      action: '운영 최적화',
      detail: `안정적인 활용도를 보이고 있습니다. 시술 시간 단축이나 예약 최적화로 일 처리량을 15~20% 늘릴 수 있습니다.`,
      type: 'optimize',
      priority: 'medium'
    });
    recs.push({
      action: '마케팅 강화',
      detail: `SNS, 블로그 후기를 활용한 온라인 마케팅으로 월 매출 ${formatCurrency(equipment.monthlyRevenue * 0.2)} 추가 확보가 가능합니다.`,
      type: 'marketing',
      priority: 'medium'
    });
    if (roi > 1.0) {
      recs.push({
        action: '시술 다각화',
        detail: `해당 장비로 가능한 추가 시술 메뉴를 개발하여 매출원을 다양화하세요.`,
        type: 'expand',
        priority: 'low'
      });
    }
  }

  if (status === 'HIGH_PERFORMING') {
    recs.push({
      action: '장비 추가 도입 추천',
      detail: `ROI ${(roi * 100).toFixed(0)}%의 고성과 장비입니다. 동일 장비 추가 도입 시 연간 ${formatCurrency(equipment.monthlyRevenue * 12 * 0.7)} 추가 매출이 예상됩니다.`,
      type: 'purchase',
      priority: 'high'
    });
    recs.push({
      action: '확장 전략 수립',
      detail: `분원 개설 또는 파트너 클리닉 제휴를 통해 해당 장비 기반 진료를 확장하세요.`,
      type: 'expand',
      priority: 'medium'
    });
    recs.push({
      action: '프리미엄 시술 개발',
      detail: `고급 시술 옵션을 추가하여 시술 단가를 높이세요. 현재 단가 대비 30~50% 프리미엄 가능합니다.`,
      type: 'pricing',
      priority: 'medium'
    });
  }

  return recs;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(amount);
}

function generateExecutiveSummary(equipmentList) {
  const metrics = equipmentList.map(e => calculateEquipmentMetrics(e));
  const totalRevenue = metrics.reduce((s, m) => s + m.monthlyRevenue, 0);
  const totalInvestment = metrics.reduce((s, m) => s + m.purchasePrice, 0);
  const avgRoi = metrics.length > 0 ? metrics.reduce((s, m) => s + m.roi, 0) / metrics.length : 0;
  const underutilized = metrics.filter(m => m.status === 'UNDERUTILIZED').length;
  const stable = metrics.filter(m => m.status === 'STABLE').length;
  const highPerforming = metrics.filter(m => m.status === 'HIGH_PERFORMING').length;

  return {
    metrics,
    totalRevenue,
    totalInvestment,
    avgRoi,
    statusCounts: { underutilized, stable, highPerforming },
    totalEquipment: metrics.length,
    annualRevenue: totalRevenue * 12,
    overallRoi: totalInvestment > 0 ? (totalRevenue * 12) / totalInvestment : 0
  };
}
