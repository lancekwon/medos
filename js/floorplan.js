// MedOS Floor Plan Engine
// Upload blueprint → draw rooms → assign equipment

const ROOM_TYPES = [
  { id: 'waiting', name: '대기실', color: '#DBEAFE', border: '#3B82F6', icon: '🪑' },
  { id: 'consultation', name: '진료실', color: '#DCFCE7', border: '#22C55E', icon: '🩺' },
  { id: 'treatment', name: '시술실', color: '#FEF3C7', border: '#F59E0B', icon: '💉' },
  { id: 'surgery', name: '수술실', color: '#FCE7F3', border: '#EC4899', icon: '🏥' },
  { id: 'ward', name: '병실', color: '#E0E7FF', border: '#6366F1', icon: '🛏' },
  { id: 'xray', name: '영상실', color: '#CFFAFE', border: '#06B6D4', icon: '📷' },
  { id: 'lab', name: '검사실', color: '#F3E8FF', border: '#A855F7', icon: '🔬' },
  { id: 'office', name: '원장실', color: '#FFF7ED', border: '#F97316', icon: '👔' },
  { id: 'nurse', name: '간호사실', color: '#ECFDF5', border: '#10B981', icon: '👩‍⚕' },
  { id: 'storage', name: '창고/장비실', color: '#F1F5F9', border: '#64748B', icon: '📦' },
  { id: 'reception', name: '접수/수납', color: '#FEF2F2', border: '#EF4444', icon: '🖥' },
  { id: 'other', name: '기타', color: '#F8FAFC', border: '#94A3B8', icon: '📍' }
];

