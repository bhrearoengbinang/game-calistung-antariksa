'use strict';
// =========================================================================
// 15. TAB 7 — ARENA MINI-GAME (JEMBATAN BINTANG, TIMBANG KARGO, PUZZLE)
// =========================================================================
let activeMiniGame = 'jembatan';
let bridgeTimer = null;
let scaleTimer = null;
let puzzleTimer = null;

function clearMiniTimers() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  if (scaleTimer)  { clearTimeout(scaleTimer);  scaleTimer = null; }
  if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
}

function renderArcadeHub() {
  switchMiniGame(activeMiniGame);
}

function switchMiniGame(name) {
  clearMiniTimers();
  activeMiniGame = name;
  document.querySelectorAll('.mini-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`mini-${name}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.mini-tab-btn').forEach(btn => {
    const on = btn.dataset.mini === name;
    btn.style.background = on ? 'rgba(93, 144, 181, 0.24)' : 'var(--card)';
    btn.style.borderColor = on ? '#5D90B5' : 'var(--border)';
  });

  if (name === 'jembatan') initJembatanGame();
  if (name === 'timbang') initTimbangGame();
  if (name === 'puzzle') initPuzzleGame(true);
}

// -------------------------------------------------------------------------
// MINI-GAME 1: RAKIT JEMBATAN BINTANG (POLA VARIATIF: ABAB, AAB, ABB, ABC, AABB)
// -------------------------------------------------------------------------
const BRIDGE_ITEMS = [
  { id: 'star_y',   sticker: 'star_smile', name: 'Bintang Kuning', bg: '#F7EBC6' },
  { id: 'moon_b',   sticker: 'moon',       name: 'Bulan Biru',     bg: '#DCEAF4' },
  { id: 'planet_r', sticker: 'planet',     name: 'Planet Cincin',  bg: '#F4DFD8' },
  { id: 'heart_p',  sticker: 'heart',      name: 'Hati Pink',      bg: '#F6E0EA' },
  { id: 'leaf_g',   sticker: 'aurora',     name: 'Aurora Hijau',   bg: '#DCEFE3' },
  { id: 'gem_c',    sticker: 'crystal',    name: 'Kristal Biru',   bg: '#CFE8F5' }
];
const BRIDGE_PATTERNS = [
  { id: 'abab', make: (a, b) => [a, b, a, b, a, b],            label: 'Selang-seling' },
  { id: 'aab',  make: (a, b) => [a, a, b, a, a, b],            label: 'Dua–Satu' },
  { id: 'abb',  make: (a, b) => [a, b, b, a, b, b],            label: 'Satu–Dua' },
  { id: 'abc',  make: (a, b, c) => [a, b, c, a, b, c],         label: 'Tiga Berulang' },
  { id: 'aabb', make: (a, b) => [a, a, b, b, a, a],            label: 'Kembar Dua' }
];
let bridgeAnswer = null;
let bridgeLocked = false;
let lastBridgePatternId = '';

