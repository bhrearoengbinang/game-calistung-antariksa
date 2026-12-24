'use strict';
// =========================================================================
// 15. TAB 7 — ARENA MINI-GAME (JEMBATAN BINTANG, TIMBANG KARGO, PUZZLE ROKET)
// =========================================================================
let activeMiniGame = 'jembatan';

function renderArcadeHub() {
  switchMiniGame(activeMiniGame);
}

function switchMiniGame(name) {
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
  if (name === 'puzzle') initPuzzleGame();
}

// -------------------------------------------------------------------------
// MINI-GAME 1: RAKIT JEMBATAN BINTANG (POLA WARNA & BENTUK)
// -------------------------------------------------------------------------
const BRIDGE_ITEMS = [
  { id: 'star_y', icon: '⭐', name: 'Bintang Kuning', bg: '#F7EBC6' },
  { id: 'moon_b', icon: '🌙', name: 'Bulan Biru',     bg: '#DCEAF4' },
  { id: 'planet_r', icon: '🪐', name: 'Planet Cincin', bg: '#F4DFD8' },
  { id: 'heart_p', icon: '💜', name: 'Hati Ungu',      bg: '#E9E2F2' },
  { id: 'leaf_g', icon: '🍀', name: 'Daun Hijau',     bg: '#DCEFE3' }
];
let bridgeAnswer = null;

function initJembatanGame() {
  const rowEl = document.getElementById('bridge-pattern-row');
  const choicesEl = document.getElementById('bridge-choices');
  const fbEl = document.getElementById('bridge-feedback');
  if (!rowEl || !choicesEl) return;

  const pool = [...BRIDGE_ITEMS].sort(() => Math.random() - 0.5);
  const a = pool[0], b = pool[1], c = pool[2];
  const isABC = Math.random() < 0.35;
  const seq = isABC ? [a, b, c, a, b] : [a, b, a, b, a];
  bridgeAnswer = isABC ? c : b;

  rowEl.innerHTML = '';
  seq.forEach(item => {
    const slot = document.createElement('div');
    slot.className = 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-[var(--border)] flex items-center justify-center text-3xl shadow-sm';
    slot.style.background = item.bg;
    slot.textContent = item.icon;
    rowEl.appendChild(slot);
  });

  const qSlot = document.createElement('div');
  qSlot.id = 'bridge-missing-slot';
  qSlot.className = 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-dashed flex items-center justify-center text-2xl font-extrabold anim-float';
  qSlot.style.borderColor = '#5D90B5';
  qSlot.style.background = 'rgba(111, 163, 199, 0.12)';
  qSlot.textContent = '❓';
  rowEl.appendChild(qSlot);

  const opts = [bridgeAnswer, ...pool.filter(x => x.id !== bridgeAnswer.id).slice(0, 2)].sort(() => Math.random() - 0.5);
  choicesEl.innerHTML = '';
  fbEl.textContent = 'Pilih gambar untuk menyambung jembatan!';
  fbEl.style.color = 'var(--muted-foreground)';

  opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-btn w-20 h-20 rounded-2xl border-2 border-[var(--border)] flex flex-col items-center justify-center text-4xl transition hover:opacity-90';
    btn.style.background = opt.bg;
    btn.textContent = opt.icon;
    btn.addEventListener('click', () => {
      if (opt.id === bridgeAnswer.id) {
        const miss = document.getElementById('bridge-missing-slot');
        if (miss) {
          miss.textContent = opt.icon;
          miss.style.borderStyle = 'solid';
          miss.style.borderColor = '#5B8C68';
          miss.style.background = opt.bg;
        }
        sfx.success();
        fbEl.textContent = '✨ Jembatan tersambung! Hebat!';
        fbEl.style.color = '#5B8C68';
        state.stats.bridgeWins = (state.stats.bridgeWins || 0) + 1;
        awardMissionReward('Jembatan Bintang', 1, 2);
        speak('Hebat, jembatan tersambung!', { excited: true });
        setTimeout(initJembatanGame, 1300);
      } else {
        sfx.softNo();
        fbEl.textContent = 'Coba lihat lagi polanya ya!';
        fbEl.style.color = '#C86455';
        speak('Coba lihat lagi polanya');
      }
    });
    choicesEl.appendChild(btn);
  });
}

