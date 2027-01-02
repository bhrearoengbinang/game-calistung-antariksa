'use strict';
// =========================================================================
// 15. TAB 7 — ARENA MINI-GAME (JEMBATAN BINTANG, TIMBANG KARGO, PUZZLE)
// =========================================================================
let activeMiniGame = 'jembatan';
let bridgeTimer = null;
let scaleTimer = null;
let puzzleTimer = null;
let bentukTimer = null;

function clearMiniTimers() {
  if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
  if (scaleTimer)  { clearTimeout(scaleTimer);  scaleTimer = null; }
  if (puzzleTimer) { clearTimeout(puzzleTimer); puzzleTimer = null; }
  if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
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
  if (name === 'bentuk') initBentukGame(false);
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
          if (activeTab === 'main' && activeMiniGame === 'jembatan') initJembatanGame();
        };
        bridgeTimer = setTimeout(goNext, 3600);
        speak('Hebat!', {
          excited: true,
          onEnd: () => {
            if (bridgeTimer) { clearTimeout(bridgeTimer); bridgeTimer = null; }
            bridgeTimer = setTimeout(goNext, 350);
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
          if (activeTab === 'main' && activeMiniGame === 'jembatan') initJembatanGame();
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

  if (activeTab === 'main') speak(promptEl.textContent);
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
      if (activeTab === 'main' && activeMiniGame === 'timbang') initTimbangGame();
    };
    scaleTimer = setTimeout(goNextScale, 3600);
    speak('Hebat!', {
      excited: true,
      onEnd: () => {
        if (scaleTimer) { clearTimeout(scaleTimer); scaleTimer = null; }
        scaleTimer = setTimeout(goNextScale, 350);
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
      if (activeTab === 'main' && activeMiniGame === 'timbang') initTimbangGame();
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
// MINI-GAME 3: PUZZLE GAMBAR ANTARIKSA (3x3 SPLIT IMAGE + DRAG-DROP ANTI-SCROLL HP)
// -------------------------------------------------------------------------
const PUZZLE_TEMPLATES = [
  { id: 'rocket',     title: 'Puzzle Roket' },
  { id: 'house',      title: 'Puzzle Rumah Bulan' },
  { id: 'ufo',        title: 'Puzzle Pesawat UFO' },
  { id: 'saturn',     title: 'Puzzle Planet Cincin' },
  { id: 'lightsaber', title: 'Puzzle Pedang Laser' },
  { id: 'meteor',     title: 'Puzzle Meteor' },
  { id: 'seamonster', title: 'Puzzle Monster Laut' },
  { id: 'satellite',  title: 'Puzzle Satelit' },
  { id: 'robot',      title: 'Puzzle Robot Mini' }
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
  if (titleEl) titleEl.innerHTML = `<span style="display:inline-flex;align-items:center;justify-content:center;gap:8px;text-align:center;">${uiIcon('puzzle', 24)}<span>${tpl.title}</span></span>`;
  const fbEl = document.getElementById('puzzle-feedback');
  if (fbEl) {
    fbEl.textContent = 'Seret potongan gambar ke kotak angka yang sesuai';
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
            if (activeTab === 'main' && activeMiniGame === 'puzzle') initPuzzleGame(true);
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

// -------------------------------------------------------------------------
// MINI-GAME 4: SUSUN BENTUK GEOMETRI (8 RANCANGAN BALOK PRESISI 1:1)
// -------------------------------------------------------------------------
const BENTUK_BOARD_SIZE = 240;

const BENTUK_BLUEPRINTS = [
  {
    id: 'roket',
    title: 'Rakit Roket Antariksa',
    bgDecor: `<line x1="56" y1="204" x2="184" y2="204" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <path d="M98 199 Q120 234 142 199 Z" fill="#DF8E52" stroke="#232B38" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M107 199 Q120 221 133 199 Z" fill="#F4D36E"/>
      <path d="M44 46 L46.5 51.5 L52 54 L46.5 56.5 L44 62 L41.5 56.5 L36 54 L41.5 51.5 Z" fill="#E5BE5B"/>
      <path d="M196 54 L198 58.5 L202.5 60.5 L198 62.5 L196 67 L194 62.5 L189.5 60.5 L194 58.5 Z" fill="#E5BE5B"/>
    `,
    slots: [
      {
        id: 'finL', shapeKey: 'roket_fin_l', shapeLabel: 'Segitiga Siku', partLabel: 'Sirip Kiri',
        layer: 0, color: '#4B79A1', bbox: { x: 48, y: 120, w: 38, h: 52 },
        geom: { kind: 'poly', points: '86,120 86,172 48,172' },
        detail: `<line x1="82" y1="131" x2="56" y2="167" stroke="rgba(255,255,255,0.34)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'finR', shapeKey: 'roket_fin_r', shapeLabel: 'Segitiga Siku', partLabel: 'Sirip Kanan',
        layer: 0, color: '#4B79A1', bbox: { x: 154, y: 120, w: 38, h: 52 },
        geom: { kind: 'poly', points: '154,120 192,172 154,172' },
        detail: `<line x1="158" y1="131" x2="184" y2="167" stroke="rgba(255,255,255,0.34)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'nozzle', shapeKey: 'roket_nozzle', shapeLabel: 'Trapesium', partLabel: 'Mesin',
        layer: 0, color: '#6E7F94', bbox: { x: 90, y: 172, w: 60, h: 26 },
        geom: { kind: 'poly', points: '98,172 142,172 150,198 90,198' },
        detail: `<line x1="99" y1="177" x2="141" y2="177" stroke="rgba(255,255,255,0.34)" stroke-width="2.2" stroke-linecap="round"/><line x1="110" y1="181" x2="107" y2="194" stroke="#232B38" stroke-width="1.8" opacity="0.35" stroke-linecap="round"/><line x1="130" y1="181" x2="133" y2="194" stroke="#232B38" stroke-width="1.8" opacity="0.35" stroke-linecap="round"/>`
      },
      {
        id: 'body', shapeKey: 'roket_body', shapeLabel: 'Persegi Panjang', partLabel: 'Badan',
        layer: 0, color: '#F4E3B2', bbox: { x: 86, y: 76, w: 68, h: 96 },
        geom: { kind: 'rect', x: 86, y: 76, w: 68, h: 96, rx: 3 },
        detail: `<line x1="92" y1="82" x2="92" y2="165" stroke="rgba(255,255,255,0.55)" stroke-width="3" stroke-linecap="round"/><circle cx="98" cy="162" r="2" fill="#8C7B56"/><circle cx="120" cy="162" r="2" fill="#8C7B56"/><circle cx="142" cy="162" r="2" fill="#8C7B56"/>`
      },
      {
        id: 'nose', shapeKey: 'roket_nose', shapeLabel: 'Segitiga', partLabel: 'Moncong',
        layer: 0, color: '#D96B5C', bbox: { x: 86, y: 20, w: 68, h: 56 },
        geom: { kind: 'poly', points: '120,20 154,76 86,76' },
        detail: `<line x1="118" y1="29" x2="95" y2="69" stroke="rgba(255,255,255,0.38)" stroke-width="2.8" stroke-linecap="round"/>`
      },
      {
        id: 'window', shapeKey: 'roket_win', shapeLabel: 'Lingkaran', partLabel: 'Jendela',
        layer: 1, color: '#6BA3C9', bbox: { x: 100, y: 100, w: 40, h: 40 },
        geom: { kind: 'circle', cx: 120, cy: 120, r: 20 },
        detail: `<circle cx="120" cy="120" r="14" fill="#8FC3E3" stroke="#232B38" stroke-width="1.6" opacity="0.85"/><path d="M111 114 A10 10 0 0 1 124 110" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.5" stroke-linecap="round"/>`
      }
    ]
  },
  {
    id: 'rover',
    title: 'Rakit Mobil Rover Bulan',
    bgDecor: `<line x1="26" y1="186" x2="214" y2="186" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <polygon points="198,122 226,110 226,144 198,136" fill="#F4D36E" opacity="0.45"/>
      <line x1="56" y1="108" x2="56" y2="82" stroke="#232B38" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="56" cy="79" r="4" fill="#D96B5C" stroke="#232B38" stroke-width="1.8"/>
    `,
    slots: [
      {
        id: 'radar', shapeKey: 'rover_dome', shapeLabel: 'Setengah Lingkaran', partLabel: 'Radar Atas',
        layer: 0, color: '#E5BE5B', bbox: { x: 96, y: 46, w: 44, h: 22 },
        geom: { kind: 'path', d: 'M 96 68 A 22 22 0 0 1 140 68 Z' },
        detail: `<path d="M103 63 A15 15 0 0 1 124 52" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'cabin', shapeKey: 'rover_cabin', shapeLabel: 'Trapesium', partLabel: 'Kabin Kaca',
        layer: 0, color: '#7FB5D9', bbox: { x: 64, y: 68, w: 108, h: 40 },
        geom: { kind: 'poly', points: '80,68 156,68 172,108 64,108' },
        detail: `<line x1="118" y1="69" x2="118" y2="107" stroke="#232B38" stroke-width="2" opacity="0.45"/><line x1="84" y1="74" x2="112" y2="74" stroke="rgba(255,255,255,0.55)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'chassis', shapeKey: 'rover_body', shapeLabel: 'Persegi Panjang', partLabel: 'Badan Mobil',
        layer: 0, color: '#F4E3B2', bbox: { x: 42, y: 108, w: 156, h: 48 },
        geom: { kind: 'rect', x: 42, y: 108, w: 156, h: 48, rx: 8 },
        detail: `<line x1="50" y1="115" x2="188" y2="115" stroke="rgba(255,255,255,0.6)" stroke-width="2.6" stroke-linecap="round"/><rect x="106" y="122" width="28" height="16" rx="3" fill="#DF8E52" stroke="#232B38" stroke-width="1.8"/>`
      },
      {
        id: 'wheelL', shapeKey: 'rover_wheel', shapeLabel: 'Lingkaran', partLabel: 'Roda',
        layer: 1, color: '#526275', bbox: { x: 56, y: 138, w: 46, h: 46 },
        geom: { kind: 'circle', cx: 79, cy: 161, r: 23 },
        detail: `<circle cx="79" cy="161" r="10" fill="#DCE3EC" stroke="#232B38" stroke-width="2"/><circle cx="79" cy="161" r="3" fill="#526275"/>`
      },
      {
        id: 'wheelR', shapeKey: 'rover_wheel', shapeLabel: 'Lingkaran', partLabel: 'Roda',
        layer: 1, color: '#526275', bbox: { x: 138, y: 138, w: 46, h: 46 },
        geom: { kind: 'circle', cx: 161, cy: 161, r: 23 },
        detail: `<circle cx="161" cy="161" r="10" fill="#DCE3EC" stroke="#232B38" stroke-width="2"/><circle cx="161" cy="161" r="3" fill="#526275"/>`
      }
    ]
  },
  {
    id: 'ufo',
    title: 'Rakit Pesawat UFO',
    bgDecor: ``,
    doneExtra: `
      <polygon points="92,169 148,169 174,218 66,218" fill="#F4D36E" opacity="0.34"/>
      <circle cx="64" cy="127" r="5" fill="#F4D36E" stroke="#232B38" stroke-width="1.8"/>
      <circle cx="176" cy="127" r="5" fill="#F4D36E" stroke="#232B38" stroke-width="1.8"/>
    `,
    slots: [
      {
        id: 'beacon', shapeKey: 'ufo_diamond', shapeLabel: 'Belah Ketupat', partLabel: 'Kristal Atas',
        layer: 0, color: '#E5BE5B', bbox: { x: 102, y: 24, w: 36, h: 36 },
        geom: { kind: 'poly', points: '120,24 138,42 120,60 102,42' },
        detail: `<line x1="120" y1="30" x2="108" y2="42" stroke="rgba(255,255,255,0.6)" stroke-width="2.2" stroke-linecap="round"/>`
      },
      {
        id: 'dome', shapeKey: 'ufo_dome', shapeLabel: 'Setengah Lingkaran', partLabel: 'Kubah Kaca',
        layer: 0, color: '#8AC0E0', bbox: { x: 72, y: 60, w: 96, h: 48 },
        geom: { kind: 'path', d: 'M 72 108 A 48 48 0 0 1 168 108 Z' },
        detail: `<path d="M84 96 A36 36 0 0 1 122 68" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3" stroke-linecap="round"/>`
      },
      {
        id: 'saucer', shapeKey: 'ufo_saucer', shapeLabel: 'Trapesium', partLabel: 'Piring Terbang',
        layer: 0, color: '#8D7BB0', bbox: { x: 28, y: 108, w: 184, h: 38 },
        geom: { kind: 'poly', points: '56,108 184,108 212,146 28,146' },
        detail: `<line x1="60" y1="114" x2="180" y2="114" stroke="rgba(255,255,255,0.4)" stroke-width="2.5" stroke-linecap="round"/>`
      },
      {
        id: 'pod', shapeKey: 'ufo_pod', shapeLabel: 'Persegi Panjang', partLabel: 'Mesin Bawah',
        layer: 0, color: '#5C6F84', bbox: { x: 76, y: 146, w: 88, h: 22 },
        geom: { kind: 'rect', x: 76, y: 146, w: 88, h: 22, rx: 6 },
        detail: `<line x1="84" y1="152" x2="156" y2="152" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-linecap="round"/>`
      },
      {
        id: 'core', shapeKey: 'ufo_core', shapeLabel: 'Lingkaran', partLabel: 'Lampu Inti',
        layer: 1, color: '#F0C95E', bbox: { x: 104, y: 111, w: 32, h: 32 },
        geom: { kind: 'circle', cx: 120, cy: 127, r: 16 },
        detail: `<circle cx="120" cy="127" r="9" fill="#FFF1B8" opacity="0.75"/>`
      }
    ]
  },
  {
    id: 'robot',
    title: 'Rakit Robot Antariksa',
    bgDecor: `<line x1="72" y1="122" x2="76" y2="122" stroke="#B8AF9E" stroke-width="3"/><line x1="164" y1="122" x2="168" y2="122" stroke="#B8AF9E" stroke-width="3"/>`,
    doneExtra: `
      <line x1="120" y1="54" x2="120" y2="34" stroke="#232B38" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="120" cy="30" r="6" fill="#D96B5C" stroke="#232B38" stroke-width="2"/>
      <circle cx="105" cy="76" r="5" fill="#232B38"/><circle cx="103.5" cy="74.5" r="1.6" fill="#FFFFFF"/>
      <circle cx="135" cy="76" r="5" fill="#232B38"/><circle cx="133.5" cy="74.5" r="1.6" fill="#FFFFFF"/>
      <path d="M111 85 Q120 91 129 85" fill="none" stroke="#232B38" stroke-width="2.2" stroke-linecap="round"/>
    `,
    slots: [
      {
        id: 'head', shapeKey: 'robot_head', shapeLabel: 'Setengah Lingkaran', partLabel: 'Kepala',
        layer: 0, color: '#B5C4D4', bbox: { x: 80, y: 54, w: 80, h: 40 },
        geom: { kind: 'path', d: 'M 80 94 A 40 40 0 0 1 160 94 Z' },
        detail: `<path d="M90 82 A30 30 0 0 1 120 60" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'torso', shapeKey: 'robot_torso', shapeLabel: 'Persegi', partLabel: 'Badan',
        layer: 0, color: '#6BA3C9', bbox: { x: 76, y: 94, w: 88, h: 88 },
        geom: { kind: 'rect', x: 76, y: 94, w: 88, h: 88, rx: 10 },
        detail: `<line x1="84" y1="101" x2="156" y2="101" stroke="rgba(255,255,255,0.45)" stroke-width="2.5" stroke-linecap="round"/>`
      },
      {
        id: 'armL', shapeKey: 'robot_arm', shapeLabel: 'Persegi Panjang', partLabel: 'Tangan',
        layer: 0, color: '#D96B5C', bbox: { x: 44, y: 102, w: 28, h: 64 },
        geom: { kind: 'rect', x: 44, y: 102, w: 28, h: 64, rx: 8 },
        detail: `<line x1="47" y1="148" x2="69" y2="148" stroke="#232B38" stroke-width="2" opacity="0.4"/>`
      },
      {
        id: 'armR', shapeKey: 'robot_arm', shapeLabel: 'Persegi Panjang', partLabel: 'Tangan',
        layer: 0, color: '#D96B5C', bbox: { x: 168, y: 102, w: 28, h: 64 },
        geom: { kind: 'rect', x: 168, y: 102, w: 28, h: 64, rx: 8 },
        detail: `<line x1="171" y1="148" x2="193" y2="148" stroke="#232B38" stroke-width="2" opacity="0.4"/>`
      },
      {
        id: 'base', shapeKey: 'robot_base', shapeLabel: 'Trapesium', partLabel: 'Roda Kaki',
        layer: 0, color: '#526275', bbox: { x: 68, y: 182, w: 104, h: 28 },
        geom: { kind: 'poly', points: '84,182 156,182 172,210 68,210' },
        detail: `<circle cx="94" cy="198" r="5" fill="#DCE3EC"/><circle cx="120" cy="198" r="5" fill="#DCE3EC"/><circle cx="146" cy="198" r="5" fill="#DCE3EC"/>`
      },
      {
        id: 'core', shapeKey: 'robot_hex', shapeLabel: 'Segi Enam', partLabel: 'Inti Energi',
        layer: 1, color: '#E5BE5B', bbox: { x: 100, y: 116, w: 40, h: 44 },
        geom: { kind: 'poly', points: '120,116 140,127 140,149 120,160 100,149 100,127' },
        detail: `<polygon points="120,124 132,131 132,145 120,152 108,145 108,131" fill="#FFF1B8" opacity="0.65"/>`
      }
    ]
  },
  {
    id: 'satelit',
    title: 'Rakit Satelit Surya',
    bgDecor: `<line x1="82" y1="114" x2="86" y2="114" stroke="#B8AF9E" stroke-width="3"/><line x1="154" y1="114" x2="158" y2="114" stroke="#B8AF9E" stroke-width="3"/>`,
    doneExtra: `
      <line x1="120" y1="46" x2="120" y2="25" stroke="#232B38" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="120" cy="22" r="4.5" fill="#D96B5C" stroke="#232B38" stroke-width="1.8"/>
      <path d="M104 208 A22 22 0 0 0 136 208" fill="none" stroke="#5D90B5" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M95 217 A34 34 0 0 0 145 217" fill="none" stroke="#5D90B5" stroke-width="2.2" opacity="0.65" stroke-linecap="round"/>
    `,
    slots: [
      {
        id: 'dish', shapeKey: 'sat_dish', shapeLabel: 'Setengah Lingkaran', partLabel: 'Antena Atas',
        layer: 0, color: '#E5BE5B', bbox: { x: 86, y: 46, w: 68, h: 34 },
        geom: { kind: 'path', d: 'M 86 80 A 34 34 0 0 1 154 80 Z' },
        detail: `<path d="M95 72 A25 25 0 0 1 122 52" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.5" stroke-linecap="round"/>`
      },
      {
        id: 'hub', shapeKey: 'sat_hub', shapeLabel: 'Persegi', partLabel: 'Badan Satelit',
        layer: 0, color: '#F4E3B2', bbox: { x: 86, y: 80, w: 68, h: 68 },
        geom: { kind: 'rect', x: 86, y: 80, w: 68, h: 68, rx: 8 },
        detail: `<circle cx="120" cy="114" r="14" fill="#8AC0E0" stroke="#232B38" stroke-width="2"/>`
      },
      {
        id: 'wingL', shapeKey: 'sat_wing', shapeLabel: 'Persegi Panjang', partLabel: 'Panel Surya',
        layer: 0, color: '#4B79A1', bbox: { x: 18, y: 92, w: 64, h: 44 },
        geom: { kind: 'rect', x: 18, y: 92, w: 64, h: 44, rx: 5 },
        detail: `<line x1="39.3" y1="94" x2="39.3" y2="134" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/><line x1="60.7" y1="94" x2="60.7" y2="134" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/><line x1="20" y1="114" x2="80" y2="114" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/>`
      },
      {
        id: 'wingR', shapeKey: 'sat_wing', shapeLabel: 'Persegi Panjang', partLabel: 'Panel Surya',
        layer: 0, color: '#4B79A1', bbox: { x: 158, y: 92, w: 64, h: 44 },
        geom: { kind: 'rect', x: 158, y: 92, w: 64, h: 44, rx: 5 },
        detail: `<line x1="179.3" y1="94" x2="179.3" y2="134" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/><line x1="200.7" y1="94" x2="200.7" y2="134" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/><line x1="160" y1="114" x2="220" y2="114" stroke="rgba(255,255,255,0.45)" stroke-width="1.8"/>`
      },
      {
        id: 'emitter', shapeKey: 'sat_diamond', shapeLabel: 'Belah Ketupat', partLabel: 'Pemancar',
        layer: 0, color: '#D96B5C', bbox: { x: 98, y: 148, w: 44, h: 52 },
        geom: { kind: 'poly', points: '120,148 142,174 120,200 98,174' },
        detail: `<line x1="120" y1="155" x2="105" y2="174" stroke="rgba(255,255,255,0.45)" stroke-width="2.2" stroke-linecap="round"/>`
      }
    ]
  },
  {
    id: 'rumah',
    title: 'Rakit Pos Rumah Bulan',
    bgDecor: `<line x1="24" y1="206" x2="216" y2="206" stroke="#CEC5B2" stroke-width="2" stroke-linecap="round"/>`,
    doneExtra: `
      <line x1="120" y1="34" x2="120" y2="14" stroke="#232B38" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="120,14 140,20 120,26" fill="#68A37C" stroke="#232B38" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    slots: [
      {
        id: 'roof', shapeKey: 'rumah_roof', shapeLabel: 'Segitiga', partLabel: 'Atap Pos',
        layer: 0, color: '#D96B5C', bbox: { x: 54, y: 34, w: 132, h: 60 },
        geom: { kind: 'poly', points: '120,34 186,94 54,94' },
        detail: `<line x1="118" y1="42" x2="68" y2="88" stroke="rgba(255,255,255,0.38)" stroke-width="2.8" stroke-linecap="round"/>`
      },
      {
        id: 'wall', shapeKey: 'rumah_wall', shapeLabel: 'Persegi Panjang', partLabel: 'Dinding',
        layer: 0, color: '#F4E3B2', bbox: { x: 66, y: 94, w: 108, h: 88 },
        geom: { kind: 'rect', x: 66, y: 94, w: 108, h: 88, rx: 4 },
        detail: `<line x1="72" y1="100" x2="168" y2="100" stroke="rgba(255,255,255,0.55)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'pad', shapeKey: 'rumah_pad', shapeLabel: 'Trapesium', partLabel: 'Pondasi',
        layer: 0, color: '#7C8B9E', bbox: { x: 40, y: 182, w: 160, h: 24 },
        geom: { kind: 'poly', points: '56,182 184,182 200,206 40,206' },
        detail: `<line x1="60" y1="187" x2="180" y2="187" stroke="rgba(255,255,255,0.38)" stroke-width="2.2" stroke-linecap="round"/>`
      },
      {
        id: 'window', shapeKey: 'rumah_win', shapeLabel: 'Lingkaran', partLabel: 'Jendela',
        layer: 1, color: '#6BA3C9', bbox: { x: 103, y: 104, w: 34, h: 34 },
        geom: { kind: 'circle', cx: 120, cy: 121, r: 17 },
        detail: `<path d="M112 115 A9 9 0 0 1 124 112" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'door', shapeKey: 'rumah_door', shapeLabel: 'Setengah Lingkaran', partLabel: 'Pintu Kubah',
        layer: 1, color: '#68A37C', bbox: { x: 96, y: 158, w: 48, h: 24 },
        geom: { kind: 'path', d: 'M 96 182 A 24 24 0 0 1 144 182 Z' },
        detail: `<circle cx="128" cy="173" r="2.4" fill="#F4E3B2"/>`
      }
    ]
  },
  {
    id: 'pesawat',
    title: 'Rakit Pesawat Ulang-Alik',
    bgDecor: ``,
    doneExtra: `
      <path d="M96 201 Q104 226 112 201 Z" fill="#6BA3C9" stroke="#232B38" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M128 201 Q136 226 144 201 Z" fill="#6BA3C9" stroke="#232B38" stroke-width="1.8" stroke-linejoin="round"/>
    `,
    slots: [
      {
        id: 'wingL', shapeKey: 'shuttle_wing_l', shapeLabel: 'Segitiga Siku', partLabel: 'Sayap Kiri',
        layer: 0, color: '#4B79A1', bbox: { x: 30, y: 92, w: 60, h: 78 },
        geom: { kind: 'poly', points: '90,92 90,170 30,170' },
        detail: `<line x1="85" y1="104" x2="40" y2="164" stroke="rgba(255,255,255,0.36)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'wingR', shapeKey: 'shuttle_wing_r', shapeLabel: 'Segitiga Siku', partLabel: 'Sayap Kanan',
        layer: 0, color: '#4B79A1', bbox: { x: 150, y: 92, w: 60, h: 78 },
        geom: { kind: 'poly', points: '150,92 210,170 150,170' },
        detail: `<line x1="155" y1="104" x2="200" y2="164" stroke="rgba(255,255,255,0.36)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'tail', shapeKey: 'shuttle_tail', shapeLabel: 'Trapesium', partLabel: 'Ekor Mesin',
        layer: 0, color: '#E5BE5B', bbox: { x: 82, y: 174, w: 76, h: 26 },
        geom: { kind: 'poly', points: '96,174 144,174 158,200 82,200' },
        detail: `<line x1="98" y1="179" x2="142" y2="179" stroke="rgba(255,255,255,0.5)" stroke-width="2.2" stroke-linecap="round"/>`
      },
      {
        id: 'hull', shapeKey: 'shuttle_hull', shapeLabel: 'Persegi Panjang', partLabel: 'Badan',
        layer: 0, color: '#F4E3B2', bbox: { x: 90, y: 74, w: 60, h: 100 },
        geom: { kind: 'rect', x: 90, y: 74, w: 60, h: 100, rx: 3 },
        detail: `<line x1="96" y1="80" x2="96" y2="168" stroke="rgba(255,255,255,0.55)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'nose', shapeKey: 'shuttle_nose', shapeLabel: 'Segitiga', partLabel: 'Moncong',
        layer: 0, color: '#D96B5C', bbox: { x: 90, y: 22, w: 60, h: 52 },
        geom: { kind: 'poly', points: '120,22 150,74 90,74' },
        detail: `<line x1="118" y1="30" x2="98" y2="68" stroke="rgba(255,255,255,0.4)" stroke-width="2.5" stroke-linecap="round"/>`
      },
      {
        id: 'canopy', shapeKey: 'shuttle_canopy', shapeLabel: 'Belah Ketupat', partLabel: 'Kaca Kokpit',
        layer: 1, color: '#6BA3C9', bbox: { x: 102, y: 98, w: 36, h: 52 },
        geom: { kind: 'poly', points: '120,98 138,124 120,150 102,124' },
        detail: `<line x1="120" y1="106" x2="109" y2="123" stroke="rgba(255,255,255,0.68)" stroke-width="2.4" stroke-linecap="round"/>`
      }
    ]
  },
  {
    id: 'stasiun',
    title: 'Rakit Stasiun Antariksa',
    bgDecor: ``,
    doneExtra: `
      <circle cx="120" cy="20" r="4" fill="#D96B5C" stroke="#232B38" stroke-width="1.8"/>
      <path d="M46 52 L48 56.5 L52.5 58.5 L48 60.5 L46 65 L44 60.5 L39.5 58.5 L44 56.5 Z" fill="#E5BE5B"/>
      <path d="M194 176 L196 180.5 L200.5 182.5 L196 184.5 L194 189 L192 184.5 L187.5 182.5 L192 180.5 Z" fill="#E5BE5B"/>
    `,
    slots: [
      {
        id: 'spire', shapeKey: 'sta_diamond', shapeLabel: 'Belah Ketupat', partLabel: 'Menara Atas',
        layer: 0, color: '#8D7BB0', bbox: { x: 100, y: 26, w: 40, h: 54 },
        geom: { kind: 'poly', points: '120,26 140,53 120,80 100,53' },
        detail: `<line x1="120" y1="34" x2="107" y2="52" stroke="rgba(255,255,255,0.48)" stroke-width="2.2" stroke-linecap="round"/>`
      },
      {
        id: 'dock', shapeKey: 'sta_dock', shapeLabel: 'Segitiga', partLabel: 'Kapsul Bawah',
        layer: 0, color: '#68A37C', bbox: { x: 90, y: 160, w: 60, h: 46 },
        geom: { kind: 'poly', points: '120,160 150,206 90,206' },
        detail: `<line x1="118" y1="168" x2="98" y2="200" stroke="rgba(255,255,255,0.42)" stroke-width="2.4" stroke-linecap="round"/>`
      },
      {
        id: 'panelL', shapeKey: 'sta_panel', shapeLabel: 'Persegi Panjang', partLabel: 'Sayap Surya',
        layer: 0, color: '#E5BE5B', bbox: { x: 20, y: 100, w: 64, h: 40 },
        geom: { kind: 'rect', x: 20, y: 100, w: 64, h: 40, rx: 5 },
        detail: `<line x1="41.3" y1="102" x2="41.3" y2="138" stroke="#232B38" opacity="0.28" stroke-width="1.8"/><line x1="62.7" y1="102" x2="62.7" y2="138" stroke="#232B38" opacity="0.28" stroke-width="1.8"/><line x1="22" y1="120" x2="82" y2="120" stroke="#232B38" opacity="0.28" stroke-width="1.8"/>`
      },
      {
        id: 'panelR', shapeKey: 'sta_panel', shapeLabel: 'Persegi Panjang', partLabel: 'Sayap Surya',
        layer: 0, color: '#E5BE5B', bbox: { x: 156, y: 100, w: 64, h: 40 },
        geom: { kind: 'rect', x: 156, y: 100, w: 64, h: 40, rx: 5 },
        detail: `<line x1="177.3" y1="102" x2="177.3" y2="138" stroke="#232B38" opacity="0.28" stroke-width="1.8"/><line x1="198.7" y1="102" x2="198.7" y2="138" stroke="#232B38" opacity="0.28" stroke-width="1.8"/><line x1="158" y1="120" x2="218" y2="120" stroke="#232B38" opacity="0.28" stroke-width="1.8"/>`
      },
      {
        id: 'coreHex', shapeKey: 'sta_hex', shapeLabel: 'Segi Enam', partLabel: 'Modul Inti',
        layer: 0, color: '#F4E3B2', bbox: { x: 84, y: 80, w: 72, h: 80 },
        geom: { kind: 'poly', points: '120,80 156,100 156,140 120,160 84,140 84,100' },
        detail: `<line x1="118" y1="86" x2="90" y2="102" stroke="rgba(255,255,255,0.6)" stroke-width="2.6" stroke-linecap="round"/>`
      },
      {
        id: 'window', shapeKey: 'sta_win', shapeLabel: 'Lingkaran', partLabel: 'Jendela Inti',
        layer: 1, color: '#6BA3C9', bbox: { x: 101, y: 101, w: 38, h: 38 },
        geom: { kind: 'circle', cx: 120, cy: 120, r: 19 },
        detail: `<circle cx="120" cy="120" r="12" fill="#8FC3E3" opacity="0.8"/><path d="M112 114 A9 9 0 0 1 124 111" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2.4" stroke-linecap="round"/>`
      }
    ]
  }
];

let bentukIdx = 0;
let bentukPlacedSlots = new Set();
let bentukUsedPieces = new Set();
let bentukTrayPieces = [];
let bentukSelectedPieceId = null;
let bentukHoverSlotId = null;
let bentukLastPlacedId = null;

function _bentukGeomEl(geom, attrs) {
  if (geom.kind === 'poly') return `<polygon points="${geom.points}" ${attrs}/>`;
  if (geom.kind === 'rect') return `<rect x="${geom.x}" y="${geom.y}" width="${geom.w}" height="${geom.h}" rx="${geom.rx || 0}" ${attrs}/>`;
  if (geom.kind === 'circle') return `<circle cx="${geom.cx}" cy="${geom.cy}" r="${geom.r}" ${attrs}/>`;
  if (geom.kind === 'path') return `<path d="${geom.d}" ${attrs}/>`;
  return '';
}

function _renderBentukCavity(slot, isHover) {
  const fill = isHover
    ? (slot.layer === 1 ? '#D6E7F5' : 'rgba(93, 144, 181, 0.22)')
    : (slot.layer === 1 ? '#EAE2CF' : '#EAE3D2');
  const stroke = isHover ? '#477CA6' : (slot.layer === 1 ? '#647489' : '#738296');
  const sw = isHover ? '3' : '2.2';
  const dash = isHover ? '' : 'stroke-dasharray="6 4"';
  const halo = (slot.layer === 1 && !isHover)
    ? _bentukGeomEl(slot.geom, `fill="none" stroke="#FAF7F0" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`)
    : '';
  const main = _bentukGeomEl(
    slot.geom,
    `fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash} stroke-linejoin="round" stroke-linecap="round"`
  );
  return `<g class="bentuk-slot-group" data-slot-id="${slot.id}" style="cursor:pointer">${halo}${main}</g>`;
}

function _renderBentukBlock(slot, animatePop = false, strokeWidth = 2.6) {
  const cx = slot.bbox.x + slot.bbox.w / 2;
  const cy = slot.bbox.y + slot.bbox.h / 2;
  const shape = _bentukGeomEl(
    slot.geom,
    `fill="${slot.color}" stroke="#232B38" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round"`
  );
  const cls = animatePop ? ' class="anim-pop"' : '';
  const origin = animatePop ? ` style="transform-origin:${cx}px ${cy}px"` : '';
  return `<g${cls}${origin}>${shape}${slot.detail || ''}</g>`;
}

function _renderBentukPieceSVG(slot, maxW, maxH) {
  const pad = 6;
  const vx = slot.bbox.x - pad;
  const vy = slot.bbox.y - pad;
  const vw = slot.bbox.w + pad * 2;
  const vh = slot.bbox.h + pad * 2;
  const scale = Math.min(maxW / vw, maxH / vh, 0.78);
  const w = Math.max(22, Math.round(vw * scale));
  const h = Math.max(20, Math.round(vh * scale));
  const sw = Math.min(5.2, Math.max(2.4, 2.15 / scale)).toFixed(2);
  return `<svg viewBox="${vx} ${vy} ${vw} ${vh}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" fill="none" style="display:block;pointer-events:none;overflow:visible">${_renderBentukBlock(slot, false, sw)}</svg>`;
}

function _buildBentukTray(bp) {
  const raw = bp.slots.map((slot, i) => ({
    pieceId: `bp_${bp.id}_${i}`,
    slotRef: slot,
    shapeKey: slot.shapeKey,
    shapeLabel: slot.shapeLabel,
    partLabel: slot.partLabel
  }));
  // Shuffle tray order so blocks aren't in obvious top-to-bottom sequence
  for (let attempt = 0; attempt < 12; attempt++) {
    for (let i = raw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [raw[i], raw[j]] = [raw[j], raw[i]];
    }
    const unchanged = raw.filter((p, idx) => p.slotRef.id === bp.slots[idx].id).length;
    if (unchanged <= 1) break;
  }
  return raw;
}

function initBentukGame(advance = false, stepDelta = 1) {
  if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
  if (advance) {
    bentukIdx = (bentukIdx + stepDelta + BENTUK_BLUEPRINTS.length) % BENTUK_BLUEPRINTS.length;
  }
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  bentukPlacedSlots = new Set();
  bentukUsedPieces = new Set();
  bentukSelectedPieceId = null;
  bentukHoverSlotId = null;
  bentukLastPlacedId = null;
  bentukTrayPieces = _buildBentukTray(bp);

  const titleEl = document.getElementById('bentuk-title');
  if (titleEl) titleEl.textContent = bp.title;
  const idxEl = document.getElementById('bentuk-index-label');
  if (idxEl) idxEl.textContent = `${bentukIdx + 1} / ${BENTUK_BLUEPRINTS.length}`;
  const fbEl = document.getElementById('bentuk-feedback');
  if (fbEl) {
    fbEl.textContent = 'Seret balok bentuk ke cekungan yang pas';
    fbEl.style.color = 'var(--muted-foreground)';
  }
  _syncBentukProgress();
  renderBentukBoard();
  renderBentukTray();
}

function _syncBentukProgress() {
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  const pill = document.getElementById('bentuk-progress-pill');
  if (pill && bp) {
    pill.textContent = `${bentukPlacedSlots.size} / ${bp.slots.length} balok`;
  }
}

function renderBentukBoard() {
  const wrap = document.getElementById('bentuk-board-wrap');
  if (!wrap) return;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  const allDone = bp.slots.every(s => bentukPlacedSlots.has(s.id));

  // Render layer 0 first, then layer 1 on top so inset cavities/blocks never get covered
  const ordered = bp.slots.slice().sort((a, b) => a.layer - b.layer);
  const layersSvg = ordered.map(slot => {
    if (bentukPlacedSlots.has(slot.id)) {
      return _renderBentukBlock(slot, bentukLastPlacedId === slot.id);
    }
    return _renderBentukCavity(slot, bentukHoverSlotId === slot.id);
  }).join('\n');

  wrap.innerHTML = `
    <svg id="bentuk-board-svg" viewBox="0 0 ${BENTUK_BOARD_SIZE} ${BENTUK_BOARD_SIZE}" width="100%" height="100%" fill="none" style="display:block;user-select:none;-webkit-user-select:none;touch-action:none">
      ${bp.bgDecor || ''}
      ${layersSvg}
      ${allDone ? `<g class="anim-pop" style="transform-origin:120px 120px">${bp.doneExtra || ''}</g>` : ''}
    </svg>`;

  const svgEl = document.getElementById('bentuk-board-svg');
  if (svgEl && !allDone) {
    svgEl.addEventListener('pointerdown', e => {
      if (!bentukSelectedPieceId) return;
      const piece = bentukTrayPieces.find(p => p.pieceId === bentukSelectedPieceId);
      if (!piece || bentukUsedPieces.has(piece.pieceId)) return;
      const pt = _clientToBentukBoard(e.clientX, e.clientY);
      if (!pt) return;
      const hit = _findMatchingBentukSlot(bp, piece.shapeKey, pt.x, pt.y, 34);
      if (hit) {
        e.preventDefault();
        _commitBentukPlacement(bp, piece, hit);
      } else {
        const anyUnfilled = bp.slots.some(s => !bentukPlacedSlots.has(s.id) && _distToSlotBox(s, pt.x, pt.y) <= 18);
        if (anyUnfilled) {
          _feedbackBentukWrong(null);
        }
      }
    });
  }
}

function renderBentukTray() {
  const tray = document.getElementById('bentuk-tray');
  if (!tray) return;
  const bp = BENTUK_BLUEPRINTS[bentukIdx];
  tray.innerHTML = '';

  bentukTrayPieces.forEach(piece => {
    const done = bentukUsedPieces.has(piece.pieceId);
    const selected = !done && bentukSelectedPieceId === piece.pieceId;
    const card = document.createElement('div');
    card.className = `bentuk-piece-card${done ? ' is-done' : ''}${selected ? ' is-selected' : ''}`;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${piece.shapeLabel} - ${piece.partLabel}`);

    card.innerHTML = `
      <div class="bentuk-piece-preview">
        ${done ? uiIcon('check', 22) : _renderBentukPieceSVG(piece.slotRef, 68, 46)}
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:1px;pointer-events:none">
        <span class="bentuk-piece-title">${piece.shapeLabel}</span>
        <span class="bentuk-piece-sub">${piece.partLabel}</span>
      </div>`;

    if (!done) {
      _attachBentukPieceDrag(card, piece, bp);
    }
    tray.appendChild(card);
  });
}

function _clientToBentukBoard(clientX, clientY) {
  const svg = document.getElementById('bentuk-board-svg');
  if (!svg) return null;
  const r = svg.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  return {
    x: ((clientX - r.left) / r.width) * BENTUK_BOARD_SIZE,
    y: ((clientY - r.top) / r.height) * BENTUK_BOARD_SIZE,
    insideBoard: clientX >= r.left - 22 && clientX <= r.right + 22 && clientY >= r.top - 22 && clientY <= r.bottom + 22,
    pxPerUnit: r.width / BENTUK_BOARD_SIZE
  };
}

function _distToSlotBox(slot, bx, by) {
  const dx = Math.max(slot.bbox.x - bx, 0, bx - (slot.bbox.x + slot.bbox.w));
  const dy = Math.max(slot.bbox.y - by, 0, by - (slot.bbox.y + slot.bbox.h));
  return Math.hypot(dx, dy);
}

function _findMatchingBentukSlot(bp, shapeKey, bx, by, snapRadius = 42) {
  const candidates = bp.slots.filter(s => !bentukPlacedSlots.has(s.id) && s.shapeKey === shapeKey);
  let best = null;
  let bestScore = Infinity;
  candidates.forEach(s => {
    const cx = s.bbox.x + s.bbox.w / 2;
    const cy = s.bbox.y + s.bbox.h / 2;
    const cDist = Math.hypot(bx - cx, by - cy);
    const bDist = _distToSlotBox(s, bx, by);
    if (cDist <= snapRadius || bDist <= 18) {
      // Slightly prioritize top-layer inset slots on close ties
      const score = cDist - s.layer * 3;
      if (score < bestScore) {
        bestScore = score;
        best = s;
      }
    }
  });
  return best;
}

function _commitBentukPlacement(bp, piece, targetSlot) {
  bentukPlacedSlots.add(targetSlot.id);
  bentukUsedPieces.add(piece.pieceId);
  bentukSelectedPieceId = null;
  bentukHoverSlotId = null;
  bentukLastPlacedId = targetSlot.id;

  sfx.pop();
  _syncBentukProgress();
  renderBentukBoard();
  renderBentukTray();

  const fbEl = document.getElementById('bentuk-feedback');
  const allDone = bp.slots.every(s => bentukPlacedSlots.has(s.id));

  if (allDone) {
    if (fbEl) {
      fbEl.innerHTML = `<span class="inline-flex items-center gap-1.5">${uiIcon('sparkle', 16)}<span>Hore, ${bp.title} selesai dirakit</span></span>`;
      fbEl.style.color = '#3F7D55';
    }
    sfx.launch();
    state.stats.puzzleWins = (state.stats.puzzleWins || 0) + 1;
    awardMissionReward('Puzzle Susun Bentuk', 1, 2);

    let advanced = false;
    const goNext = () => {
      if (advanced) return;
      advanced = true;
      if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
      if (activeTab === 'main' && activeMiniGame === 'bentuk') initBentukGame(true, 1);
    };
    bentukTimer = setTimeout(goNext, 2300);
    speak('Keren sekali, semua bentuk terpasang!', {
      excited: true,
      onEnd: () => {
        if (bentukTimer) { clearTimeout(bentukTimer); bentukTimer = null; }
        bentukTimer = setTimeout(goNext, 650);
      }
    });
  } else if (fbEl) {
    const rem = bp.slots.length - bentukPlacedSlots.size;
    fbEl.innerHTML = `<span class="inline-flex items-center gap-1.5">${uiIcon('check', 15)}<span>Pas · ${piece.shapeLabel} terpasang (${rem} lagi)</span></span>`;
    fbEl.style.color = '#3F7D55';
  }
}

function _feedbackBentukWrong(cardEl) {
  sfx.softNo();
  const fbEl = document.getElementById('bentuk-feedback');
  if (fbEl) {
    fbEl.textContent = 'Kurang tepat, coba cocokkan bentuknya';
    fbEl.style.color = '#C86455';
  }
  if (cardEl) {
    cardEl.classList.add('anim-wobble');
    setTimeout(() => cardEl.classList.remove('anim-wobble'), 360);
  }
  speak('Kurang tepat, coba bentuk yang lain');
}

function _attachBentukPieceDrag(cardEl, piece, bp) {
  cardEl.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    try { cardEl.setPointerCapture(e.pointerId); } catch (_) {}

    const startX = e.clientX;
    const startY = e.clientY;
    const liftY = e.pointerType === 'touch' ? 18 : 0;
    let moved = false;

    const boardInfo = _clientToBentukBoard(e.clientX, e.clientY);
    const pxPerUnit = boardInfo ? boardInfo.pxPerUnit : 1;
    const pad = 6;
    const slot = piece.slotRef;
    const vx = slot.bbox.x - pad;
    const vy = slot.bbox.y - pad;
    const vw = slot.bbox.w + pad * 2;
    const vh = slot.bbox.h + pad * 2;
    const gw = Math.round(vw * pxPerUnit);
    const gh = Math.round(vh * pxPerUnit);

    const ghost = document.createElement('div');
    ghost.innerHTML = `<svg viewBox="${vx} ${vy} ${vw} ${vh}" width="${gw}" height="${gh}" fill="none" style="display:block;overflow:visible">${_renderBentukBlock(slot, false)}</svg>`;
    ghost.style.position = 'fixed';
    ghost.style.left = `${e.clientX - gw / 2}px`;
    ghost.style.top = `${e.clientY - liftY - gh / 2}px`;
    ghost.style.width = `${gw}px`;
    ghost.style.height = `${gh}px`;
    ghost.style.zIndex = '9999';
    ghost.style.pointerEvents = 'none';
    ghost.style.touchAction = 'none';
    ghost.style.filter = 'drop-shadow(0 8px 14px rgba(35, 43, 56, 0.24))';
    ghost.style.opacity = '0.96';
    document.body.appendChild(ghost);

    function preventTouchScroll(ev) { ev.preventDefault(); }

    function onMove(ev) {
      ev.preventDefault();
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) >= 7) {
        moved = true;
      }
      ghost.style.left = `${ev.clientX - gw / 2}px`;
      ghost.style.top = `${ev.clientY - liftY - gh / 2}px`;

      const pt = _clientToBentukBoard(ev.clientX, ev.clientY - liftY);
      const hit = (pt && pt.insideBoard) ? _findMatchingBentukSlot(bp, piece.shapeKey, pt.x, pt.y, 44) : null;
      const nextHover = hit ? hit.id : null;
      if (nextHover !== bentukHoverSlotId) {
        bentukHoverSlotId = nextHover;
        bentukLastPlacedId = null;
        renderBentukBoard();
      }
    }

    function cleanup() {
      document.removeEventListener('touchmove', preventTouchScroll, { passive: false });
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      ghost.remove();
    }

    function onCancel() {
      cleanup();
      if (bentukHoverSlotId) {
        bentukHoverSlotId = null;
        renderBentukBoard();
      }
    }

    function onUp(ev) {
      cleanup();
      if (!moved) {
        if (bentukHoverSlotId) {
          bentukHoverSlotId = null;
          renderBentukBoard();
        }
        bentukSelectedPieceId = (bentukSelectedPieceId === piece.pieceId) ? null : piece.pieceId;
        sfx.pop();
        renderBentukTray();
        const fbEl = document.getElementById('bentuk-feedback');
        if (fbEl) {
          fbEl.textContent = bentukSelectedPieceId
            ? `${piece.shapeLabel} dipilih · ketuk cekungan yang cocok di papan atas`
            : 'Seret balok bentuk ke cekungan yang pas';
          fbEl.style.color = bentukSelectedPieceId ? '#477CA6' : 'var(--muted-foreground)';
        }
        return;
      }

      const pt = _clientToBentukBoard(ev.clientX, ev.clientY - liftY);
      if (!pt || !pt.insideBoard) {
        if (bentukHoverSlotId) {
          bentukHoverSlotId = null;
          renderBentukBoard();
        }
        return;
      }

      const hit = _findMatchingBentukSlot(bp, piece.shapeKey, pt.x, pt.y, 44);
      if (hit) {
        _commitBentukPlacement(bp, piece, hit);
      } else {
        if (bentukHoverSlotId) {
          bentukHoverSlotId = null;
          renderBentukBoard();
        }
        _feedbackBentukWrong(cardEl);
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
  const bentukPrevBtn = document.getElementById('bentuk-prev-btn');
  const bentukNextBtn = document.getElementById('bentuk-next-btn');
  if (leftBtn) leftBtn.addEventListener('click', () => handleScalePick('left'));
  if (rightBtn) rightBtn.addEventListener('click', () => handleScalePick('right'));
  if (retryBtn) retryBtn.addEventListener('click', () => { sfx.pop(); initPuzzleGame(true); });
  if (bentukPrevBtn) bentukPrevBtn.addEventListener('click', () => { sfx.pop(); initBentukGame(true, -1); });
  if (bentukNextBtn) bentukNextBtn.addEventListener('click', () => { sfx.pop(); initBentukGame(true, 1); });
});