const FLOORPLAN = {
  image: null,
  imageDataURL: null,
  rooms: [],
  drawingMode: false,
  drawStart: null,
  drawCurrent: null,
  selectedRoom: null,
  selectedRoomType: 'consultation',
  viewMode: 'blueprint', // 'blueprint' | 'illustration'
  canvas: null,
  ctx: null,
  scale: 1,
  imgWidth: 0,
  imgHeight: 0,

  init() {
    this.loadFromStorage();
    this.render();
  },

  loadFromStorage() {
    try {
      const saved = localStorage.getItem('medos_floorplan');
      if (saved) {
        const data = JSON.parse(saved);
        this.rooms = data.rooms || [];
        this.imageDataURL = data.imageDataURL || null;
      }
    } catch (e) { /* ignore */ }
  },

  saveToStorage() {
    localStorage.setItem('medos_floorplan', JSON.stringify({
      rooms: this.rooms,
      imageDataURL: this.imageDataURL
    }));
  },

  render() {
    const container = document.getElementById('floorplan-section');
    if (!container) return;

    if (!this.imageDataURL && this.rooms.length === 0) {
      container.innerHTML = this.renderUploadState();
      return;
    }

    container.innerHTML = `
      <div class="fp-toolbar">
        <div class="fp-toolbar-left">
          <button class="btn btn-sm ${this.viewMode === 'blueprint' ? 'btn-primary' : 'btn-secondary'}"
            onclick="FLOORPLAN.setViewMode('blueprint')">도면 보기</button>
          <button class="btn btn-sm ${this.viewMode === 'illustration' ? 'btn-primary' : 'btn-secondary'}"
            onclick="FLOORPLAN.setViewMode('illustration')">일러스트 보기</button>
        </div>
        <div class="fp-toolbar-right">
          ${this.viewMode === 'blueprint' ? `
            <button class="btn btn-outline btn-sm ${this.drawingMode ? 'drawing-active' : ''}"
              onclick="FLOORPLAN.toggleDrawing()" id="draw-toggle-btn">
              ${this.drawingMode ? '✓ 그리기 중...' : '+ 실 추가'}
            </button>
          ` : ''}
          <button class="btn btn-secondary btn-sm" onclick="FLOORPLAN.changeImage()">도면 변경</button>
          <button class="btn btn-danger btn-sm" onclick="FLOORPLAN.resetAll()">초기화</button>
        </div>
      </div>

      ${this.drawingMode ? this.renderRoomTypeSelector() : ''}

      <div class="fp-canvas-wrap" id="fp-canvas-wrap">
        ${this.viewMode === 'blueprint' ? this.renderBlueprintView() : this.renderIllustrationView()}
      </div>

      ${this.renderRoomList()}
    `;

    if (this.viewMode === 'blueprint') {
      this.initCanvas();
    }
  },

  renderUploadState() {
    return `
      <div class="fp-upload-zone" id="fp-drop-zone"
        onclick="document.getElementById('fp-file-input').click();"
        ondragover="event.preventDefault();this.classList.add('dragover');"
        ondragleave="this.classList.remove('dragover');"
        ondrop="event.preventDefault();this.classList.remove('dragover');FLOORPLAN.handleDrop(event);">
        <input type="file" id="fp-file-input" accept="image/*" style="display:none;"
          onchange="FLOORPLAN.handleFileSelect(event)">
        <div class="fp-upload-icon">🏗</div>
        <div class="fp-upload-title">병원 도면을 업로드하세요</div>
        <div class="fp-upload-desc">
          도면 이미지를 드래그하거나 클릭하여 업로드하면<br>
          실별로 구역을 나누고 장비를 배치할 수 있습니다.
        </div>
        <div class="fp-upload-formats">PNG, JPG, SVG 지원</div>
        <div style="margin-top:16px;">
          <button class="btn btn-outline btn-sm" onclick="event.stopPropagation();FLOORPLAN.loadDemo();">
            데모 도면으로 시작
          </button>
        </div>
      </div>
    `;
  },

  renderRoomTypeSelector() {
    return `
      <div class="fp-room-type-bar">
        <span class="fp-room-type-label">실 유형:</span>
        <div class="fp-room-type-list">
          ${ROOM_TYPES.map(rt => `
            <button class="fp-room-type-btn ${this.selectedRoomType === rt.id ? 'selected' : ''}"
              style="--room-color:${rt.color};--room-border:${rt.border};"
              onclick="FLOORPLAN.selectedRoomType='${rt.id}';FLOORPLAN.render();">
              ${rt.icon} ${rt.name}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderBlueprintView() {
    return `<canvas id="fp-canvas" class="fp-canvas"></canvas>`;
  },

  renderIllustrationView() {
    if (this.rooms.length === 0) {
      return `
        <div class="fp-empty-rooms">
          <p>아직 구역이 없습니다. "도면 보기"에서 실을 추가해주세요.</p>
        </div>`;
    }

    // Calculate bounding box of all rooms
    let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
    this.rooms.forEach(r => {
      minX = Math.min(minX, r.x);
      minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w);
      maxY = Math.max(maxY, r.y + r.h);
    });
    const pad = 30;
    const totalW = maxX - minX + pad * 2;
    const totalH = maxY - minY + pad * 2;

    const svgRooms = this.rooms.map((room, idx) => {
      const rt = ROOM_TYPES.find(t => t.id === room.type) || ROOM_TYPES[ROOM_TYPES.length - 1];
      const rx = room.x - minX + pad;
      const ry = room.y - minY + pad;
      const eqInRoom = this.getEquipmentInRoom(room.id);
      const eqCount = eqInRoom.length;

      return `
        <g class="fp-ill-room" onclick="FLOORPLAN.selectRoom('${room.id}')"
           style="cursor:pointer;">
          <rect x="${rx}" y="${ry}" width="${room.w}" height="${room.h}"
            rx="6" ry="6"
            fill="${rt.color}" stroke="${rt.border}" stroke-width="2"
            class="fp-ill-rect ${this.selectedRoom === room.id ? 'selected' : ''}" />
          <text x="${rx + room.w/2}" y="${ry + room.h/2 - 10}"
            text-anchor="middle" font-size="13" font-weight="600" fill="${rt.border}">
            ${rt.icon} ${room.name || rt.name}
          </text>
          <text x="${rx + room.w/2}" y="${ry + room.h/2 + 10}"
            text-anchor="middle" font-size="11" fill="#64748B">
            ${eqCount > 0 ? `장비 ${eqCount}대` : ''}
          </text>
          ${eqInRoom.length > 0 ? this.renderEquipmentIcons(eqInRoom, rx, ry, room.w, room.h) : ''}
        </g>`;
    }).join('');

    return `
      <div class="fp-illustration">
        <svg viewBox="0 0 ${totalW} ${totalH}" class="fp-ill-svg" preserveAspectRatio="xMidYMid meet">
          <!-- Wall outline -->
          <rect x="${pad - 4}" y="${pad - 4}" width="${maxX - minX + 8}" height="${maxY - minY + 8}"
            rx="10" ry="10" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-dasharray="8,4"/>
          ${svgRooms}
        </svg>
      </div>`;
  },

  renderEquipmentIcons(eqList, rx, ry, rw, rh) {
    const maxShow = 4;
    const shown = eqList.slice(0, maxShow);
    const startY = ry + rh / 2 + 22;
    const spacing = 14;
    const startX = rx + rw / 2 - ((shown.length - 1) * spacing) / 2;

    return shown.map((eq, i) => `
      <circle cx="${startX + i * spacing}" cy="${startY}" r="5"
        fill="#2563EB" opacity="0.6">
        <title>${eq.name}</title>
      </circle>
    `).join('') + (eqList.length > maxShow ? `
      <text x="${startX + maxShow * spacing}" y="${startY + 4}"
        font-size="9" fill="#64748B">+${eqList.length - maxShow}</text>
    ` : '');
  },

  renderRoomList() {
    if (this.rooms.length === 0) return '';

    const selectedRoom = this.rooms.find(r => r.id === this.selectedRoom);

    return `
      <div class="fp-room-panel">
        <div class="fp-room-tabs">
          ${this.rooms.map(r => {
            const rt = ROOM_TYPES.find(t => t.id === r.type) || ROOM_TYPES[ROOM_TYPES.length - 1];
            const eqCount = this.getEquipmentInRoom(r.id).length;
            return `
              <button class="fp-room-tab ${this.selectedRoom === r.id ? 'active' : ''}"
                style="--room-border:${rt.border};--room-color:${rt.color};"
                onclick="FLOORPLAN.selectRoom('${r.id}')">
                ${rt.icon} ${r.name || rt.name}
                ${eqCount > 0 ? `<span class="fp-room-tab-count">${eqCount}</span>` : ''}
              </button>`;
          }).join('')}
        </div>

        ${selectedRoom ? this.renderRoomDetail(selectedRoom) : `
          <div style="padding:20px;text-align:center;color:var(--gray-400);font-size:14px;">
            실을 선택하면 장비를 배치할 수 있습니다.
          </div>
        `}
      </div>
    `;
  },

  renderRoomDetail(room) {
    const rt = ROOM_TYPES.find(t => t.id === room.type) || ROOM_TYPES[ROOM_TYPES.length - 1];
    const eqInRoom = this.getEquipmentInRoom(room.id);
    const unassigned = equipmentList.filter(e => !this.isEquipmentAssigned(e.id) || this.getEquipmentRoom(e.id) === room.id);
    const available = equipmentList.filter(e => !this.isEquipmentAssigned(e.id));

    return `
      <div class="fp-room-detail animate-in">
        <div class="fp-room-detail-header">
          <div>
            <div class="fp-room-detail-name">
              <span style="color:${rt.border}">${rt.icon}</span>
              <input type="text" class="fp-room-name-input" value="${room.name || rt.name}"
                onchange="FLOORPLAN.renameRoom('${room.id}', this.value)"
                placeholder="실 이름 입력">
            </div>
            <div class="fp-room-detail-type">
              <select class="form-select" style="padding:4px 8px;font-size:12px;"
                onchange="FLOORPLAN.changeRoomType('${room.id}', this.value)">
                ${ROOM_TYPES.map(t => `<option value="${t.id}" ${room.type === t.id ? 'selected' : ''}>${t.icon} ${t.name}</option>`).join('')}
              </select>
            </div>
          </div>
          <button class="btn btn-danger btn-sm" onclick="FLOORPLAN.deleteRoom('${room.id}')">삭제</button>
        </div>

        <div class="fp-room-equipment">
          <div class="fp-room-eq-title">배치된 장비 (${eqInRoom.length})</div>
          ${eqInRoom.length === 0 ? `
            <div class="fp-room-eq-empty">아래에서 장비를 선택하여 이 실에 배치하세요.</div>
          ` : `
            <div class="fp-room-eq-list">
              ${eqInRoom.map(eq => `
                <div class="fp-room-eq-item">
                  <div class="fp-room-eq-info">
                    <span class="fp-room-eq-name">${eq.name}</span>
                    <span class="fp-room-eq-mfr">${eq.manufacturer || ''}</span>
                  </div>
                  <button class="btn btn-danger btn-sm" style="padding:2px 8px;font-size:11px;"
                    onclick="FLOORPLAN.unassignEquipment('${eq.id}')">해제</button>
                </div>
              `).join('')}
            </div>
          `}

          ${available.length > 0 ? `
            <div class="fp-room-eq-add">
              <div class="fp-room-eq-title" style="margin-top:12px;">미배치 장비</div>
              <div class="fp-room-eq-available">
                ${available.map(eq => `
                  <button class="fp-room-eq-add-btn"
                    onclick="FLOORPLAN.assignEquipment('${eq.id}', '${room.id}')">
                    + ${eq.name}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>`;
  },

  // ── Canvas ──

  initCanvas() {
    const canvas = document.getElementById('fp-canvas');
    if (!canvas) return;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    const wrap = document.getElementById('fp-canvas-wrap');
    const wrapW = wrap.clientWidth;

    if (this.imageDataURL) {
      const img = new Image();
      img.onload = () => {
        this.image = img;
        this.scale = wrapW / img.width;
        this.imgWidth = img.width;
        this.imgHeight = img.height;
        canvas.width = wrapW;
        canvas.height = img.height * this.scale;
        this.drawCanvas();
      };
      img.src = this.imageDataURL;
    } else {
      canvas.width = wrapW;
      canvas.height = 500;
      this.scale = 1;
      this.drawCanvas();
    }

    // Events
    canvas.onmousedown = (e) => this.onMouseDown(e);
    canvas.onmousemove = (e) => this.onMouseMove(e);
    canvas.onmouseup = (e) => this.onMouseUp(e);

    // Touch events
    canvas.ontouchstart = (e) => { e.preventDefault(); this.onMouseDown(this.touchToMouse(e)); };
    canvas.ontouchmove = (e) => { e.preventDefault(); this.onMouseMove(this.touchToMouse(e)); };
    canvas.ontouchend = (e) => { e.preventDefault(); this.onMouseUp(this.touchToMouse(e)); };
  },

  touchToMouse(e) {
    const touch = e.touches[0] || e.changedTouches[0];
    const rect = this.canvas.getBoundingClientRect();
    return { offsetX: touch.clientX - rect.left, offsetY: touch.clientY - rect.top };
  },

  drawCanvas() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const c = this.canvas;
    ctx.clearRect(0, 0, c.width, c.height);

    // Background
    if (this.image) {
      ctx.globalAlpha = 0.35;
      ctx.drawImage(this.image, 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, c.width, c.height);
      // Grid
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 0.5;
      for (let x = 0; x < c.width; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke();
      }
      for (let y = 0; y < c.height; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke();
      }
    }

    // Draw rooms
    this.rooms.forEach(room => {
      const rt = ROOM_TYPES.find(t => t.id === room.type) || ROOM_TYPES[ROOM_TYPES.length - 1];
      const sx = room.x * this.scale;
      const sy = room.y * this.scale;
      const sw = room.w * this.scale;
      const sh = room.h * this.scale;

      // Fill
      ctx.fillStyle = rt.color;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      this.roundRect(ctx, sx, sy, sw, sh, 4);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Border
      ctx.strokeStyle = this.selectedRoom === room.id ? '#1E40AF' : rt.border;
      ctx.lineWidth = this.selectedRoom === room.id ? 3 : 2;
      ctx.beginPath();
      this.roundRect(ctx, sx, sy, sw, sh, 4);
      ctx.stroke();

      // Label
      const eqCount = this.getEquipmentInRoom(room.id).length;
      const label = `${rt.icon} ${room.name || rt.name}`;
      const sub = eqCount > 0 ? `장비 ${eqCount}대` : '';

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, sx + sw / 2, sy + sh / 2 - (sub ? 4 : 2));

      if (sub) {
        ctx.fillStyle = '#64748B';
        ctx.font = '11px -apple-system, sans-serif';
        ctx.fillText(sub, sx + sw / 2, sy + sh / 2 + 14);
      }
    });

    // Drawing preview
    if (this.drawingMode && this.drawStart && this.drawCurrent) {
      const rt = ROOM_TYPES.find(t => t.id === this.selectedRoomType) || ROOM_TYPES[0];
      const x = Math.min(this.drawStart.x, this.drawCurrent.x);
      const y = Math.min(this.drawStart.y, this.drawCurrent.y);
      const w = Math.abs(this.drawCurrent.x - this.drawStart.x);
      const h = Math.abs(this.drawCurrent.y - this.drawStart.y);

      ctx.fillStyle = rt.color;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = rt.border;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
    }
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  },

  // ── Mouse Events ──

  onMouseDown(e) {
    const x = e.offsetX;
    const y = e.offsetY;

    if (this.drawingMode) {
      this.drawStart = { x, y };
      this.drawCurrent = { x, y };
      return;
    }

    // Click on room to select
    const clicked = this.findRoomAt(x / this.scale, y / this.scale);
    this.selectedRoom = clicked ? clicked.id : null;
    this.render();
  },

  onMouseMove(e) {
    if (!this.drawingMode || !this.drawStart) return;
    this.drawCurrent = { x: e.offsetX, y: e.offsetY };
    this.drawCanvas();
  },

  onMouseUp(e) {
    if (!this.drawingMode || !this.drawStart) return;

    const x1 = this.drawStart.x / this.scale;
    const y1 = this.drawStart.y / this.scale;
    const x2 = e.offsetX / this.scale;
    const y2 = e.offsetY / this.scale;

    const w = Math.abs(x2 - x1);
    const h = Math.abs(y2 - y1);

    if (w > 20 && h > 20) {
      const rt = ROOM_TYPES.find(t => t.id === this.selectedRoomType);
      const room = {
        id: 'room-' + Date.now(),
        type: this.selectedRoomType,
        name: rt ? rt.name : '실',
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        w, h,
        equipment: []
      };
      this.rooms.push(room);
      this.selectedRoom = room.id;
      this.saveToStorage();
    }

    this.drawStart = null;
    this.drawCurrent = null;
    this.render();
  },

  findRoomAt(x, y) {
    // Reverse order (top-most first)
    for (let i = this.rooms.length - 1; i >= 0; i--) {
      const r = this.rooms[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return r;
      }
    }
    return null;
  },

  // ── Actions ──

  toggleDrawing() {
    this.drawingMode = !this.drawingMode;
    this.render();
  },

  setViewMode(mode) {
    this.viewMode = mode;
    this.render();
  },

  selectRoom(roomId) {
    this.selectedRoom = this.selectedRoom === roomId ? null : roomId;
    this.render();
  },

  renameRoom(roomId, name) {
    const room = this.rooms.find(r => r.id === roomId);
    if (room) { room.name = name; this.saveToStorage(); }
  },

  changeRoomType(roomId, typeId) {
    const room = this.rooms.find(r => r.id === roomId);
    if (room) {
      room.type = typeId;
      const rt = ROOM_TYPES.find(t => t.id === typeId);
      if (rt && room.name === '') room.name = rt.name;
      this.saveToStorage();
      this.render();
    }
  },

  deleteRoom(roomId) {
    this.rooms = this.rooms.filter(r => r.id !== roomId);
    if (this.selectedRoom === roomId) this.selectedRoom = null;
    this.saveToStorage();
    this.render();
  },

  assignEquipment(eqId, roomId) {
    // Remove from other rooms first
    this.rooms.forEach(r => {
      r.equipment = r.equipment.filter(id => id !== eqId);
    });
    const room = this.rooms.find(r => r.id === roomId);
    if (room) {
      room.equipment.push(eqId);
      this.saveToStorage();
      this.render();
    }
  },

  unassignEquipment(eqId) {
    this.rooms.forEach(r => {
      r.equipment = r.equipment.filter(id => id !== eqId);
    });
    this.saveToStorage();
    this.render();
  },

  getEquipmentInRoom(roomId) {
    const room = this.rooms.find(r => r.id === roomId);
    if (!room) return [];
    return room.equipment
      .map(eqId => equipmentList.find(e => e.id === eqId))
      .filter(Boolean);
  },

  isEquipmentAssigned(eqId) {
    return this.rooms.some(r => r.equipment.includes(eqId));
  },

  getEquipmentRoom(eqId) {
    const room = this.rooms.find(r => r.equipment.includes(eqId));
    return room ? room.id : null;
  },

  // ── File Handling ──

  handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) this.loadImage(file);
  },

  handleDrop(e) {
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) this.loadImage(file);
  },

  loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imageDataURL = e.target.result;
      this.saveToStorage();
      this.render();
    };
    reader.readAsDataURL(file);
  },

  changeImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => this.handleFileSelect(e);
    input.click();
  },

  resetAll() {
    if (!confirm('도면과 모든 실 배치가 초기화됩니다. 계속하시겠습니까?')) return;
    this.image = null;
    this.imageDataURL = null;
    this.rooms = [];
    this.selectedRoom = null;
    localStorage.removeItem('medos_floorplan');
    this.render();
  },

  loadDemo() {
    // Create a simple demo floor plan using canvas
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 600;
    const ctx = c.getContext('2d');

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 900, 600);

    // Outer walls
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 820, 520);

    // Inner walls
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#475569';

    // Horizontal dividers
    ctx.beginPath();
    ctx.moveTo(40, 260); ctx.lineTo(560, 260); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(560, 40); ctx.lineTo(560, 560); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(560, 340); ctx.lineTo(860, 340); ctx.stroke();

    // More dividers
    ctx.beginPath();
    ctx.moveTo(250, 40); ctx.lineTo(250, 260); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(400, 40); ctx.lineTo(400, 260); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(250, 260); ctx.lineTo(250, 560); ctx.stroke();

    // Door indicators
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1;
    const doors = [[245, 140], [395, 140], [248, 400], [555, 180], [555, 450], [700, 335]];
    doors.forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, 15, 0, Math.PI / 2);
      ctx.stroke();
    });

    // Room labels (light gray)
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('진료실 1', 145, 155);
    ctx.fillText('진료실 2', 325, 155);
    ctx.fillText('시술실', 480, 155);
    ctx.fillText('대기실', 145, 420);
    ctx.fillText('접수', 400, 420);
    ctx.fillText('원장실', 710, 190);
    ctx.fillText('수술실', 710, 460);

    this.imageDataURL = c.toDataURL('image/png');

    // Pre-create rooms
    this.rooms = [
      { id: 'room-d1', type: 'consultation', name: '진료실 1', x: 45, y: 45, w: 200, h: 210, equipment: [] },
      { id: 'room-d2', type: 'consultation', name: '진료실 2', x: 255, y: 45, w: 140, h: 210, equipment: [] },
      { id: 'room-d3', type: 'treatment', name: '시술실', x: 405, y: 45, w: 150, h: 210, equipment: [] },
      { id: 'room-d4', type: 'waiting', name: '대기실', x: 45, y: 265, w: 200, h: 290, equipment: [] },
      { id: 'room-d5', type: 'reception', name: '접수/수납', x: 255, y: 265, w: 300, h: 290, equipment: [] },
      { id: 'room-d6', type: 'office', name: '원장실', x: 565, y: 45, w: 290, h: 290, equipment: [] },
      { id: 'room-d7', type: 'surgery', name: '수술실', x: 565, y: 345, w: 290, h: 210, equipment: [] }
    ];

    this.saveToStorage();
    this.render();
    showToast('데모 도면이 로드되었습니다.');
  }
};