// -------------------------------------------------------------------------
// MINI-GAME 2: TIMBANG KARGO PLANET (PERBANDINGAN BANYAK/SEDIKIT & BESAR/KECIL)
// -------------------------------------------------------------------------
let scaleCorrectSide = 'left';

function initTimbangGame() {
  const promptEl = document.getElementById('scale-prompt');
  const leftEl = document.getElementById('scale-box-left');
  const rightEl = document.getElementById('scale-box-right');
  const fbEl = document.getElementById('scale-feedback');
  if (!leftEl || !rightEl) return;

  const isSizeMode = Math.random() < 0.35;
  const askMore = Math.random() < 0.5;
  const emojiPool = ['⭐', '🪐', '☄️', '💎', '🚀'];
  const em = emojiPool[Math.floor(Math.random() * emojiPool.length)];

  leftEl.style.borderColor = 'var(--border)';
  rightEl.style.borderColor = 'var(--border)';
  fbEl.textContent = 'Ketuk peti yang benar!';
  fbEl.style.color = 'var(--muted-foreground)';

  if (isSizeMode) {
    const leftBig = Math.random() < 0.5;
    scaleCorrectSide = (askMore ? leftBig : !leftBig) ? 'left' : 'right';
    promptEl.textContent = askMore ? `Mana yang lebih BESAR?` : `Mana yang lebih KECIL?`;
    leftEl.innerHTML = `<span style="font-size:${leftBig ? '64px' : '28px'}; line-height:1;">${em}</span>`;
    rightEl.innerHTML = `<span style="font-size:${leftBig ? '28px' : '64px'}; line-height:1;">${em}</span>`;
  } else {
    let a = 1 + Math.floor(Math.random() * 5);
    let b = 1 + Math.floor(Math.random() * 5);
    if (a === b) b = a === 5 ? 4 : a + 1;
    scaleCorrectSide = (askMore ? a > b : a < b) ? 'left' : 'right';
    promptEl.textContent = askMore ? `Mana yang lebih BANYAK?` : `Mana yang lebih SEDIKIT?`;
    leftEl.innerHTML = `<div class="flex flex-wrap justify-center gap-1.5 text-3xl leading-none">${Array(a).fill(`<span>${em}</span>`).join('')}</div>`;
    rightEl.innerHTML = `<div class="flex flex-wrap justify-center gap-1.5 text-3xl leading-none">${Array(b).fill(`<span>${em}</span>`).join('')}</div>`;
  }

  speak(promptEl.textContent);
}

function handleScalePick(side) {
  const fbEl = document.getElementById('scale-feedback');
  const box = document.getElementById(side === 'left' ? 'scale-box-left' : 'scale-box-right');
  if (side === scaleCorrectSide) {
    if (box) box.style.borderColor = '#5B8C68';
    sfx.success();
    fbEl.textContent = '✅ Benar sekali!';
    fbEl.style.color = '#5B8C68';
    state.stats.scaleWins = (state.stats.scaleWins || 0) + 1;
    awardMissionReward('Timbang Kargo', 1, 2);
    speak('Benar sekali!', { excited: true });
    setTimeout(initTimbangGame, 1200);
  } else {
    if (box) box.style.borderColor = '#C86455';
    sfx.softNo();
    fbEl.textContent = 'Kurang tepat, coba bandingkan lagi!';
    fbEl.style.color = '#C86455';
    speak('Kurang tepat, coba bandingkan lagi');
  }
}

// -------------------------------------------------------------------------
// MINI-GAME 3: SUSUN PUZZLE ROKET (BENTUK GEOMETRI DASAR)
// -------------------------------------------------------------------------
const PUZZLE_PARTS = [
  { id: 'nose',   label: 'Segitiga (Moncong)', icon: '🔺' },
  { id: 'window', label: 'Lingkaran (Jendela)', icon: '🔵' },
  { id: 'body',   label: 'Persegi (Badan)',     icon: '🟨' },
  { id: 'wings',  label: 'Sayap Roket',         icon: '🪽' }
];
let puzzlePlaced = new Set();