function initJembatanGame() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  bridgeLocked = false;
  const rowEl = document.getElementById('bridge-pattern-row');
  const choicesEl = document.getElementById('bridge-choices');
  const fbEl = document.getElementById('bridge-feedback');
  if (!rowEl || !choicesEl) return;

  const pool = [...BRIDGE_ITEMS].sort(() => Math.random() - 0.5);
  const a = pool[0], b = pool[1], c = pool[2];

  // Pick a pattern different from the previous round
  const patPool = BRIDGE_PATTERNS.filter(p => p.id !== lastBridgePatternId);
  const pat = patPool[Math.floor(Math.random() * patPool.length)];
  lastBridgePatternId = pat.id;

  const fullSeq = pat.make(a, b, c);
  // Vary the missing slot position: end (index 5), index 4, or middle (index 3)
  const possibleMissing = [fullSeq.length - 1, fullSeq.length - 2, 3];
  const missIdx = possibleMissing[Math.floor(Math.random() * possibleMissing.length)];
  bridgeAnswer = fullSeq[missIdx];

  rowEl.innerHTML = '';
  fullSeq.forEach((item, idx) => {
    const slot = document.createElement('div');
    if (idx === missIdx) {
      slot.id = 'bridge-missing-slot';
      slot.className = 'bridge-tile rounded-2xl border-2 border-dashed flex items-center justify-center anim-float';
      slot.style.borderColor = '#FFD15C';
      slot.style.background = 'rgba(255, 240, 178, 0.24)';
      slot.style.boxShadow = '0 0 14px rgba(255, 209, 92, 0.45)';
      slot.innerHTML = uiIcon('question', 28);
    } else {
      slot.className = 'bridge-tile rounded-2xl border-2 flex items-center justify-center shadow-md';
      slot.style.borderColor = 'rgba(255, 255, 255, 0.72)';
      slot.style.background = item.bg;
      slot.innerHTML = stickerIcon(item.sticker, 34);
    }
    rowEl.appendChild(slot);
  });

  // 3 choices (1 correct + 2 distractors)
  const opts = [bridgeAnswer, ...pool.filter(x => x.id !== bridgeAnswer.id).slice(0, 2)].sort(() => Math.random() - 0.5);
  choicesEl.innerHTML = '';
  fbEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;"><span>Pola: <strong>${pat.label}</strong> · Lengkapi kotak</span>${uiIcon('question', 16)}<span>untuk menyambung jembatan!</span></span>`;
  fbEl.style.color = 'var(--muted-foreground)';

  opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-btn w-20 h-20 rounded-2xl border-2 border-[var(--border)] flex flex-col items-center justify-center transition hover:opacity-90';
    btn.style.background = opt.bg;
    btn.innerHTML = stickerIcon(opt.sticker, 48);
    btn.addEventListener('click', () => {
      if (bridgeLocked) return;
      if (opt.id === bridgeAnswer.id) {
        bridgeLocked = true;
        const miss = document.getElementById('bridge-missing-slot');
        if (miss) {
          miss.innerHTML = stickerIcon(opt.sticker, 34);
          miss.style.borderStyle = 'solid';
          miss.style.borderColor = '#5B8C68';
          miss.style.background = opt.bg;
          miss.style.boxShadow = '0 0 16px rgba(110, 230, 155, 0.65)';
          miss.classList.remove('anim-float');
        }
        sfx.success();
        fbEl.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${uiIcon('sparkle', 18)}<span>Jembatan bintang tersambung! Hebat!</span></span>`;
        fbEl.style.color = '#3F7D55';
        state.stats.bridgeWins = (state.stats.bridgeWins || 0) + 1;
        awardMissionReward('Jembatan Bintang', 1, 2);

        let advanced = false;
        const goNext = () => {
          if (advanced) return;
          advanced = true;
          if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
          if (activeMiniGame === 'jembatan') initJembatanGame();
        };
        bridgeTimer = setTimeout(goNext, 1150);
        speak('Hebat!', {
          excited: true,
          onEnd: () => {
            if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
            bridgeTimer = setTimeout(goNext, 250);
          }
        });
      } else {
        bridgeLocked = true;
        sfx.softNo();
        btn.classList.add('anim-wobble');
        setTimeout(() => btn.classList.remove('anim-wobble'), 360);
        fbEl.textContent = 'Kurang tepat.';
        fbEl.style.color = '#C86455';
        let bridgeWrongAdv = false;
        const goNextBridge = () => {
          if (bridgeWrongAdv) return;
          bridgeWrongAdv = true;
          if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
          if (activeMiniGame === 'jembatan') initJembatanGame();
        };
        bridgeTimer = setTimeout(goNextBridge, 3800);
        speak('Kurang tepat', {
          onEnd: () => {
            if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
            bridgeTimer = setTimeout(goNextBridge, 700);
          }
        });
      }
    });
    choicesEl.appendChild(btn);
  });
}

// -------------------------------------------------------------------------
// MINI-GAME 2: TIMBANG KARGO PLANET (TRANSISI CEPAT ~1 DETIK)
// -------------------------------------------------------------------------
let scaleCorrectSide = 'left';
let scaleLocked = false;

function initTimbangGame() {
  if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
  scaleLocked = false;
  const promptEl = document.getElementById('scale-prompt');
  const leftEl = document.getElementById('scale-box-left');
  const rightEl = document.getElementById('scale-box-right');
  const fbEl = document.getElementById('scale-feedback');
  if (!leftEl || !rightEl) return;

  const isSizeMode = Math.random() < 0.35;
  const askMore = Math.random() < 0.5;
  const cargoPool = ['star_smile', 'planet', 'comet', 'crystal', 'rocket'];
  const cargoId = cargoPool[Math.floor(Math.random() * cargoPool.length)];

  leftEl.style.borderColor = 'var(--border)';
  rightEl.style.borderColor = 'var(--border)';
  fbEl.textContent = 'Ketuk peti yang benar!';
  fbEl.style.color = 'var(--muted-foreground)';

  if (isSizeMode) {
    const leftBig = Math.random() < 0.5;
    scaleCorrectSide = (askMore ? leftBig : !leftBig) ? 'left' : 'right';
    promptEl.textContent = askMore ? `Mana yang lebih BESAR?` : `Mana yang lebih KECIL?`;
    leftEl.innerHTML = stickerIcon(cargoId, leftBig ? 74 : 34);
    rightEl.innerHTML = stickerIcon(cargoId, leftBig ? 34 : 74);
  } else {
    let a = 1 + Math.floor(Math.random() * 5);
    let b = 1 + Math.floor(Math.random() * 5);
    if (a === b) b = a === 5 ? 4 : a + 1;
    scaleCorrectSide = (askMore ? a > b : a < b) ? 'left' : 'right';
    promptEl.textContent = askMore ? `Mana yang lebih BANYAK?` : `Mana yang lebih SEDIKIT?`;
    leftEl.innerHTML = `<div class="flex flex-wrap justify-center items-center gap-1.5">${Array(a).fill(stickerIcon(cargoId, 38)).join('')}</div>`;
    rightEl.innerHTML = `<div class="flex flex-wrap justify-center items-center gap-1.5">${Array(b).fill(stickerIcon(cargoId, 38)).join('')}</div>`;
  }

  speak(promptEl.textContent);
}

function handleScalePick(side) {
  if (scaleLocked) return;
  const fbEl = document.getElementById('scale-feedback');
  const box = document.getElementById(side === 'left' ? 'scale-box-left' : 'scale-box-right');
  if (side === scaleCorrectSide) {
    scaleLocked = true;
    if (box) box.style.borderColor = '#5B8C68';
    sfx.success();
    fbEl.innerHTML = `<span class="inline-flex items-center gap-1">${uiIcon('check', 16)}<span>Hebat!</span></span>`;
    fbEl.style.color = '#5B8C68';
    state.stats.scaleWins = (state.stats.scaleWins || 0) + 1;
    awardMissionReward('Timbang Kargo', 1, 2);

    let scaleAdvanced = false;
    const goNextScale = () => {
      if (scaleAdvanced) return;
      scaleAdvanced = true;
      if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
      if (activeMiniGame === 'timbang') initTimbangGame();
    };
    scaleTimer = setTimeout(goNextScale, 1150);
    speak('Hebat!', {
      excited: true,
      onEnd: () => {
        if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
        scaleTimer = setTimeout(goNextScale, 250);
      }
    });
  } else {
    scaleLocked = true;
    if (box) {
      box.style.borderColor = '#C86455';
      box.classList.add('anim-wobble');
      setTimeout(() => box.classList.remove('anim-wobble'), 360);
    }
    sfx.softNo();
    fbEl.textContent = 'Kurang tepat.';
    fbEl.style.color = '#C86455';
    let scaleWrongAdv = false;
    const goNextScaleWrong = () => {
      if (scaleWrongAdv) return;
      scaleWrongAdv = true;
      if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
      if (activeMiniGame === 'timbang') initTimbangGame();
    };
    scaleTimer = setTimeout(goNextScaleWrong, 3800);
    speak('Kurang tepat', {
      onEnd: () => {
        if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
        scaleTimer = setTimeout(goNextScaleWrong, 700);
      }
    });
  }
}

// -------------------------------------------------------------------------
// MINI-GAME 3: PUZZLE ANTARIKSA (RANDOM + DRAG-DROP ANTI-SCROLL HP!)
// -------------------------------------------------------------------------
const SHAPE_SVGS = {
  triangle:  col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><polygon points="32,8 56,52 8,52" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  rect:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><rect x="12" y="10" width="40" height="44" rx="5" fill="${col}" stroke="#2B3240" stroke-width="3.5"/></svg>`,
  circle:    col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><circle cx="32" cy="32" r="22" fill="${col}" stroke="#2B3240" stroke-width="3.5"/></svg>`,
  fin:       col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><path d="M18 14 L52 40 L52 54 L18 46 Z" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  dome:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><path d="M10 44 A22 22 0 0 1 54 44 Z" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  oval:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><ellipse cx="32" cy="32" rx="26" ry="13" fill="${col}" stroke="#2B3240" stroke-width="3.5"/></svg>`,
  star:      () => `<img src="./assets/puzzle/pz_star.png" alt="Bintang" width="46" height="46" style="width:46px;height:46px;object-fit:contain;pointer-events:none" draggable="false" />`,
  diamond:   () => `<img src="./assets/puzzle/pz_diamond.png" alt="Belah Ketupat" width="46" height="46" style="width:46px;height:46px;object-fit:contain;pointer-events:none" draggable="false" />`,
  hexagon:   () => `<img src="./assets/puzzle/pz_hex.png" alt="Segi Enam" width="46" height="46" style="width:46px;height:46px;object-fit:contain;pointer-events:none" draggable="false" />`,
  ring:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><ellipse cx="32" cy="32" rx="26" ry="10" transform="rotate(-16 32 32)" fill="none" stroke="${col}" stroke-width="7"/></svg>`,
  blade:     col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><rect x="25" y="8" width="14" height="48" rx="7" fill="${col}" stroke="#2B3240" stroke-width="3.5"/></svg>`,
  handle:    col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><rect x="24" y="10" width="16" height="44" rx="4" fill="${col}" stroke="#2B3240" stroke-width="3.5"/><line x1="24" y1="24" x2="40" y2="24" stroke="#2B3240" stroke-width="2.5"/><line x1="24" y1="38" x2="40" y2="38" stroke="#2B3240" stroke-width="2.5"/></svg>`,
  tail:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><polygon points="10,46 54,14 42,50" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  rock:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><polygon points="18,16 40,10 54,28 46,50 22,52 10,34" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  wave:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><path d="M8 42 Q20 18 32 36 Q44 18 56 42 L56 50 L8 50 Z" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  neck:      col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><path d="M22 54 Q20 22 36 14 Q46 12 44 26 Q36 30 38 54 Z" fill="${col}" stroke="#2B3240" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
  panel:     col => `<svg viewBox="0 0 64 64" width="46" height="46" style="pointer-events:none"><rect x="10" y="18" width="44" height="28" rx="4" fill="${col}" stroke="#2B3240" stroke-width="3.5"/><line x1="25" y1="18" x2="25" y2="46" stroke="#2B3240" stroke-width="2.5"/><line x1="39" y1="18" x2="39" y2="46" stroke="#2B3240" stroke-width="2.5"/></svg>`
};

const PUZZLE_TEMPLATES = [
  {
    id: 'rocket',
    title: 'Rakit Roket',
    slots: [
      { id: 'nose',   shape: 'triangle', label: 'Moncong', color: '#D97766', svg: (ok, col) => `<polygon class="pz-slot" data-slot="nose" points="100,18 66,80 134,80" fill="${ok ? col : 'rgba(139,149,163,0.18)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'body',   shape: 'rect',     label: 'Badan',   color: '#F5E199', svg: (ok, col) => `<rect class="pz-slot" data-slot="body" x="66" y="80" width="68" height="90" rx="6" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'window', shape: 'circle',   label: 'Jendela', color: '#6FA3C7', svg: (ok, col) => `<circle class="pz-slot" data-slot="window" cx="100" cy="118" r="18" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/>` },
      { id: 'fin',    shape: 'fin',      label: 'Sirip Roket', color: '#5D90B5', svg: (ok, col) => `<g class="pz-slot" data-slot="fin"><path d="M66 130 L38 156 L38 176 L66 168 Z" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'} stroke-linejoin="round"/><path d="M134 130 L162 156 L162 176 L134 168 Z" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'} stroke-linejoin="round"/></g>` }
    ],
    distractors: [
      { id: 'd_star', shape: 'star', label: 'Bintang', color: '#E6C567' },
      { id: 'd_hex',  shape: 'hexagon', label: 'Segi Enam', color: '#9B89B3' }
    ],
    doneExtra: `<path d="M84 172 Q100 214 116 172 Z" fill="#E09F5A"/>`
  },
  {
    id: 'house',
    title: 'Rakit Rumah Bulan',
    slots: [
      { id: 'roof', shape: 'triangle', label: 'Atap', color: '#D97766', svg: (ok, col) => `<polygon class="pz-slot" data-slot="roof" points="100,32 42,96 158,96" fill="${ok ? col : 'rgba(139,149,163,0.18)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'wall', shape: 'rect',     label: 'Dinding', color: '#EFEAE1', svg: (ok, col) => `<rect class="pz-slot" data-slot="wall" x="56" y="96" width="88" height="82" rx="4" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'win',  shape: 'circle',   label: 'Jendela Bulat', color: '#6FA3C7', svg: (ok, col) => `<circle class="pz-slot" data-slot="win" cx="100" cy="134" r="20" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/>` }
    ],
    distractors: [
      { id: 'd_oval', shape: 'oval', label: 'Lonjong', color: '#7EA886' },
      { id: 'd_dia',  shape: 'diamond', label: 'Belah Ketupat', color: '#9B89B3' }
    ],
    doneExtra: `<rect x="88" y="156" width="24" height="22" rx="3" fill="#A6846A"/>`
  },
  {
    id: 'ufo',
    title: 'Rakit Pesawat UFO',
    slots: [
      { id: 'dome',   shape: 'dome',   label: 'Kubah Kaca', color: '#A5C9E1', svg: (ok, col) => `<path class="pz-slot" data-slot="dome" d="M56 112 A44 40 0 0 1 144 112 Z" fill="${ok ? col : 'rgba(139,149,163,0.18)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'saucer', shape: 'oval',   label: 'Piring Terbang', color: '#9B89B3', svg: (ok, col) => `<ellipse class="pz-slot" data-slot="saucer" cx="100" cy="126" rx="76" ry="26" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'light',  shape: 'circle', label: 'Lampu Tengah', color: '#E6C567', svg: (ok, col) => `<circle class="pz-slot" data-slot="light" cx="100" cy="126" r="14" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/>` }
    ],
    distractors: [
      { id: 'd_tri', shape: 'triangle', label: 'Segitiga', color: '#D97766' },
      { id: 'd_fin', shape: 'fin', label: 'Sirip', color: '#5D90B5' }
    ],
    doneExtra: `<polygon points="74,152 126,152 146,204 54,204" fill="#E6C567" opacity="0.45"/>`
  },
  {
    id: 'saturn',
    title: 'Rakit Planet Cincin',
    slots: [
      { id: 'planet', shape: 'circle', label: 'Planet', color: '#D995A5', svg: (ok, col) => `<circle class="pz-slot" data-slot="planet" cx="100" cy="112" r="46" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'ring',   shape: 'ring',   label: 'Cincin', color: '#E6C567', svg: (ok, col) => `<ellipse class="pz-slot" data-slot="ring" cx="100" cy="116" rx="82" ry="24" transform="rotate(-14 100 116)" fill="none" stroke="${ok ? col : '#8B95A3'}" stroke-width="11" ${ok ? '' : 'stroke-dasharray="9 6"'}/>` },
      { id: 'moon',   shape: 'star',   label: 'Bintang', color: '#E6C567', svg: (ok, col) => `<polygon class="pz-slot" data-slot="moon" points="160,36 165,48 178,49 168,57 171,70 160,63 149,70 152,57 142,49 155,48" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3" ${ok ? '' : 'stroke-dasharray="5 4"'} stroke-linejoin="round"/>` }
    ],
    distractors: [
      { id: 'd_rect', shape: 'rect', label: 'Persegi', color: '#6FA3C7' },
      { id: 'd_tri',  shape: 'triangle', label: 'Segitiga', color: '#D97766' }
    ],
    doneExtra: `<circle cx="42" cy="54" r="7" fill="#A5C9E1" stroke="#2B3240" stroke-width="2.5"/>`
  },
  {
    id: 'lightsaber',
    title: 'Rakit Light Saber',
    slots: [
      { id: 'blade',  shape: 'blade',  label: 'Sinar Laser', color: '#7CC4E0', svg: (ok, col) => `<rect class="pz-slot" data-slot="blade" x="86" y="20" width="28" height="114" rx="14" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'guard',  shape: 'rect',   label: 'Pelindung',   color: '#E6C567', svg: (ok, col) => `<rect class="pz-slot" data-slot="guard" x="72" y="130" width="56" height="16" rx="5" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/>` },
      { id: 'handle', shape: 'handle', label: 'Pegangan',    color: '#A6A6B0', svg: (ok, col) => `<rect class="pz-slot" data-slot="handle" x="84" y="146" width="32" height="54" rx="6" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/>` }
    ],
    distractors: [
      { id: 'd_oval', shape: 'oval', label: 'Lonjong', color: '#9B89B3' },
      { id: 'd_ring', shape: 'ring', label: 'Cincin', color: '#E6C567' }
    ],
    doneExtra: `<circle cx="100" cy="172" r="5" fill="#D97766"/>`
  },
  {
    id: 'meteor',
    title: 'Rakit Meteor',
    slots: [
      { id: 'tail', shape: 'tail',   label: 'Ekor Api',    color: '#E09F5A', svg: (ok, col) => `<polygon class="pz-slot" data-slot="tail" points="56,144 176,30 132,162" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'rock', shape: 'rock',   label: 'Batu Meteor', color: '#A6846A', svg: (ok, col) => `<polygon class="pz-slot" data-slot="rock" points="32,130 62,102 104,108 118,144 96,184 52,188 26,158" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'core', shape: 'circle', label: 'Kawah',       color: '#7D614C', svg: (ok, col) => `<circle class="pz-slot" data-slot="core" cx="68" cy="144" r="14" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3" ${ok ? '' : 'stroke-dasharray="5 4"'}/>` }
    ],
    distractors: [
      { id: 'd_hex',   shape: 'hexagon', label: 'Segi Enam', color: '#9B89B3' },
      { id: 'd_panel', shape: 'panel',   label: 'Panel',     color: '#6FA3C7' }
    ],
    doneExtra: `<circle cx="92" cy="162" r="7" fill="#5D5148"/>`
  },
  {
    id: 'seamonster',
    title: 'Rakit Monster Laut',
    slots: [
      { id: 'neck', shape: 'neck',   label: 'Leher & Kepala', color: '#5D928B', svg: (ok, col) => `<path class="pz-slot" data-slot="neck" d="M120 156 Q116 68 148 56 Q172 52 166 86 Q146 92 146 156 Z" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'hump', shape: 'dome',   label: 'Punggung',       color: '#7EA886', svg: (ok, col) => `<path class="pz-slot" data-slot="hump" d="M40 156 A42 38 0 0 1 124 156 Z" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>` },
      { id: 'wave', shape: 'wave',   label: 'Ombak Laut',     color: '#6FA3C7', svg: (ok, col) => `<path class="pz-slot" data-slot="wave" d="M18 164 Q52 142 86 164 Q120 142 154 164 Q172 152 184 164 L184 196 L18 196 Z" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'} stroke-linejoin="round"/>` }
    ],
    distractors: [
      { id: 'd_blade', shape: 'blade',   label: 'Laser',         color: '#7CC4E0' },
      { id: 'd_dia',   shape: 'diamond', label: 'Belah Ketupat', color: '#9B89B3' }
    ],
    doneExtra: `<circle cx="152" cy="70" r="4.5" fill="#FFFFFF"/><circle cx="153" cy="70" r="2.2" fill="#2B3240"/>`
  },
  {
    id: 'satellite',
    title: 'Rakit Satelit',
    slots: [
      { id: 'body',   shape: 'rect',   label: 'Badan Satelit', color: '#EFEAE1', svg: (ok, col) => `<rect class="pz-slot" data-slot="body" x="74" y="78" width="52" height="70" rx="8" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'panelL', shape: 'panel',  label: 'Panel Surya',   color: '#6FA3C7', svg: (ok, col) => `<g class="pz-slot" data-slot="panelL"><rect x="16" y="92" width="56" height="42" rx="4" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/><rect x="128" y="92" width="56" height="42" rx="4" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/></g>` },
      { id: 'dish',   shape: 'dome',   label: 'Antena',        color: '#E6C567', svg: (ok, col) => `<path class="pz-slot" data-slot="dish" d="M76 76 A24 24 0 0 1 124 76 Z" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="6 4"'}/>` }
    ],
    distractors: [
      { id: 'd_rock', shape: 'rock', label: 'Batu',  color: '#A6846A' },
      { id: 'd_tail', shape: 'tail', label: 'Ekor',  color: '#E09F5A' }
    ],
    doneExtra: `<circle cx="100" cy="40" r="7" fill="#D97766" stroke="#2B3240" stroke-width="2.5"/>`
  },
  {
    id: 'robot',
    title: 'Rakit Robot Mini',
    slots: [
      { id: 'head',  shape: 'rect',   label: 'Kepala', color: '#B8C4D0', svg: (ok, col) => `<rect class="pz-slot" data-slot="head" x="62" y="42" width="76" height="56" rx="12" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'torso', shape: 'panel',  label: 'Badan',  color: '#6FA3C7', svg: (ok, col) => `<rect class="pz-slot" data-slot="torso" x="56" y="106" width="88" height="78" rx="12" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3.5" ${ok ? '' : 'stroke-dasharray="7 5"'}/>` },
      { id: 'eye',   shape: 'circle', label: 'Mata',   color: '#E6C567', svg: (ok, col) => `<g class="pz-slot" data-slot="eye"><circle cx="84" cy="70" r="9" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3" ${ok ? '' : 'stroke-dasharray="5 4"'}/><circle cx="116" cy="70" r="9" fill="${ok ? col : 'rgba(139,149,163,0.16)'}" stroke="${ok ? '#2B3240' : '#8B95A3'}" stroke-width="3" ${ok ? '' : 'stroke-dasharray="5 4"'}/></g>` }
    ],
    distractors: [
      { id: 'd_wave', shape: 'wave', label: 'Ombak',  color: '#5D928B' },
      { id: 'd_star', shape: 'star', label: 'Bintang', color: '#E6C567' }
    ],
    doneExtra: `<line x1="100" y1="42" x2="100" y2="24" stroke="#2B3240" stroke-width="4"/><circle cx="100" cy="20" r="7" fill="#D97766" stroke="#2B3240" stroke-width="2.5"/>`
  }
];

let puzzleTemplateIdx = Math.floor(Math.random() * PUZZLE_TEMPLATES.length);
let puzzlePlaced = new Set();

function pickRandomPuzzleIdx(excludeIdx = -1) {
  if (PUZZLE_TEMPLATES.length <= 1) return 0;
  let next = Math.floor(Math.random() * PUZZLE_TEMPLATES.length);
  while (next === excludeIdx) {
    next = Math.floor(Math.random() * PUZZLE_TEMPLATES.length);
  }
  return next;
}

function shufflePuzzleTray() {
  const solved = PUZZLE_QUADS.map(q => q.id);
  let best = solved.slice();
  let bestScore = 999;

  for (let attempt = 0; attempt < 60; attempt++) {
    const arr = solved.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    let exactMatches = 0;
    let adjPairs = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === solved[i]) exactMatches++;
      const idxA = solved.indexOf(arr[i]);
      if (i % PUZZLE_GRID < PUZZLE_GRID - 1 && i + 1 < arr.length) {
        const idxB = solved.indexOf(arr[i + 1]);
        if (idxB === idxA + 1) adjPairs++;
      }
      if (i + PUZZLE_GRID < arr.length) {
        const idxB = solved.indexOf(arr[i + PUZZLE_GRID]);
        if (idxB === idxA + PUZZLE_GRID) adjPairs++;
      }
    }
    const score = exactMatches * 10 + adjPairs * 3;
    if (score < bestScore) {
      bestScore = score;
      best = arr;
    }
    if (exactMatches === 0 && adjPairs <= 1) {
      best = arr;
      break;
    }
  }
  _pzTrayOrder = best;
}

function initPuzzleGame(randomize = false) {
  if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
  if (randomize) puzzleTemplateIdx = pickRandomPuzzleIdx(puzzleTemplateIdx);
  puzzlePlaced = new Set();
  shufflePuzzleTray();
  const tpl = PUZZLE_TEMPLATES[puzzleTemplateIdx % PUZZLE_TEMPLATES.length];
  const titleEl = document.querySelector('#mini-puzzle h2');
  if (titleEl) titleEl.innerHTML = `<span style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;">${uiIcon('puzzle', 26)}<span>${tpl.title} — Seret Bentuk yang Pas!</span></span>`;
  const fbEl = document.getElementById('puzzle-feedback');
  if (fbEl) {
    fbEl.textContent = 'Seret (drag) balok yang bentuknya pas ke gambar di atas!';
    fbEl.style.color = 'var(--muted-foreground)';
  }
  renderPuzzleSVG();
  renderPuzzleTray();
}

const PUZZLE_HERO_IMG = {
  rocket:     './assets/puzzle/pz_rocket.png',
  house:      './assets/puzzle/pz_house.png',
  ufo:        './assets/puzzle/pz_ufo.png',
  saturn:     './assets/puzzle/pz_saturn.png',
  lightsaber: './assets/puzzle/pz_lightsaber.png',
  meteor:     './assets/puzzle/pz_meteor.png',
  seamonster: './assets/puzzle/pz_seamonster.png',
  satellite:  './assets/puzzle/pz_satellite.png',
  robot:      './assets/puzzle/pz_robot.png'
};

const PUZZLE_BACKDROPS = {
  rocket:     { c1: '#162544', c2: '#2B4C7E', c3: '#5D90B5', neb: 'rgba(130,210,255,0.28)', star: '#FFF5CC' },
  house:      { c1: '#1B2D45', c2: '#3B5E7B', c3: '#749CB8', neb: 'rgba(255,220,160,0.24)', star: '#FFE8B6' },
  ufo:        { c1: '#181E38', c2: '#2F4668', c3: '#4A7C7E', neb: 'rgba(120,255,205,0.26)', star: '#D8FFF0' },
  saturn:     { c1: '#231D3D', c2: '#4A386A', c3: '#7C5D8A', neb: 'rgba(255,200,150,0.28)', star: '#FFF0D4' },
  lightsaber: { c1: '#0D132B', c2: '#1C2C5C', c3: '#3A2E66', neb: 'rgba(80,220,255,0.34)',  star: '#CFF7FF' },
  meteor:     { c1: '#261524', c2: '#55293A', c3: '#8B4A3C', neb: 'rgba(255,155,95,0.32)',  star: '#FFE2B8' },
  seamonster: { c1: '#0F2C3F', c2: '#1E5270', c3: '#3B849E', neb: 'rgba(110,230,245,0.25)', star: '#D9FAFF' },
  satellite:  { c1: '#142038', c2: '#2B4268', c3: '#4C6F99', neb: 'rgba(165,215,255,0.26)', star: '#F0F7FF' },
  robot:      { c1: '#1D223B', c2: '#37476E', c3: '#5C6F91', neb: 'rgba(255,190,140,0.24)', star: '#FFF2DC' }
};

const PUZZLE_GRID = 3;
const PUZZLE_QUADS = Array.from({ length: PUZZLE_GRID * PUZZLE_GRID }, (_, i) => ({
  id: `q${i}`,
  row: Math.floor(i / PUZZLE_GRID),
  col: i % PUZZLE_GRID,
  label: `${i + 1}`
}));

const _pzSliceCache = {};
let _pzTrayOrder = PUZZLE_QUADS.map(q => q.id);

function _pzRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function _drawPuzzleBackdrop(ctx, tplId, size) {
  const bd = PUZZLE_BACKDROPS[tplId] || PUZZLE_BACKDROPS.rocket;
  let seed = 17;
  for (let i = 0; i < tplId.length; i++) seed += tplId.charCodeAt(i) * (i + 13);
  const rnd = _pzRand(seed);

  // Rich cosmic gradient base
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, bd.c1);
  grad.addColorStop(0.55, bd.c2);
  grad.addColorStop(1, bd.c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Soft nebula clouds across corners so every tile has distinct color cues
  const nebSpots = [
    [size * 0.22, size * 0.24, size * 0.38],
    [size * 0.78, size * 0.72, size * 0.42],
    [size * 0.76, size * 0.20, size * 0.28],
    [size * 0.20, size * 0.80, size * 0.30]
  ];
  nebSpots.forEach(([nx, ny, nr], idx) => {
    const ng = ctx.createRadialGradient(nx, ny, 8, nx, ny, nr);
    ng.addColorStop(0, idx % 2 === 0 ? bd.neb : 'rgba(255,255,255,0.14)');
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, size, size);
  });

  // Subtle corner orbital arc for spatial puzzle clues
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(size * 0.5, size * 0.5, size * 0.44, size * 0.22, -0.55 + (rnd() - 0.5) * 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Twinkling stars spread across all 9 cells
  for (let i = 0; i < 42; i++) {
    const sx = 14 + rnd() * (size - 28);
    const sy = 14 + rnd() * (size - 28);
    const sr = 1.6 + rnd() * 3.2;
    ctx.fillStyle = bd.star;
    ctx.globalAlpha = 0.42 + rnd() * 0.54;
    if (i % 7 === 0) {
      // 4-point sparkle star
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr * 2.2);
      ctx.lineTo(sx + sr * 0.55, sy - sr * 0.55);
      ctx.lineTo(sx + sr * 2.2, sy);
      ctx.lineTo(sx + sr * 0.55, sy + sr * 0.55);
      ctx.lineTo(sx, sy + sr * 2.2);
      ctx.lineTo(sx - sr * 0.55, sy + sr * 0.55);
      ctx.lineTo(sx - sr * 2.2, sy);
      ctx.lineTo(sx - sr * 0.55, sy - sr * 0.55);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Extra theme-specific cosmic streaks so lightsaber & meteor fill all 9 tiles
  if (tplId === 'lightsaber') {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(-Math.PI / 4);
    const aura = ctx.createRadialGradient(0, -18, 12, 0, -18, size * 0.52);
    aura.addColorStop(0, 'rgba(110, 240, 255, 0.58)');
    aura.addColorStop(0.45, 'rgba(90, 175, 255, 0.25)');
    aura.addColorStop(1, 'rgba(90, 175, 255, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -18, size * 0.52, 0, Math.PI * 2);
    ctx.fill();
    // Diagonal energy rays across corners
    ctx.strokeStyle = 'rgba(170, 245, 255, 0.36)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    [[-120, -150, -60, -190], [110, -120, 165, -165], [-135, 70, -180, 105], [95, 90, 155, 130]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    ctx.restore();
  } else if (tplId === 'meteor') {
    // Glowing diagonal fire trails & flying pebbles across empty corners
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 180, 100, 0.42)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    [[340, 58, 448, 22], [305, 108, 428, 60], [60, 410, 150, 355], [32, 340, 98, 298]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    ctx.fillStyle = '#E8A568';
    [[64, 72, 12], [412, 398, 15], [398, 120, 9], [90, 392, 10], [428, 295, 8]].forEach(([px, py, pr]) => {
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }
}

function _getPuzzleSlices(tplId, cb) {
  if (_pzSliceCache[tplId]) { cb(_pzSliceCache[tplId]); return; }
  const src = PUZZLE_HERO_IMG[tplId] || PUZZLE_HERO_IMG.rocket;
  const img = new Image();
  img.onload = () => {
    const size = 480;
    const base = document.createElement('canvas');
    base.width = size; base.height = size;
    const bctx = base.getContext('2d');

    _drawPuzzleBackdrop(bctx, tplId, size);

    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = 'high';

    if (tplId === 'lightsaber') {
      // Rotate diagonally 45 deg across the whole square with cyan energy halo
      const diagLen = size * 1.06;
      const scale = diagLen / Math.max(img.naturalWidth, img.naturalHeight);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      bctx.save();
      bctx.translate(size / 2, size / 2);
      bctx.rotate(-Math.PI / 4);
      bctx.shadowColor = '#5CE6FF';
      bctx.shadowBlur = 26;
      bctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      bctx.restore();
    } else {
      const pad = 18;
      const scale = Math.min((size - pad * 2) / img.naturalWidth, (size - pad * 2) / img.naturalHeight);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      bctx.save();
      bctx.shadowColor = 'rgba(0,0,0,0.34)';
      bctx.shadowBlur = 16;
      bctx.drawImage(img, Math.round((size - dw) / 2), Math.round((size - dh) / 2), dw, dh);
      bctx.restore();
    }

    const tile = size / PUZZLE_GRID; // 160x160 crisp tiles
    const slices = { full: base.toDataURL('image/png'), quads: {} };
    PUZZLE_QUADS.forEach(q => {
      const c = document.createElement('canvas');
      c.width = tile; c.height = tile;
      const cctx = c.getContext('2d');
      cctx.drawImage(base, q.col * tile, q.row * tile, tile, tile, 0, 0, tile, tile);
      slices.quads[q.id] = c.toDataURL('image/png');
    });
    _pzSliceCache[tplId] = slices;
    cb(slices);
  };
  img.src = src;
}

function renderPuzzleSVG() {
  const wrap = document.getElementById('puzzle-svg-wrap');
  if (!wrap) return;
  const tpl = PUZZLE_TEMPLATES[puzzleTemplateIdx % PUZZLE_TEMPLATES.length];
  const allDone = PUZZLE_QUADS.every(q => puzzlePlaced.has(q.id));

  _getPuzzleSlices(tpl.id, slices => {
    if (allDone) {
      wrap.innerHTML = `
        <div class="relative flex items-center justify-center anim-pop" style="width:240px;height:240px">
          <img src="${slices.full}" alt="${tpl.title}" style="width:236px;height:236px;border-radius:16px;object-fit:cover;filter:drop-shadow(0 8px 18px rgba(43,50,64,0.24))" draggable="false" />
        </div>`;
      return;
    }
    wrap.innerHTML = `
      <div id="puzzle-grid-board" class="relative grid rounded-2xl overflow-hidden border-2 border-[var(--border)]" style="width:240px;height:240px;grid-template-columns:80px 80px 80px;grid-template-rows:80px 80px 80px;background:rgba(24,36,60,0.12)">
        ${PUZZLE_QUADS.map(q => {
          const ok = puzzlePlaced.has(q.id);
          return `<div class="pz-drop-slot relative flex items-center justify-center overflow-hidden" data-slot="${q.id}" style="width:80px;height:80px;box-sizing:border-box;border:${ok ? '0.5px solid rgba(255,255,255,0.16)' : '1px dashed rgba(93,144,181,0.52)'};background:${ok ? '#1A2742' : 'rgba(247,243,234,0.72)'}">
            ${ok ? `<img src="${slices.quads[q.id]}" alt="" style="width:80px;height:80px;display:block;object-fit:fill;pointer-events:none" draggable="false" />` : `<span style="font-size:12px;font-weight:700;color:rgba(93,144,181,0.45);pointer-events:none">${q.label}</span>`}
          </div>`;
        }).join('')}
      </div>`;
  });
}

function renderPuzzleTray() {
  const tray = document.getElementById('puzzle-tray');
  if (!tray) return;
  const tpl = PUZZLE_TEMPLATES[puzzleTemplateIdx % PUZZLE_TEMPLATES.length];

  if (_pzTrayOrder.length !== PUZZLE_QUADS.length) {
    shufflePuzzleTray();
  }

  _getPuzzleSlices(tpl.id, slices => {
    tray.innerHTML = '';
    tray.style.touchAction = 'none';
    _pzTrayOrder.forEach(qid => {
      const q = PUZZLE_QUADS.find(x => x.id === qid);
      if (!q) return;
      const done = puzzlePlaced.has(q.id);
      const piece = { id: q.id, label: q.label, imgSrc: slices.quads[q.id] };

      const el = document.createElement('div');
      el.className = 'game-btn rounded-xl border-2 flex items-center justify-center select-none transition';
      el.style.borderColor = done ? '#5B8C68' : 'var(--border)';
      el.style.background = done ? 'rgba(126, 168, 134, 0.20)' : '#1C2A45';
      el.style.opacity = done ? '0.45' : '1';
      el.style.cursor = done ? 'default' : 'grab';
      el.style.touchAction = 'none';
      el.style.webkitUserSelect = 'none';
      el.style.width = '80px';
      el.style.height = '80px';
      el.style.padding = '2px';
      el.style.boxSizing = 'border-box';
      el.style.overflow = 'hidden';
      el.innerHTML = done
        ? uiIcon('check', 22)
        : `<img src="${piece.imgSrc}" alt="" style="width:100%;height:100%;display:block;object-fit:cover;border-radius:6px;pointer-events:none" draggable="false" />`;

      if (!done) attachPuzzleDrag(el, piece, tpl);
      tray.appendChild(el);
    });
  });
}

function attachPuzzleDrag(el, piece, tpl) {
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    try { el.setPointerCapture(e.pointerId); } catch (_) {}

    const ghost = document.createElement('div');
    ghost.innerHTML = `<img src="${piece.imgSrc}" alt="" style="width:80px;height:80px;object-fit:contain;border-radius:10px;background:rgba(255,255,255,0.95);border:2px solid #5D90B5;pointer-events:none" draggable="false" />`;
    ghost.style.position = 'fixed';
    ghost.style.left = `${e.clientX - 40}px`;
    ghost.style.top = `${e.clientY - 40}px`;
    ghost.style.width = '80px';
    ghost.style.height = '80px';
    ghost.style.zIndex = '9999';
    ghost.style.pointerEvents = 'none';
    ghost.style.touchAction = 'none';
    ghost.style.filter = 'drop-shadow(0 8px 14px rgba(35,43,56,0.28))';
    document.body.appendChild(ghost);

    function preventTouchScroll(ev) { ev.preventDefault(); }
    function onMove(ev) {
      ev.preventDefault();
      ghost.style.left = `${ev.clientX - 40}px`;
      ghost.style.top = `${ev.clientY - 40}px`;
    }

    function cleanup() {
      document.removeEventListener('touchmove', preventTouchScroll, { passive: false });
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      ghost.remove();
    }

    function onCancel() { cleanup(); }

    function onUp(ev) {
      cleanup();
      const targetSlot = document.querySelector(`.pz-drop-slot[data-slot="${piece.id}"]`);
      if (!targetSlot) return;
      const sr = targetSlot.getBoundingClientRect();
      const board = document.getElementById('puzzle-grid-board');
      const br = board ? board.getBoundingClientRect() : sr;
      const insideBoard = ev.clientX >= br.left - 20 && ev.clientX <= br.right + 20 && ev.clientY >= br.top - 20 && ev.clientY <= br.bottom + 20;
      if (!insideBoard) return;

      const insideSlot = ev.clientX >= sr.left - 16 && ev.clientX <= sr.right + 16 && ev.clientY >= sr.top - 16 && ev.clientY <= sr.bottom + 16;
      const fbEl = document.getElementById('puzzle-feedback');
      if (insideSlot && !puzzlePlaced.has(piece.id)) {
        puzzlePlaced.add(piece.id);
        sfx.pop();
        renderPuzzleSVG();
        renderPuzzleTray();
        if (PUZZLE_QUADS.every(q => puzzlePlaced.has(q.id))) {
          if (fbEl) { fbEl.innerHTML = `<span class="inline-flex items-center gap-1">${uiIcon('sparkle', 16)}<span>Hore! ${tpl.title} selesai!</span></span>`; fbEl.style.color = '#5B8C68'; }
          sfx.launch();
          state.stats.puzzleWins = (state.stats.puzzleWins || 0) + 1;
          awardMissionReward('Puzzle Antariksa', 1, 2);

          let advanced = false;
          const goNextPuzzle = () => {
            if (advanced) return;
            advanced = true;
            if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
            if (activeMiniGame === 'puzzle') initPuzzleGame(true);
          };
          puzzleTimer = setTimeout(goNextPuzzle, 1900);
          speak('Keren sekali, semua potongan gambar terpasang!', {
            excited: true,
            onEnd: () => {
              if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
              puzzleTimer = setTimeout(goNextPuzzle, 450);
            }
          });
        } else if (fbEl) {
          fbEl.innerHTML = `<span class="inline-flex items-center gap-1">${uiIcon('check', 15)}<span>Pas! Sisa ${PUZZLE_QUADS.length - puzzlePlaced.size} potongan lagi!</span></span>`;
          fbEl.style.color = '#5B8C68';
        }
      } else {
        sfx.softNo();
        if (fbEl) {
          fbEl.textContent = 'Kurang tepat.';
          fbEl.style.color = '#C86455';
        }
        el.classList.add('anim-wobble');
        setTimeout(() => el.classList.remove('anim-wobble'), 380);
        speak('Kurang tepat');
      }
    }

    document.addEventListener('touchmove', preventTouchScroll, { passive: false });
    document.addEventListener('pointermove', onMove, { passive: false });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.mini-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => { sfx.pop(); switchMiniGame(btn.dataset.mini); });
  });
  const leftBtn = document.getElementById('scale-box-left');
  const rightBtn = document.getElementById('scale-box-right');
  const retryBtn = document.getElementById('puzzle-reset-btn');
  if (leftBtn) leftBtn.addEventListener('click', () => handleScalePick('left'));
  if (rightBtn) rightBtn.addEventListener('click', () => handleScalePick('right'));
  if (retryBtn) retryBtn.addEventListener('click', () => { sfx.pop(); initPuzzleGame(true); });
});
