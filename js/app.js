// MedOS Application Controller

let equipmentList = [];
let currentView = 'input';
let currentDeptFilter = null;
let chatInitialized = false;

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('medos_equipment');
  if (saved) {
    try { equipmentList = JSON.parse(saved); } catch(e) { equipmentList = []; }
  }
  renderEquipmentList();
  renderDeptFilterButtons();
  navigate('input');
});

function saveToStorage() {
  localStorage.setItem('medos_equipment', JSON.stringify(equipmentList));
}

// ── Navigation ──
function navigate(view) {
  currentView = view;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  const el = document.getElementById('view-' + view);
  const btn = document.getElementById('nav-' + view);
  if (el) { el.classList.add('active'); el.classList.add('animate-in'); }
  if (btn) btn.classList.add('active');

  if (view === 'ai' && !chatInitialized) {
    chatInitialized = true;
    setTimeout(() => CHATBOT.init(), 200);
  }
  if (view === 'dashboard') renderDashboard();
  if (view === 'report') renderReport();
  if (view === 'input') {
    renderEquipmentList();
    renderDeptFilterButtons();
    FLOORPLAN.init();
  }
}

// ── Department Filter Buttons ──
function renderDeptFilterButtons() {
  const container = document.getElementById('dept-filter-btns');
  if (!container) return;
  container.innerHTML = `
    <button class="chat-quick-btn ${!currentDeptFilter ? 'selected' : ''}" style="font-size:12px;" onclick="filterByDept(null)">전체</button>
    ${DEPARTMENTS.map(d => `
      <button class="chat-quick-btn ${currentDeptFilter === d.id ? 'selected' : ''}" style="font-size:12px;" onclick="filterByDept('${d.id}')">${d.icon} ${d.name}</button>
    `).join('')}
  `;

  // Also style the selected button
  container.querySelectorAll('.chat-quick-btn').forEach(btn => {
    if (btn.classList.contains('selected')) {
      btn.style.borderColor = 'var(--accent)';
      btn.style.background = 'var(--accent-bg)';
      btn.style.color = 'var(--accent)';
    }
  });
}

function filterByDept(deptId) {
  currentDeptFilter = deptId;
  renderDeptFilterButtons();

  const searchInput = document.getElementById('eq-search');
  if (searchInput && searchInput.value.trim()) {
    handleEquipmentSearch(searchInput.value);
  } else {
    showDeptEquipment(deptId);
  }
}

function showDeptEquipment(deptId) {
  const container = document.getElementById('eq-search-results');
  const list = document.getElementById('eq-results-list');
  const browse = document.getElementById('eq-category-browse');

  if (!deptId) {
    container.style.display = 'none';
    browse.style.display = 'block';
    browse.innerHTML = '<div style="font-size:13px;color:var(--gray-500);">진료과를 선택하면 해당 장비 목록이 표시됩니다. 또는 검색창에 장비명을 입력하세요.</div>';
    return;
  }

  const dept = getDepartmentById(deptId);
  const equipment = getEquipmentByDepartment(deptId);
  browse.style.display = 'none';
  container.style.display = 'block';

  if (equipment.length === 0) {
    list.innerHTML = '<div style="padding:20px;text-align:center;color:var(--gray-400);">해당 진료과의 장비가 없습니다.</div>';
    return;
  }

  // Group by category
  const cats = getCategoriesForDepartment(deptId);
  let html = '';
  cats.forEach(cat => {
    const catEquipment = equipment.filter(e => e.category === cat.id);
    if (catEquipment.length === 0) return;
    html += `<div style="font-size:12px;font-weight:600;color:var(--gray-500);margin:12px 0 6px;text-transform:uppercase;">${cat.name}</div>`;
    catEquipment.forEach(eq => {
      const alreadyAdded = equipmentList.some(e => e.dbId === eq.id);
      html += renderSearchResultItem(eq, alreadyAdded);
    });
  });

  list.innerHTML = html;
}