function initPuzzleGame() {
  puzzlePlaced = new Set();
  const fbEl = document.getElementById('puzzle-feedback');
  if (fbEl) {
    fbEl.textContent = 'Ketuk semua kepingan untuk merakit roket!';
    fbEl.style.color = 'var(--muted-foreground)';
  }
  renderPuzzleSVG();
  renderPuzzleTray();
}

function renderPuzzleSVG() {
  const wrap = document.getElementById('puzzle-svg-wrap');
  if (!wrap) return;
  const nose = puzzlePlaced.has('nose');
  const body = puzzlePlaced.has('body');
  const win = puzzlePlaced.has('window');
  const wings = puzzlePlaced.has('wings');

  wrap.innerHTML = `
    <svg width="200" height="220" viewBox="0 0 200 220" fill="none">
      <path d="M62 128 L26 172 L62 166 Z M138 128 L174 172 L138 166 Z"
        fill="${wings ? '#6FA3C7' : 'rgba(139,149,163,0.18)'}"
        stroke="${wings ? '#2B3240' : '#8B95A3'}" stroke-width="3.5"
        ${wings ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>
      <rect x="62" y="84" width="76" height="86" rx="10"
        fill="${body ? '#F5E199' : 'rgba(139,149,163,0.16)'}"
        stroke="${body ? '#2B3240' : '#8B95A3'}" stroke-width="3.5"
        ${body ? '' : 'stroke-dasharray="7 5"'}/>
      <polygon points="100,20 62,84 138,84"
        fill="${nose ? '#D97766' : 'rgba(139,149,163,0.16)'}"
        stroke="${nose ? '#2B3240' : '#8B95A3'}" stroke-width="3.5"
        ${nose ? '' : 'stroke-dasharray="7 5"'} stroke-linejoin="round"/>
      <circle cx="100" cy="122" r="20"
        fill="${win ? '#6FA3C7' : 'rgba(139,149,163,0.16)'}"
        stroke="${win ? '#2B3240' : '#8B95A3'}" stroke-width="3.5"
        ${win ? '' : 'stroke-dasharray="6 4"'}/>
      ${puzzlePlaced.size === 4 ? '<path d="M84 174 Q100 214 116 174 Z" fill="#E09F5A"/>' : ''}
    </svg>`;
}

function renderPuzzleTray() {
  const tray = document.getElementById('puzzle-tray');
  if (!tray) return;
  tray.innerHTML = '';
  PUZZLE_PARTS.forEach(part => {
    const done = puzzlePlaced.has(part.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = done;
    btn.className = 'game-btn py-2.5 px-3 rounded-2xl border-2 text-xs font-bold flex flex-col items-center gap-1 transition';
    btn.style.borderColor = done ? '#5B8C68' : 'var(--border)';
    btn.style.background = done ? 'rgba(126, 168, 134, 0.22)' : 'var(--card)';
    btn.style.opacity = done ? '0.6' : '1';
    btn.innerHTML = `<span class="text-3xl leading-none">${done ? '✅' : part.icon}</span><span>${part.label}</span>`;
    btn.addEventListener('click', () => {
      puzzlePlaced.add(part.id);
      sfx.pop();
      renderPuzzleSVG();
      renderPuzzleTray();
      if (puzzlePlaced.size === 4) {
        const fbEl = document.getElementById('puzzle-feedback');
        if (fbEl) {
          fbEl.textContent = '🚀 Roket siap meluncur! Keren!';
          fbEl.style.color = '#5B8C68';
        }
        sfx.launch();
        state.stats.puzzleWins = (state.stats.puzzleWins || 0) + 1;
        awardMissionReward('Puzzle Roket', 1, 2);
        speak('Hore, roket siap meluncur!', { excited: true });
        setTimeout(initPuzzleGame, 1700);
      }
    });
    tray.appendChild(btn);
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
  if (retryBtn) retryBtn.addEventListener('click', () => { sfx.pop(); initPuzzleGame(); });
});
