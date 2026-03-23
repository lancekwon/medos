// MedOS AI Chatbot Engine

const CHATBOT = {
  state: {
    step: 'greeting',
    hospitalName: '',
    department: null,
    selectedCategory: null,
    selectedEquipment: [],
    conversationHistory: [],
    waitingForInput: false
  },

  reset() {
    this.state = {
      step: 'greeting',
      hospitalName: '',
      department: null,
      selectedCategory: null,
      selectedEquipment: [],
      conversationHistory: [],
      waitingForInput: false
    };
  },

  init() {
    this.reset();
    this.renderChat();
    this.startConversation();
  },

  renderChat() {
    const container = document.getElementById('chat-messages');
    if (container) container.innerHTML = '';
  },

  startConversation() {
    this.addBotMessage(
      '안녕하세요! 저는 <strong>MedOS AI 컨설턴트</strong>입니다. 🏥',
      'greeting'
    );
    setTimeout(() => {
      this.addBotMessage(
        '병원의 장비 현황을 파악하고, 최적의 운영 전략을 제안해 드리겠습니다.<br>먼저 몇 가지 여쭤볼게요.',
        'intro'
      );
      setTimeout(() => {
        this.addBotMessage('원장님의 <strong>병원명</strong>을 알려주시겠어요?', 'ask-name');
        this.state.step = 'ask_hospital_name';
        this.showTextInput('병원명을 입력해주세요...');
      }, 800);
    }, 1000);
  },

  handleUserInput(text) {
    if (!text.trim()) return;
    this.addUserMessage(text);
    this.hideInput();

    switch (this.state.step) {
      case 'ask_hospital_name':
        this.handleHospitalName(text);
        break;
      case 'ask_department':
        this.handleDepartmentFreeText(text);
        break;
      case 'browsing_equipment':
        this.handleEquipmentSearch(text);
        break;
      case 'ask_equipment_count':
        this.handleEquipmentCount(text);
        break;
      case 'ask_purchase_year':
        this.handlePurchaseYear(text);
        break;
      case 'consulting_more':
        this.handleMoreConsulting(text);
        break;
      default:
        this.addBotMessage('죄송합니다, 다시 한 번 말씀해주시겠어요?');
        break;
    }
  },

  // ── Step Handlers ──

  handleHospitalName(name) {
    this.state.hospitalName = name;
    setTimeout(() => {
      this.addBotMessage(
        `<strong>${name}</strong> 병원이시군요! 반갑습니다. 😊`
      );
      setTimeout(() => {
        this.addBotMessage('어떤 <strong>진료과</strong>를 운영하고 계신가요?');
        this.state.step = 'ask_department';
        this.showDepartmentButtons();
      }, 800);
    }, 500);
  },

  handleDepartmentSelection(deptId) {
    const dept = getDepartmentById(deptId);
    if (!dept) return;
    this.state.department = dept;
    this.addUserMessage(`${dept.icon} ${dept.name}`);
    this.hideOptions();

    setTimeout(() => {
      const eqCount = getEquipmentByDepartment(deptId).length;
      this.addBotMessage(
        `${dept.name}를 운영하고 계시군요!<br>저희 DB에 ${dept.name} 관련 장비가 <strong>${eqCount}종</strong> 등록되어 있습니다.`
      );
      setTimeout(() => {
        this.addBotMessage(
          '어떤 종류의 장비를 보유하고 계신가요?<br>카테고리를 선택하시거나, 장비명으로 검색해보세요.'
        );
        this.showCategoryButtons(deptId);
        this.showSearchInput();
        this.state.step = 'browsing_equipment';
      }, 900);
    }, 500);
  },

  handleDepartmentFreeText(text) {
    const dept = DEPARTMENTS.find(d =>
      d.name.includes(text) || text.includes(d.name)
    );
    if (dept) {
      this.handleDepartmentSelection(dept.id);
    } else {
      this.addBotMessage('아래에서 진료과를 선택해주세요.');
      this.showDepartmentButtons();
    }
  },

  handleCategorySelection(categoryId) {
    this.state.selectedCategory = categoryId;
    this.hideOptions();

    const catName = this.getCategoryName(categoryId);
    this.addUserMessage(catName);

    setTimeout(() => {
      const eqList = getEquipmentByCategory(categoryId)
        .filter(e => e.departments.includes(this.state.department.id));
      if (eqList.length === 0) {
        this.addBotMessage('해당 카테고리에 장비가 없습니다. 다른 카테고리를 선택하거나 검색해보세요.');
        this.showCategoryButtons(this.state.department.id);
        this.showSearchInput();
        return;
      }

      this.addBotMessage(
        `<strong>${catName}</strong> 카테고리에 ${eqList.length}종의 장비가 있습니다.<br>보유하고 계신 장비를 선택해주세요.`
      );
      this.showEquipmentCards(eqList);
    }, 500);
  },

  handleEquipmentSearch(query) {
    this.hideOptions();
    const results = searchEquipmentDB(query);

    if (results.length === 0) {
      this.addBotMessage(
        `"${query}"에 대한 검색 결과가 없습니다.<br>다른 키워드로 검색하거나 카테고리에서 선택해주세요.`
      );
      if (this.state.department) {
        this.showCategoryButtons(this.state.department.id);
      }
      this.showSearchInput();
      return;
    }

    this.addBotMessage(`"${query}" 검색 결과 <strong>${results.length}건</strong>입니다.`);
    this.showEquipmentCards(results.slice(0, 8));
  },

  handleEquipmentSelect(dbId) {
    const eq = getEquipmentById(dbId);
    if (!eq) return;
    this.hideOptions();
    this.state._currentEquipment = eq;
    this.addUserMessage(`${eq.name} (${eq.manufacturer})`);

    setTimeout(() => {
      this.addBotMessage(
        `<strong>${eq.name}</strong>을(를) 보유하고 계시군요!<br>` +
        `${eq.manufacturer} ${eq.model} 모델인가요?<br><br>` +
        `이 장비를 <strong>몇 대</strong> 보유하고 계신가요?`
      );
      this.state.step = 'ask_equipment_count';
      this.showQuickNumbers();
    }, 500);
  },

  handleEquipmentCount(text) {
    const count = parseInt(text);
    if (isNaN(count) || count < 1) {
      this.addBotMessage('숫자를 입력해주세요. (예: 1, 2, 3)');
      this.showQuickNumbers();
      return;
    }
    this.hideOptions();
    this.state._currentCount = count;

    setTimeout(() => {
      this.addBotMessage(`${count}대를 보유하고 계시군요. <strong>구매 시기</strong>는 언제인가요?<br>대략적인 연도를 알려주세요.`);
      this.state.step = 'ask_purchase_year';
      this.showYearButtons();
    }, 500);
  },

  handlePurchaseYear(text) {
    const year = parseInt(text);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1990 || year > currentYear) {
      this.addBotMessage(`1990~${currentYear} 사이의 연도를 입력해주세요.`);
      this.showYearButtons();
      return;
    }
    this.hideOptions();
    const eq = this.state._currentEquipment;
    const count = this.state._currentCount || 1;

    // Register equipment
    for (let i = 0; i < count; i++) {
      const newEq = {
        id: 'eq-' + Date.now() + '-' + i,
        name: eq.name,
        purchaseYear: year,
        purchasePrice: eq.avgPrice,
        manufacturer: eq.manufacturer,
        model: eq.model,
        monthlyRevenue: 0,
        pricePerSession: 0,
        frequency: 'normal',
        dbId: eq.id,
        fromChat: true
      };
      equipmentList.push(newEq);
    }
    saveToStorage();
    renderEquipmentList();

    const age = currentYear - year;
    setTimeout(() => {
      this.addBotMessage(
        `✅ <strong>${eq.name} ${count}대</strong>가 "나의 장비"에 등록되었습니다!<br>` +
        `<span style="color:var(--gray-400)">구매연도: ${year}년 (${age}년 경과) · 제조사: ${eq.manufacturer}</span>`
      );
      setTimeout(() => {
        this.offerNextStep();
      }, 600);
    }, 500);
  },

  offerNextStep() {
    const registered = equipmentList.length;
    this.addBotMessage(
      `현재 총 <strong>${registered}대</strong>의 장비가 등록되어 있습니다.<br>다음 중 원하시는 항목을 선택해주세요.`
    );
    this.state.step = 'consulting_more';
    this.showActionButtons();
  },

  handleMoreConsulting(text) {
    this.hideOptions();
    if (text.includes('장비') || text.includes('추가')) {
      this.handleActionButton('add_more');
    } else if (text.includes('리포트') || text.includes('분석')) {
      this.handleActionButton('report');
    } else if (text.includes('컨설팅') || text.includes('심화')) {
      this.handleActionButton('consulting');
    } else {
      this.addBotMessage('아래 버튼에서 선택해주세요.');
      this.showActionButtons();
    }
  },

  handleActionButton(action) {
    this.hideOptions();
    switch (action) {
      case 'add_more':
        this.addUserMessage('다른 장비도 추가할게요');
        setTimeout(() => {
          this.addBotMessage('좋습니다! 어떤 장비를 추가하시겠어요?<br>카테고리를 선택하거나 장비명을 검색해보세요.');
          if (this.state.department) {
            this.showCategoryButtons(this.state.department.id);
          }
          this.showSearchInput();
          this.state.step = 'browsing_equipment';
        }, 500);
        break;

      case 'change_dept':
        this.addUserMessage('다른 진료과 장비도 볼게요');
        setTimeout(() => {
          this.addBotMessage('어떤 진료과의 장비를 보시겠어요?');
          this.state.step = 'ask_department';
          this.showDepartmentButtons();
        }, 500);
        break;

      case 'consulting':
        this.addUserMessage('심화 컨설팅을 받고 싶어요');
        setTimeout(() => {
          this.startAdvancedConsulting();
        }, 500);
        break;

      case 'report':
        this.addUserMessage('분석 리포트를 볼게요');
        setTimeout(() => {
          this.addBotMessage(
            '📊 리포트 페이지로 이동합니다!<br>' +
            '<span style="color:var(--gray-400)">심화 컨설팅(매출/시술가격 입력)을 완료하시면 더 정확한 분석이 가능합니다.</span>'
          );
          setTimeout(() => navigate('report'), 1200);
        }, 500);
        break;

      case 'dashboard':
        this.addUserMessage('대시보드를 볼게요');
        setTimeout(() => navigate('dashboard'), 800);
        break;
    }
  },

  // ── Advanced Consulting ──
  startAdvancedConsulting() {
    const unanalyzed = equipmentList.filter(e => !e.monthlyRevenue || e.monthlyRevenue === 0);
    if (unanalyzed.length === 0) {
      this.addBotMessage(
        '모든 장비의 매출 정보가 이미 입력되어 있습니다! 🎉<br>리포트 페이지에서 AI 분석 결과를 확인하세요.'
      );
      this.showActionButtons();
      return;
    }

    this.state._consultingQueue = [...unanalyzed];
    this.state._consultingIndex = 0;
    this.addBotMessage(
      `매출 정보가 없는 장비가 <strong>${unanalyzed.length}대</strong> 있습니다.<br>` +
      `장비별로 간단한 매출 정보를 입력하시면, AI가 더 정확한 분석을 제공합니다.`
    );
    setTimeout(() => this.askConsultingQuestion(), 800);
  },

  askConsultingQuestion() {
    const queue = this.state._consultingQueue;
    const idx = this.state._consultingIndex;
    if (idx >= queue.length) {
      this.addBotMessage(
        '✅ 모든 장비의 심화 정보 입력이 완료되었습니다!<br>' +
        'AI가 데이터를 분석하고 있습니다... 🤖'
      );
      saveToStorage();
      renderEquipmentList();
      setTimeout(() => {
        this.addBotMessage(
          '분석이 완료되었습니다! <strong>AI 리포트</strong>에서 결과를 확인하세요.'
        );
        this.state.step = 'consulting_more';
        this.showActionButtons();
      }, 1500);
      return;
    }

    const eq = queue[idx];
    this.state._consultingCurrent = eq;
    this.state._consultingStep = 'monthly_revenue';
    this.addBotMessage(
      `📋 <strong>${eq.name}</strong> (${eq.manufacturer || ''})<br>` +
      `이 장비로 발생하는 <strong>월 매출</strong>은 대략 얼마인가요?<br>` +
      `<span style="color:var(--gray-400)">정확하지 않아도 괜찮습니다. 대략적인 금액을 알려주세요.</span>`
    );
    this.showRevenueButtons();
    this.state.step = 'consulting_revenue';
  },

  handleConsultingInput(value) {
    this.hideOptions();
    const eq = this.state._consultingCurrent;
    const step = this.state._consultingStep;

    if (step === 'monthly_revenue') {
      const amount = parseInt(value.replace(/[^0-9]/g, ''));
      if (isNaN(amount)) {
        this.addBotMessage('금액을 숫자로 입력해주세요. (예: 5000000)');
        this.showRevenueButtons();
        return;
      }
      this.addUserMessage(formatCurrency(amount));
      eq.monthlyRevenue = amount;

      setTimeout(() => {
        this.addBotMessage(
          `${eq.name}의 <strong>시술 1회 가격</strong>은 얼마인가요?`
        );
        this.state._consultingStep = 'price_per_session';
        this.showPriceButtons();
      }, 500);
      return;
    }

    if (step === 'price_per_session') {
      const amount = parseInt(value.replace(/[^0-9]/g, ''));
      if (isNaN(amount)) {
        this.addBotMessage('금액을 숫자로 입력해주세요.');
        this.showPriceButtons();
        return;
      }
      this.addUserMessage(formatCurrency(amount));
      eq.pricePerSession = amount;

      setTimeout(() => {
        this.addBotMessage(`${eq.name}의 <strong>사용 빈도</strong>는 어떤가요?`);
        this.state._consultingStep = 'frequency';
        this.showFrequencyButtons();
      }, 500);
      return;
    }

    if (step === 'frequency') {
      eq.frequency = value;
      this.addUserMessage(FREQUENCY_LABELS[value] || value);

      // Update in main list
      const mainEq = equipmentList.find(e => e.id === eq.id);
      if (mainEq) {
        mainEq.monthlyRevenue = eq.monthlyRevenue;
        mainEq.pricePerSession = eq.pricePerSession;
        mainEq.frequency = eq.frequency;
      }
      saveToStorage();

      setTimeout(() => {
        this.addBotMessage(`✅ <strong>${eq.name}</strong>의 정보가 업데이트되었습니다!`);
        this.state._consultingIndex++;
        setTimeout(() => this.askConsultingQuestion(), 600);
      }, 500);
    }
  },

  // ── UI Rendering ──

  addBotMessage(html, cls) {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'chat-msg bot animate-in' + (cls ? ' ' + cls : '');
    div.innerHTML = `
      <div class="chat-avatar bot-avatar">AI</div>
      <div class="chat-bubble bot-bubble">${html}</div>
    `;
    container.appendChild(div);
    this.scrollToBottom();
  },

  addUserMessage(text) {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'chat-msg user animate-in';
    div.innerHTML = `
      <div class="chat-bubble user-bubble">${text}</div>
    `;
    container.appendChild(div);
    this.scrollToBottom();
  },

  showTextInput(placeholder) {
    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-input-row">
        <input type="text" class="chat-text-input" id="chat-user-input"
          placeholder="${placeholder || '메시지를 입력하세요...'}"
          onkeydown="if(event.key==='Enter'){CHATBOT.submitTextInput();}">
        <button class="btn btn-primary btn-sm" onclick="CHATBOT.submitTextInput()">전송</button>
      </div>
    `;
    area.style.display = 'block';
    setTimeout(() => {
      const inp = document.getElementById('chat-user-input');
      if (inp) inp.focus();
    }, 100);
  },

  showSearchInput() {
    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-input-row">
        <input type="text" class="chat-text-input" id="chat-user-input"
          placeholder="장비명으로 검색 (예: 레이저, 초음파, HIFU...)"
          onkeydown="if(event.key==='Enter'){CHATBOT.submitTextInput();}">
        <button class="btn btn-primary btn-sm" onclick="CHATBOT.submitTextInput()">검색</button>
      </div>
    `;
    area.style.display = 'block';
  },

  submitTextInput() {
    const inp = document.getElementById('chat-user-input');
    if (!inp || !inp.value.trim()) return;
    const val = inp.value.trim();

    // Route based on current step
    if (this.state.step === 'consulting_revenue') {
      this.handleConsultingInput(val);
    } else {
      this.handleUserInput(val);
    }
  },

  showDepartmentButtons() {
    const area = document.getElementById('chat-options-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-options dept-grid">
        ${DEPARTMENTS.map(d => `
          <button class="chat-option-btn dept-btn" onclick="CHATBOT.handleDepartmentSelection('${d.id}')">
            <span class="dept-icon">${d.icon}</span>
            <span>${d.name}</span>
          </button>
        `).join('')}
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showCategoryButtons(deptId) {
    const cats = getCategoriesForDepartment(deptId);
    const area = document.getElementById('chat-options-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-options cat-grid">
        ${cats.map(c => {
          const count = getEquipmentByCategory(c.id).filter(e => e.departments.includes(deptId)).length;
          return `
            <button class="chat-option-btn cat-btn" onclick="CHATBOT.handleCategorySelection('${c.id}')">
              ${c.name} <span class="cat-count">${count}</span>
            </button>`;
        }).join('')}
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showEquipmentCards(list) {
    const area = document.getElementById('chat-options-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-options eq-card-grid">
        ${list.map(eq => `
          <button class="chat-eq-card" onclick="CHATBOT.handleEquipmentSelect('${eq.id}')">
            <div class="chat-eq-name">${eq.name}</div>
            <div class="chat-eq-detail">${eq.manufacturer} · ${eq.model}</div>
            <div class="chat-eq-desc">${eq.description}</div>
            <div class="chat-eq-price">평균가 ${formatCurrency(eq.avgPrice)}</div>
          </button>
        `).join('')}
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showQuickNumbers() {
    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-quick-btns">
        ${[1,2,3,4,5].map(n => `
          <button class="chat-quick-btn" onclick="CHATBOT.addUserMessage('${n}대');CHATBOT.hideInput();CHATBOT.state.step='ask_equipment_count';CHATBOT.handleEquipmentCount('${n}');">${n}대</button>
        `).join('')}
      </div>
      <div class="chat-input-row" style="margin-top:8px">
        <input type="text" class="chat-text-input" id="chat-user-input" placeholder="직접 입력 (숫자)"
          onkeydown="if(event.key==='Enter'){CHATBOT.handleEquipmentCount(this.value);CHATBOT.addUserMessage(this.value+'대');CHATBOT.hideInput();}">
        <button class="btn btn-primary btn-sm" onclick="var i=document.getElementById('chat-user-input');CHATBOT.handleEquipmentCount(i.value);CHATBOT.addUserMessage(i.value+'대');CHATBOT.hideInput();">확인</button>
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showYearButtons() {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = currentYear; y >= currentYear - 10; y--) years.push(y);

    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-quick-btns year-btns">
        ${years.map(y => `
          <button class="chat-quick-btn" onclick="CHATBOT.addUserMessage('${y}년');CHATBOT.hideInput();CHATBOT.handlePurchaseYear('${y}');">${y}</button>
        `).join('')}
      </div>
      <div class="chat-input-row" style="margin-top:8px">
        <input type="number" class="chat-text-input" id="chat-user-input" placeholder="연도 직접 입력 (예: 2018)"
          onkeydown="if(event.key==='Enter'){CHATBOT.handlePurchaseYear(this.value);CHATBOT.addUserMessage(this.value+'년');CHATBOT.hideInput();}">
        <button class="btn btn-primary btn-sm" onclick="var i=document.getElementById('chat-user-input');CHATBOT.handlePurchaseYear(i.value);CHATBOT.addUserMessage(i.value+'년');CHATBOT.hideInput();">확인</button>
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showActionButtons() {
    const area = document.getElementById('chat-options-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-options action-grid">
        <button class="chat-action-btn" onclick="CHATBOT.handleActionButton('add_more')">
          <span class="action-icon">➕</span>
          <span>다른 장비 추가</span>
        </button>
        <button class="chat-action-btn" onclick="CHATBOT.handleActionButton('change_dept')">
          <span class="action-icon">🔄</span>
          <span>다른 진료과 장비</span>
        </button>
        <button class="chat-action-btn highlight" onclick="CHATBOT.handleActionButton('consulting')">
          <span class="action-icon">💎</span>
          <span>심화 컨설팅</span>
          <small>매출/시술가격 입력</small>
        </button>
        <button class="chat-action-btn" onclick="CHATBOT.handleActionButton('report')">
          <span class="action-icon">📊</span>
          <span>AI 리포트 보기</span>
        </button>
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showRevenueButtons() {
    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-quick-btns">
        ${['1,000,000','3,000,000','5,000,000','8,000,000','10,000,000','15,000,000','20,000,000','30,000,000'].map(v => {
          const num = parseInt(v.replace(/,/g, ''));
          return `<button class="chat-quick-btn" onclick="CHATBOT.handleConsultingInput('${num}')">${formatCurrency(num)}</button>`;
        }).join('')}
      </div>
      <div class="chat-input-row" style="margin-top:8px">
        <input type="number" class="chat-text-input" id="chat-user-input" placeholder="직접 입력 (원)"
          onkeydown="if(event.key==='Enter'){CHATBOT.submitTextInput();}">
        <button class="btn btn-primary btn-sm" onclick="CHATBOT.submitTextInput()">확인</button>
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showPriceButtons() {
    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-quick-btns">
        ${['10,000','30,000','50,000','100,000','150,000','200,000','300,000','500,000'].map(v => {
          const num = parseInt(v.replace(/,/g, ''));
          return `<button class="chat-quick-btn" onclick="CHATBOT.handleConsultingInput('${num}')">${formatCurrency(num)}</button>`;
        }).join('')}
      </div>
      <div class="chat-input-row" style="margin-top:8px">
        <input type="number" class="chat-text-input" id="chat-user-input" placeholder="직접 입력 (원)"
          onkeydown="if(event.key==='Enter'){CHATBOT.submitTextInput();}">
        <button class="btn btn-primary btn-sm" onclick="CHATBOT.submitTextInput()">확인</button>
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  showFrequencyButtons() {
    const area = document.getElementById('chat-input-area');
    if (!area) return;
    area.innerHTML = `
      <div class="chat-quick-btns">
        ${Object.entries(FREQUENCY_LABELS).map(([key, label]) => `
          <button class="chat-quick-btn freq-btn" onclick="CHATBOT.handleConsultingInput('${key}')">${label}</button>
        `).join('')}
      </div>
    `;
    area.style.display = 'block';
    this.scrollToBottom();
  },

  hideInput() {
    const area = document.getElementById('chat-input-area');
    if (area) { area.innerHTML = ''; area.style.display = 'none'; }
  },

  hideOptions() {
    const area = document.getElementById('chat-options-area');
    if (area) { area.innerHTML = ''; area.style.display = 'none'; }
    this.hideInput();
  },

  scrollToBottom() {
    setTimeout(() => {
      const wrap = document.getElementById('chat-scroll-wrap');
      if (wrap) wrap.scrollTop = wrap.scrollHeight;
    }, 50);
  },

  getCategoryName(catId) {
    for (const cats of Object.values(EQUIPMENT_CATEGORIES)) {
      const found = cats.find(c => c.id === catId);
      if (found) return found.name;
    }
    return catId;
  }
};