// ── Equipment Search ──
function handleEquipmentSearch(query) {
  const container = document.getElementById('eq-search-results');
  const list = document.getElementById('eq-results-list');
  const browse = document.getElementById('eq-category-browse');

  if (!query.trim()) {
    if (currentDeptFilter) {
      showDeptEquipment(currentDeptFilter);
    } else {
      container.style.display = 'none';
      browse.style.display = 'block';
    }
    return;
  }

  let results = searchEquipmentDB(query);
  if (currentDeptFilter) {
    results = results.filter(e => e.departments.includes(currentDeptFilter));
  }

  browse.style.display = 'none';
  container.style.display = 'block';

  if (results.length === 0) {
    list.innerHTML = `
      <div style="padding:24px;text-align:center;color:var(--gray-400);">
        "${query}"에 대한 검색 결과가 없습니다.<br>
        <button class="btn btn-outline btn-sm" style="margin-top:12px;" onclick="openManualAddModal()">직접 입력으로 추가</button>
      </div>`;
    return;
  }

  list.innerHTML = results.map(eq => {
    const alreadyAdded = equipmentList.some(e => e.dbId === eq.id);
    return renderSearchResultItem(eq, alreadyAdded);
  }).join('');
}

function renderSearchResultItem(eq, alreadyAdded) {
  return `
    <div class="eq-result-item ${alreadyAdded ? 'already-added' : ''}" onclick="${alreadyAdded ? '' : `openAddFromDB('${eq.id}')`}" style="${alreadyAdded ? 'opacity:0.5;cursor:default;' : ''}">
      <div class="eq-result-info">
        <div class="eq-result-name">${eq.name} ${alreadyAdded ? '<span style="font-size:11px;color:var(--success);">✓ 등록됨</span>' : ''}</div>
        <div class="eq-result-detail">${eq.manufacturer} · ${eq.model} · ${eq.description}</div>
      </div>
      <div class="eq-result-price">${alreadyAdded ? '' : formatCurrency(eq.avgPrice)}</div>
    </div>`;
}

// ── Add from DB ──
function openAddFromDB(dbId) {
  const eq = getEquipmentById(dbId);
  if (!eq) return;

  const currentYear = new Date().getFullYear();
  const modal = document.getElementById('add-eq-modal');
  const inner = document.getElementById('add-eq-modal-inner');

  inner.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;">
      <div>
        <h2 style="font-size:20px;font-weight:700;margin-bottom:4px;">${eq.name}</h2>
        <p style="font-size:14px;color:var(--gray-500);">${eq.manufacturer} · ${eq.model}</p>
        <p style="font-size:13px;color:var(--gray-600);margin-top:4px;">${eq.description}</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="closeAddModal()">✕</button>
    </div>

    <div class="form-grid" style="grid-template-columns:1fr 1fr;">
      <div class="form-group">
        <label class="form-label">보유 수량</label>
        <select class="form-select" id="modal-count">
          ${[1,2,3,4,5].map(n => `<option value="${n}">${n}대</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">구매 연도</label>
        <select class="form-select" id="modal-year">
          ${Array.from({length: 15}, (_, i) => currentYear - i).map(y => `<option value="${y}">${y}년</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">사용 빈도</label>
        <select class="form-select" id="modal-frequency">
          <option value="very_low">매우 낮음</option>
          <option value="low">낮음</option>
          <option value="normal" selected>보통</option>
          <option value="high">높음</option>
          <option value="very_high">매우 높음</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">구매 가격 <span class="optional">(참고: 평균 ${formatCurrency(eq.avgPrice)})</span></label>
        <input type="number" class="form-input" id="modal-price" value="${eq.avgPrice}" placeholder="구매 가격">
      </div>
    </div>

    <div style="margin-top:20px;padding-top:20px;border-top:1px solid var(--gray-100);">
      <button class="btn btn-primary btn-block" onclick="confirmAddFromDB('${eq.id}')">
        장비 등록하기
      </button>
    </div>
  `;

  modal.style.display = 'flex';
}

function confirmAddFromDB(dbId) {
  const eq = getEquipmentById(dbId);
  if (!eq) return;

  const count = parseInt(document.getElementById('modal-count').value) || 1;
  const year = parseInt(document.getElementById('modal-year').value) || new Date().getFullYear();
  const freq = document.getElementById('modal-frequency').value || 'normal';
  const price = parseInt(document.getElementById('modal-price').value) || eq.avgPrice;

  for (let i = 0; i < count; i++) {
    equipmentList.push({
      id: 'eq-' + Date.now() + '-' + i,
      name: eq.name,
      purchaseYear: year,
      purchasePrice: price,
      manufacturer: eq.manufacturer,
      model: eq.model,
      monthlyRevenue: 0,
      pricePerSession: 0,
      frequency: freq,
      dbId: eq.id,
      fromDB: true
    });
  }

  saveToStorage();
  closeAddModal();
  renderEquipmentList();

  // Refresh search results to show "added"
  const searchInput = document.getElementById('eq-search');
  if (searchInput && searchInput.value.trim()) {
    handleEquipmentSearch(searchInput.value);
  } else if (currentDeptFilter) {
    showDeptEquipment(currentDeptFilter);
  }

  showToast(`"${eq.name}" ${count}대가 등록되었습니다.`);
}

function closeAddModal() {
  document.getElementById('add-eq-modal').style.display = 'none';
}

// ── Manual Add Modal ──
function openManualAddModal() {
  const currentYear = new Date().getFullYear();
  const modal = document.getElementById('add-eq-modal');
  const inner = document.getElementById('add-eq-modal-inner');

  inner.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">
      <h2 style="font-size:18px;font-weight:700;">직접 장비 추가</h2>
      <button class="btn btn-secondary btn-sm" onclick="closeAddModal()">✕</button>
    </div>

    <div class="form-grid" style="grid-template-columns:1fr 1fr;">
      <div class="form-group" style="grid-column:1/-1;">
        <label class="form-label">장비명 *</label>
        <input type="text" class="form-input" id="manual-name" placeholder="예: IPL 레이저">
      </div>
      <div class="form-group">
        <label class="form-label">제조사 <span class="optional">(선택)</span></label>
        <input type="text" class="form-input" id="manual-manufacturer" placeholder="예: Lumenis">
      </div>
      <div class="form-group">
        <label class="form-label">모델명 <span class="optional">(선택)</span></label>
        <input type="text" class="form-input" id="manual-model" placeholder="예: M22">
      </div>
      <div class="form-group">
        <label class="form-label">구매 연도</label>
        <select class="form-select" id="manual-year">
          ${Array.from({length: 15}, (_, i) => currentYear - i).map(y => `<option value="${y}">${y}년</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">사용 빈도</label>
        <select class="form-select" id="manual-frequency">
          <option value="very_low">매우 낮음</option>
          <option value="low">낮음</option>
          <option value="normal" selected>보통</option>
          <option value="high">높음</option>
          <option value="very_high">매우 높음</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">구매 가격 (원)</label>
        <input type="number" class="form-input" id="manual-price" placeholder="예: 50000000">
      </div>
      <div class="form-group">
        <label class="form-label">보유 수량</label>
        <select class="form-select" id="manual-count">
          ${[1,2,3,4,5].map(n => `<option value="${n}">${n}대</option>`).join('')}
        </select>
      </div>
    </div>

    <div style="margin-top:20px;padding-top:20px;border-top:1px solid var(--gray-100);">
      <button class="btn btn-primary btn-block" onclick="confirmManualAdd()">장비 등록하기</button>
    </div>
  `;

  modal.style.display = 'flex';
}

function confirmManualAdd() {
  const name = document.getElementById('manual-name').value.trim();
  if (!name) { showToast('장비명을 입력해주세요.'); return; }

  const mfr = document.getElementById('manual-manufacturer').value.trim();
  const model = document.getElementById('manual-model').value.trim();
  const year = parseInt(document.getElementById('manual-year').value);
  const freq = document.getElementById('manual-frequency').value;
  const price = parseInt(document.getElementById('manual-price').value) || 0;
  const count = parseInt(document.getElementById('manual-count').value) || 1;

  for (let i = 0; i < count; i++) {
    equipmentList.push({
      id: 'eq-' + Date.now() + '-' + i,
      name,
      purchaseYear: year,
      purchasePrice: price,
      manufacturer: mfr,
      model: model,
      monthlyRevenue: 0,
      pricePerSession: 0,
      frequency: freq,
      fromDB: false
    });
  }

  saveToStorage();
  closeAddModal();
  renderEquipmentList();
  showToast(`"${name}" ${count}대가 등록되었습니다.`);
}

// ── Equipment List ──
function removeEquipment(id) {
  equipmentList = equipmentList.filter(e => e.id !== id);
  saveToStorage();
  renderEquipmentList();

  // Refresh search results
  const searchInput = document.getElementById('eq-search');
  if (searchInput && searchInput.value.trim()) {
    handleEquipmentSearch(searchInput.value);
  } else if (currentDeptFilter) {
    showDeptEquipment(currentDeptFilter);
  }

  showToast('장비가 삭제되었습니다.');
}

function loadSampleDataAction() {
  equipmentList = loadSampleData();
  saveToStorage();
  renderEquipmentList();
  if (currentView === 'input') FLOORPLAN.render();
  showToast('샘플 데이터가 로드되었습니다.');
}

function clearAllEquipment() {
  equipmentList = [];
  saveToStorage();
  renderEquipmentList();
  if (currentView === 'input') FLOORPLAN.render();
  showToast('모든 장비가 삭제되었습니다.');
}

function renderEquipmentList() {
  const container = document.getElementById('equipment-list');
  const count = document.getElementById('equipment-count');
  if (count) count.textContent = equipmentList.length;

  if (!container) return;

  if (equipmentList.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏥</div>
        <div class="empty-title">등록된 장비가 없습니다</div>
        <div class="empty-desc">위에서 장비를 검색하여 추가하거나, MedOS AI와 대화하며 등록하세요.</div>
        <div style="display:flex;gap:12px;justify-content:center;">
          <button class="btn btn-outline" onclick="loadSampleDataAction()">샘플 데이터 불러오기</button>
          <button class="btn btn-primary" onclick="navigate('ai')">🤖 AI 컨설팅 시작</button>
        </div>
      </div>`;
    return;
  }

  container.innerHTML = equipmentList.map(eq => {
    const hasRevenue = eq.monthlyRevenue && eq.monthlyRevenue > 0;
    let statusHtml = '';
    if (hasRevenue) {
      const metrics = calculateEquipmentMetrics(eq);
      const statusInfo = STATUS_INFO[metrics.status];
      statusHtml = `<span class="status-badge status-${metrics.status.toLowerCase().replace('_', '-')}">${statusInfo.icon} ${statusInfo.label}</span>`;
    }

    const age = new Date().getFullYear() - eq.purchaseYear;

    return `
      <div class="eq-item-expand animate-in">
        <div class="eq-item-main">
          <div class="equipment-info">
            <div class="equipment-name">${eq.name}</div>
            <div class="equipment-meta">
              <span>${eq.manufacturer || '제조사 미입력'}${eq.model ? ' · ' + eq.model : ''}</span>
              <span>${eq.purchaseYear}년 구매 (${age}년)</span>
              ${hasRevenue ? `<span>월 ${formatCurrency(eq.monthlyRevenue)}</span>` : ''}
              ${statusHtml}
            </div>
            <div class="eq-item-tags">
              <span class="eq-tag">${FREQUENCY_LABELS[eq.frequency] || '보통'}</span>
              ${eq.purchasePrice ? `<span class="eq-tag">${formatCurrency(eq.purchasePrice)}</span>` : ''}
              ${!hasRevenue ? '<span class="eq-tag revenue-needed">매출 정보 미입력</span>' : ''}
            </div>
          </div>
          <div class="equipment-actions">
            ${!hasRevenue ? `<button class="btn btn-outline btn-sm" onclick="openRevenueModal('${eq.id}')">매출 입력</button>` : ''}
            <button class="btn btn-danger btn-sm" onclick="removeEquipment('${eq.id}')">삭제</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ── Revenue Input Modal ──
function openRevenueModal(eqId) {
  const eq = equipmentList.find(e => e.id === eqId);
  if (!eq) return;

  const modal = document.getElementById('add-eq-modal');
  const inner = document.getElementById('add-eq-modal-inner');

  inner.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;">
      <div>
        <h2 style="font-size:18px;font-weight:700;">심화 정보 입력</h2>
        <p style="font-size:14px;color:var(--gray-500);">${eq.name} · ${eq.manufacturer || ''}</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="closeAddModal()">✕</button>
    </div>

    <div style="background:var(--accent-bg);padding:14px 18px;border-radius:var(--radius-sm);margin-bottom:20px;font-size:13px;color:var(--gray-700);line-height:1.6;">
      💡 매출과 시술 가격을 입력하면 AI가 ROI 분석, 활용도 평가, 맞춤 추천을 제공합니다.
    </div>

    <div class="form-grid" style="grid-template-columns:1fr 1fr;">
      <div class="form-group">
        <label class="form-label">월 매출 (원) *</label>
        <input type="number" class="form-input" id="rev-monthly" placeholder="예: 8000000" value="${eq.monthlyRevenue || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">시술 1회 가격 (원) *</label>
        <input type="number" class="form-input" id="rev-session" placeholder="예: 150000" value="${eq.pricePerSession || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">사용 빈도</label>
        <select class="form-select" id="rev-frequency">
          ${Object.entries(FREQUENCY_LABELS).map(([k,v]) => `<option value="${k}" ${eq.frequency === k ? 'selected' : ''}>${v}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">구매 가격 (원)</label>
        <input type="number" class="form-input" id="rev-price" placeholder="구매 가격" value="${eq.purchasePrice || ''}">
      </div>
    </div>

    <div style="margin-top:20px;padding-top:20px;border-top:1px solid var(--gray-100);">
      <button class="btn btn-primary btn-block" onclick="saveRevenueInfo('${eq.id}')">저장</button>
    </div>
  `;

  modal.style.display = 'flex';
}

function saveRevenueInfo(eqId) {
  const eq = equipmentList.find(e => e.id === eqId);
  if (!eq) return;

  const monthly = parseInt(document.getElementById('rev-monthly').value);
  const session = parseInt(document.getElementById('rev-session').value);
  const freq = document.getElementById('rev-frequency').value;
  const price = parseInt(document.getElementById('rev-price').value);

  if (!monthly || !session) {
    showToast('월 매출과 시술 1회 가격을 입력해주세요.');
    return;
  }

  eq.monthlyRevenue = monthly;
  eq.pricePerSession = session;
  eq.frequency = freq;
  if (price) eq.purchasePrice = price;

  saveToStorage();
  closeAddModal();
  renderEquipmentList();
  showToast(`"${eq.name}" 매출 정보가 저장되었습니다.`);
}

// ── Dashboard ──
function renderDashboard() {
  const analyzed = equipmentList.filter(e => e.monthlyRevenue && e.monthlyRevenue > 0);
  const unanalyzed = equipmentList.filter(e => !e.monthlyRevenue || e.monthlyRevenue === 0);

  if (equipmentList.length === 0) {
    document.getElementById('dashboard-content').innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📊</div>
        <div class="empty-title">분석할 장비가 없습니다</div>
        <div class="empty-desc">먼저 장비를 등록해주세요.</div>
        <button class="btn btn-primary" onclick="navigate('input')">나의 장비로 이동</button>
      </div>`;
    return;
  }

  let html = '';

  if (unanalyzed.length > 0) {
    html += `
      <div class="card animate-in" style="border-color:var(--warning);background:var(--warning-bg);">
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="font-size:24px;">⚠</span>
          <div style="flex:1;">
            <div style="font-weight:600;margin-bottom:2px;">매출 정보 미입력 장비 ${unanalyzed.length}대</div>
            <div style="font-size:13px;color:var(--gray-600);">${unanalyzed.map(e => e.name).join(', ')}</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="navigate('ai')" style="border-color:var(--warning);color:var(--warning);">AI 컨설팅으로 입력</button>
        </div>
      </div>`;
  }

  if (analyzed.length === 0) {
    html += `
      <div class="empty-state" style="padding:40px;">
        <div class="empty-icon">📋</div>
        <div class="empty-title">매출 데이터가 필요합니다</div>
        <div class="empty-desc">등록된 장비에 매출 정보를 입력하면 대시보드 분석이 시작됩니다.<br>MedOS AI 컨설팅에서 간편하게 입력할 수 있습니다.</div>
        <button class="btn btn-primary" onclick="navigate('ai')">🤖 AI 컨설팅 시작</button>
      </div>`;
    document.getElementById('dashboard-content').innerHTML = html;
    return;
  }

  const summary = generateExecutiveSummary(analyzed);
  const m = summary.metrics;

  html += `
    <div class="stats-grid animate-in">
      <div class="stat-card">
        <div class="stat-label">전체 장비 수</div>
        <div class="stat-value">${equipmentList.length}대</div>
        <div class="stat-sub">${analyzed.length}대 분석 완료</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">월 총 매출</div>
        <div class="stat-value accent">${formatCurrency(summary.totalRevenue)}</div>
        <div class="stat-sub">연 ${formatCurrency(summary.annualRevenue)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">총 투자금액</div>
        <div class="stat-value">${formatCurrency(summary.totalInvestment)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">평균 ROI</div>
        <div class="stat-value ${summary.avgRoi >= 1 ? 'success' : summary.avgRoi >= 0.5 ? 'warning' : 'danger'}">${(summary.avgRoi * 100).toFixed(0)}%</div>
        <div class="stat-sub">전체 ROI ${(summary.overallRoi * 100).toFixed(0)}%</div>
      </div>
    </div>

    <div class="chart-grid animate-in">
      <div class="card">
        <div class="card-title" style="margin-bottom:16px">장비별 ROI 비교</div>
        <div class="bar-chart" id="roi-chart">
          ${m.map(eq => {
            const height = Math.min(eq.roi * 100, 100);
            const color = eq.roi >= 1.5 ? 'var(--success)' : eq.roi >= 0.8 ? 'var(--warning)' : 'var(--danger)';
            return `
              <div class="bar-group">
                <div class="bar" style="height: ${height}%; background: ${color}; min-height: 8px;">
                  <div class="bar-value" style="color: ${color}">${(eq.roi * 100).toFixed(0)}%</div>
                </div>
                <div class="bar-label">${eq.name}</div>
              </div>`;
          }).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-title" style="margin-bottom:16px">장비 상태 분포</div>
        <div class="donut-container">
          ${renderDonutChart(summary.statusCounts, summary.totalEquipment)}
        </div>
      </div>
    </div>

    <div class="card animate-in">
      <div class="card-title" style="margin-bottom:16px">장비 상세 현황</div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>장비명</th>
              <th>구매가격</th>
              <th>월 매출</th>
              <th>예상 사용횟수</th>
              <th>활용도</th>
              <th>ROI</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            ${m.map(eq => {
              const statusInfo = STATUS_INFO[eq.status];
              const roiPct = Math.min(eq.roi * 100, 100);
              const roiColor = eq.roi >= 1.5 ? 'var(--success)' : eq.roi >= 0.8 ? 'var(--warning)' : 'var(--danger)';
              return `
                <tr>
                  <td><strong>${eq.name}</strong><br><span style="font-size:12px;color:var(--gray-400)">${eq.manufacturer || '-'}</span></td>
                  <td>${formatCurrency(eq.purchasePrice)}</td>
                  <td>${formatCurrency(eq.monthlyRevenue)}</td>
                  <td>${eq.usageCount}회/월</td>
                  <td>${eq.utilization.toFixed(1)}</td>
                  <td>
                    <div class="roi-bar-container">
                      <span style="font-weight:600;color:${roiColor}">${(eq.roi * 100).toFixed(0)}%</span>
                      <div class="roi-bar"><div class="roi-bar-fill" style="width:${roiPct}%;background:${roiColor}"></div></div>
                    </div>
                  </td>
                  <td><span class="status-badge status-${eq.status.toLowerCase().replace('_', '-')}">${statusInfo.icon} ${statusInfo.label}</span></td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;

  document.getElementById('dashboard-content').innerHTML = html;
}

function renderDonutChart(counts, total) {
  if (total === 0) return '<div>데이터 없음</div>';
  const data = [
    { count: counts.highPerforming, color: 'var(--success)', label: '고성과' },
    { count: counts.stable, color: 'var(--warning)', label: '안정' },
    { count: counts.underutilized, color: 'var(--danger)', label: '저활용' }
  ];
  let offset = 0;
  const segmentsSVG = data.map(d => {
    if (d.count === 0) return '';
    const pct = (d.count / total) * 100;
    const dashArray = `${pct * 2.51327} ${251.327 - pct * 2.51327}`;
    const dashOffset = -offset * 2.51327;
    offset += pct;
    return `<circle cx="50" cy="50" r="40" fill="none" stroke="${d.color}" stroke-width="20"
      stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}" />`;
  }).join('');

  return `
    <svg viewBox="0 0 100 100" width="160" height="160" style="transform:rotate(-90deg)">
      ${segmentsSVG}
    </svg>
    <div class="donut-legend">
      ${data.map(d => `
        <div class="legend-item">
          <div class="legend-dot" style="background:${d.color}"></div>
          <span>${d.label}: ${d.count}대 (${total > 0 ? Math.round(d.count/total*100) : 0}%)</span>
        </div>
      `).join('')}
    </div>`;
}

// ── Report ──
function renderReport() {
  const analyzed = equipmentList.filter(e => e.monthlyRevenue && e.monthlyRevenue > 0);

  if (equipmentList.length === 0) {
    document.getElementById('report-content').innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-title">리포트를 생성할 장비가 없습니다</div>
        <div class="empty-desc">먼저 장비를 등록해주세요.</div>
        <button class="btn btn-primary" onclick="navigate('input')">나의 장비로 이동</button>
      </div>`;
    return;
  }

  if (analyzed.length === 0) {
    document.getElementById('report-content').innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">💎</div>
        <div class="empty-title">매출 데이터를 입력해주세요</div>
        <div class="empty-desc">${equipmentList.length}대의 장비가 등록되어 있지만, 매출 정보가 없어 분석할 수 없습니다.<br>MedOS AI의 심화 컨설팅으로 간편하게 입력하세요.</div>
        <button class="btn btn-primary" onclick="navigate('ai')">🤖 심화 컨설팅 시작</button>
      </div>`;
    return;
  }

  const summary = generateExecutiveSummary(analyzed);

  let html = `
    <div class="card animate-in" style="background:linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%); color:white; border:none;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
        <div style="width:40px;height:40px;background:rgba(255,255,255,0.15);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;">🤖</div>
        <div>
          <div style="font-size:18px;font-weight:700;">MedOS AI 분석 리포트</div>
          <div style="font-size:13px;opacity:0.7;">생성일: ${new Date().toLocaleDateString('ko-KR')} · ${analyzed.length}대 분석</div>
        </div>
      </div>
      <div style="font-size:14px;line-height:1.8;opacity:0.9;">
        총 <strong>${equipmentList.length}대</strong> 중 <strong>${analyzed.length}대</strong>의 장비를 분석했습니다.
        연간 총 매출은 <strong>${formatCurrency(summary.annualRevenue)}</strong>이며,
        전체 투자 대비 ROI는 <strong>${(summary.overallRoi * 100).toFixed(0)}%</strong>입니다.
        ${summary.statusCounts.underutilized > 0 ? `<br><span style="color:#FCA5A5;">${summary.statusCounts.underutilized}대의 장비가 저활용 상태</span>이며 즉각적인 조치가 필요합니다.` : ''}
        ${summary.statusCounts.highPerforming > 0 ? `<br><span style="color:#6EE7B7;">${summary.statusCounts.highPerforming}대의 장비가 고성과</span>를 기록하고 있어 확장을 고려할 수 있습니다.` : ''}
      </div>
    </div>`;

  summary.metrics.forEach(eq => {
    const statusInfo = STATUS_INFO[eq.status];
    const annualRevenue = eq.monthlyRevenue * 12;
    const potentialGain = eq.status === 'UNDERUTILIZED'
      ? eq.monthlyRevenue * 0.5 * 12
      : eq.status === 'STABLE'
        ? eq.monthlyRevenue * 0.2 * 12
        : eq.monthlyRevenue * 0.7 * 12;

    html += `
      <div class="report-card animate-in">
        <div class="report-header">
          <div>
            <div class="report-equipment-name">${eq.name}</div>
            <div class="report-equipment-sub">${eq.manufacturer || '제조사 미입력'}${eq.model ? ' · ' + eq.model : ''} · ${eq.purchaseYear}년 구매 · ${eq.equipmentAge}년 경과</div>
          </div>
          <span class="status-badge status-${eq.status.toLowerCase().replace('_', '-')}" style="font-size:14px;padding:6px 16px;">
            ${statusInfo.icon} ${statusInfo.label}
          </span>
        </div>
        <div class="report-metrics">
          <div class="report-metric">
            <div class="report-metric-label">월 매출</div>
            <div class="report-metric-value" style="color:var(--accent)">${formatCurrency(eq.monthlyRevenue)}</div>
          </div>
          <div class="report-metric">
            <div class="report-metric-label">연 매출</div>
            <div class="report-metric-value">${formatCurrency(annualRevenue)}</div>
          </div>
          <div class="report-metric">
            <div class="report-metric-label">예상 사용횟수</div>
            <div class="report-metric-value">${eq.usageCount}회/월</div>
          </div>
          <div class="report-metric">
            <div class="report-metric-label">활용도 점수</div>
            <div class="report-metric-value">${eq.utilization.toFixed(1)}</div>
          </div>
          <div class="report-metric">
            <div class="report-metric-label">ROI</div>
            <div class="report-metric-value" style="color:${eq.roi >= 1 ? 'var(--success)' : eq.roi >= 0.5 ? 'var(--warning)' : 'var(--danger)'}">${(eq.roi * 100).toFixed(0)}%</div>
          </div>
        </div>
        <div class="report-body">
          <div class="report-section-title">🎯 AI 추천 액션</div>
          <div class="recommendation-list">
            ${eq.recommendations.map(r => `
              <div class="recommendation-item priority-${r.priority}">
                <div class="recommendation-action">
                  ${r.action}
                  <span class="priority-tag ${r.priority}">${r.priority === 'high' ? '긴급' : r.priority === 'medium' ? '권장' : '참고'}</span>
                </div>
                <div class="recommendation-detail">${r.detail}</div>
              </div>
            `).join('')}
          </div>
          <div class="insight-box">
            <div class="insight-title">💡 매출 개선 인사이트</div>
            <div class="insight-text">
              ${generateRevenueInsight(eq, potentialGain)}
            </div>
          </div>
        </div>
      </div>`;
  });

  document.getElementById('report-content').innerHTML = html;
}

function generateRevenueInsight(eq, potentialGain) {
  if (eq.status === 'UNDERUTILIZED') {
    return `이 장비의 활용도를 현재 수준에서 2배로 끌어올릴 경우, 연간 약 <strong>${formatCurrency(potentialGain)}</strong>의 추가 매출이 기대됩니다.
    가격 프로모션과 환자 교육을 병행하면 3~6개월 내 가시적인 개선이 가능합니다.
    만약 6개월 후에도 개선이 없다면, 매각 후 ROI가 높은 장비로 교체를 권장합니다.`;
  }
  if (eq.status === 'STABLE') {
    return `현재 안정적인 수익을 창출하고 있습니다. 온라인 마케팅 강화와 시술 패키지 상품 구성을 통해
    연간 약 <strong>${formatCurrency(potentialGain)}</strong>의 추가 매출 확보가 가능합니다.
    운영 효율화(예약 시스템 개선, 시술 시간 단축)로 처리량을 높이는 것이 핵심입니다.`;
  }
  return `고성과 장비입니다! 동일 장비 추가 도입 시 연간 약 <strong>${formatCurrency(potentialGain)}</strong>의 매출 확장이 예상됩니다.
  이 장비를 중심으로 한 전문 클리닉 브랜딩을 강화하고, 프리미엄 시술 라인업을 확대하세요.
  분원 개설 또는 파트너십을 통한 확장도 적극 검토할 시기입니다.`;
}

// ── Toast ──
function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 2500);
}
