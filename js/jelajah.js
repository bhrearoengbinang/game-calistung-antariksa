'use strict';
// =========================================================================
// 16. JELAJAH PLANET (5 LANGKAH + KARTU BACA SUARA + STIKER RAHASIA GALAKSI)
// =========================================================================
const JELAJAH_MAX_STEPS = 5;
const JELAJAH_ENCOUNTER_STEPS = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 };

const JELAJAH_CONSONANTS = [
  { c: 'b', bg: '#DCEAF4', words: ['ba ju', 'bo la', 'bu ku', 'ba tu', 'bi ru'] },
  { c: 'c', bg: '#F4DFD8', words: ['ca be', 'ci ci', 'cu ci', 'co ba', 'ca ri'] },
  { c: 'd', bg: '#DCEFE3', words: ['da si', 'da du', 'de wi', 'do a', 'du ri'] },
  { c: 'f', bg: '#E9E2F2', words: ['fo to', 'fa ni', 'fi la', 'fo ri', 'fa ti'] },
  { c: 'g', bg: '#F7EBC6', words: ['gi gi', 'gu la', 'gu ri', 'ga ya', 'ge ma'] },
  { c: 'h', bg: '#DCEAF4', words: ['ha ti', 'hi ju', 'hu lu', 'he ro', 'ha ri'] },
  { c: 'j', bg: '#F4DFD8', words: ['ja ri', 'ja mu', 'ju di', 'je mu', 'jo ni'] },
  { c: 'k', bg: '#DCEFE3', words: ['ku da', 'ka ki', 'ka ca', 'ko pi', 'ka yu'] },
  { c: 'l', bg: '#F7EBC6', words: ['la da', 'le le', 'lu cu', 'lo bi', 'la bu'] },
  { c: 'm', bg: '#E9E2F2', words: ['ma du', 'me ja', 'ma ta', 'mi lo', 'be mo'] },
  { c: 'n', bg: '#DCEAF4', words: ['na ga', 'na si', 'ni na', 'no ta', 'nu ri'] },
  { c: 'p', bg: '#F4DFD8', words: ['pi ta', 'pa lu', 'pa ku', 'po la', 'pi pi'] },
  { c: 'r', bg: '#DCEFE3', words: ['ro ti', 'ro da', 'ru sa', 'ra ja', 'ri ma'] },
  { c: 's', bg: '#F7EBC6', words: ['sa pi', 'sa te', 'su su', 'sa pu', 'so to'] },
  { c: 't', bg: '#DCEAF4', words: ['to pi', 'ta li', 'ti su', 'ta hu', 'tu gu'] },
  { c: 'v', bg: '#E9E2F2', words: ['va sa', 'vi la', 'vo la', 'va ri', 've na'] },
  { c: 'w', bg: '#F4DFD8', words: ['sa wi', 'we li', 'ku wu', 'wa ge', 'wo na'] },
  { c: 'y', bg: '#DCEFE3', words: ['yu ni', 'yo ga', 'ya ti', 'yo yo', 'ya ma'] },
  { c: 'z', bg: '#F7EBC6', words: ['zi ni', 'zo na', 'za ki', 'zi ra', 'ze bra'] }
];

function discIMG(stickerId, alt = '') {
  return `<img src="./assets/stickers/${stickerId}.png" alt="${alt}" width="36" height="36" style="width:36px;height:36px;object-fit:contain;display:block;pointer-events:none;filter:drop-shadow(0 2px 4px rgba(35,43,56,0.18))" draggable="false" />`;
}

// 5 penemuan unik per planet: langkah 1-4 objek planet, langkah 5 = STIKER RAHASIA GALAKSI!
const PLANET_DISCOVERIES = {
  jungle: [
    { id: 'j_tiger',   name: 'Harimau Angkasa',       svg: discIMG('tiger_space', 'Harimau Angkasa') },
    { id: 'j_plant',   name: 'Tanaman Karnivora',     svg: discIMG('flyplant', 'Tanaman Karnivora') },
    { id: 'j_mush',    name: 'Jamur Bercahaya',       svg: discIMG('mushroom', 'Jamur Bercahaya') },
    { id: 'j_firefly', name: 'Kunang Bintang',        svg: discIMG('sparkle', 'Kunang Bintang') },
    { id: 'secret_jungle', name: 'Kompas Hutan Emas', stickerId: 'secret_jungle', isSecret: true, svg: discIMG('secret_jungle', 'Kompas Hutan Emas') }
  ],
  ocean: [
    { id: 'o_monster', name: 'Monster Laut Ramah',    svg: discIMG('seamonster', 'Monster Laut') },
    { id: 'o_octo',    name: 'Gurita Pelangi',        svg: discIMG('octopus', 'Gurita Pelangi') },
    { id: 'o_jelly',   name: 'Ubur-Ubur Lampu',       svg: discIMG('jelly', 'Ubur-Ubur Lampu') },
    { id: 'o_sub',     name: 'Kapal Selam Mini',      svg: discIMG('submarine', 'Kapal Selam') },
    { id: 'secret_ocean', name: 'Kerang Mutiara Laut', stickerId: 'secret_ocean', isSecret: true, svg: discIMG('secret_ocean', 'Kerang Mutiara Laut') }
  ],
  mars: [
    { id: 'm_rover',   name: 'Rover Mars',            svg: discIMG('rover', 'Rover Mars') },
    { id: 'm_flag',    name: 'Bendera Bulan',         svg: discIMG('flag', 'Bendera Bulan') },
    { id: 'm_meteor',  name: 'Batu Meteor Merah',     svg: discIMG('meteor', 'Batu Meteor') },
    { id: 'm_planet',  name: 'Pecahan Planet Mars',   svg: discIMG('mars', 'Mars') },
    { id: 'secret_mars', name: 'Kunci Kristal Mars',  stickerId: 'secret_mars', isSecret: true, svg: discIMG('secret_mars', 'Kunci Kristal Mars') }
  ],
  war: [
    { id: 'w_robot',   name: 'Robot Penjaga',         svg: discIMG('robot', 'Robot Penjaga') },
    { id: 'w_jet',     name: 'Pesawat Laser',         svg: discIMG('fighter', 'Pesawat Laser') },
    { id: 'w_sat',     name: 'Satelit Orbit',         svg: discIMG('satellite', 'Satelit Orbit') },
    { id: 'w_station', name: 'Stasiun Angkasa',       svg: discIMG('station', 'Stasiun Angkasa') },
    { id: 'secret_war', name: 'Perisai Pelangi',      stickerId: 'secret_war', isSecret: true, svg: discIMG('secret_war', 'Perisai Pelangi') }
  ],
  crystal: [
    { id: 'c_crystal', name: 'Kristal Bintang',       svg: discIMG('crystal', 'Kristal Bintang') },
    { id: 'c_aurora',  name: 'Cahaya Aurora',         svg: discIMG('aurora', 'Cahaya Aurora') },
    { id: 'c_nebula',  name: 'Kabut Nebula',          svg: discIMG('nebula', 'Kabut Nebula') },
    { id: 'c_comet',   name: 'Komet Kristal',         svg: discIMG('comet', 'Komet Kristal') },
    { id: 'secret_crystal', name: 'Lentera Aurora',   stickerId: 'secret_crystal', isSecret: true, svg: discIMG('secret_crystal', 'Lentera Aurora') }
  ],
  candy: [
    { id: 'k_planet',  name: 'Bola Permen',           svg: discIMG('candyplanet', 'Bola Permen') },
    { id: 'k_heart',   name: 'Hati Gula',             svg: discIMG('heart', 'Hati Gula') },
    { id: 'k_star',    name: 'Bintang Manis',         svg: discIMG('star_smile', 'Bintang Manis') },
    { id: 'k_cloud',   name: 'Pulau Awan',            svg: discIMG('rainbowplanet', 'Pulau Awan') },
    { id: 'secret_candy', name: 'Mahkota Permen Emas', stickerId: 'secret_candy', isSecret: true, svg: discIMG('secret_candy', 'Mahkota Permen Emas') }
  ],
  ice: [
    { id: 'i_peng',    name: 'Penguin Astronot',      svg: discIMG('penguin', 'Penguin Astronot') },
    { id: 'i_flake',   name: 'Salju Raksasa',         svg: discIMG('snowflake', 'Salju Raksasa') },
    { id: 'i_planet',  name: 'Planet Es',             svg: discIMG('iceplanet', 'Planet Es') },
    { id: 'i_scope',   name: 'Teleskop Kutub',        svg: discIMG('telescope', 'Teleskop Kutub') },
    { id: 'secret_ice', name: 'Tongkat Salju Bintang', stickerId: 'secret_ice', isSecret: true, svg: discIMG('secret_ice', 'Tongkat Salju Bintang') }
  ],
  rainbow: [
    { id: 'r_pega',    name: 'Kuda Terbang',          svg: discIMG('unicorn', 'Kuda Terbang') },
    { id: 'r_dragon',  name: 'Naga Pelangi',          svg: discIMG('dragon', 'Naga Pelangi') },
    { id: 'r_bridge',  name: 'Pelangi Langit',        svg: discIMG('rainbow', 'Pelangi Langit') },
    { id: 'r_gold',    name: 'Planet Emas',           svg: discIMG('goldplanet', 'Planet Emas') },
    { id: 'secret_rainbow', name: 'Emblem Istana Pelangi', stickerId: 'secret_rainbow', isSecret: true, svg: discIMG('secret_rainbow', 'Emblem Istana Pelangi') }
  ]
};

const _jelajahBgCache = {};
function _getJelajahBg(planetId) {
  if (_jelajahBgCache[planetId]) return _jelajahBgCache[planetId];
  const img = new Image();
  img.onload = () => drawJelajahCanvas();
  img.src = `./assets/jelajah/${planetId}.jpg`;
  _jelajahBgCache[planetId] = img;
  return img;
}
const _jelajahAstroImg = new Image();
_jelajahAstroImg.onload = () => drawJelajahCanvas();
_jelajahAstroImg.src = './assets/stickers/astronaut.png';

['jungle','ocean','mars','war','crystal','candy','ice','rainbow'].forEach(_getJelajahBg);

let jelajahPlanetIdx = 0;
let jelajahLevel = 'dasar'; // 'dasar' | 'lanjut'
let jelajahCard = null; // { c, bg, items: [{ text, spoken, done }] }
let jelajahItemIdx = 0;
let jelajahScroll = 0;
let jelajahWalkAnim = 0;
let jelajahRec = null;
let jelajahListening = false;

function resizeJelajahCanvas() {
  const c = document.getElementById('jelajah-canvas');
  if (!c) return;
  ensureCanvasSize(c, c.getContext('2d'));
  drawJelajahCanvas();
}

function openJelajahPlanet(idx) {
  const pl = PLANETS[idx % PLANETS.length];
  if (pl && pl.id !== 'jungle' && window.AuthSync && window.AuthSync.isDemoMode && window.AuthSync.isDemoMode()) {
    window.AuthSync.openDemoLimitModal('Mode Demo hanya membuka Planet 1 (Hutan Belantara). Beli akses penuh Rp 49.000 untuk menjelajahi semua 8 planet & Stiker Rahasia!');
    return;
  }
  if (idx > (state.maxPlanetReached || 0) && !state.unlockAll) {
    sfx.softNo();
    showToast(`Mendaratlah di Planet ${idx + 1} dulu dengan roket!`);
    return;
  }
  jelajahPlanetIdx = idx % PLANETS.length;
  switchTab('jelajah');
  generateJelajahCard();
  renderJelajahUI();
  drawJelajahCanvas();
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateJelajahCard() {
  const entry = JELAJAH_CONSONANTS[Math.floor(Math.random() * JELAJAH_CONSONANTS.length)];
  const vowels = ['a', 'i', 'u', 'e', 'o'];
  let items = [];
  const used = new Set();
  const addItem = (text) => {
    if (used.has(text)) return false;
    used.add(text);
    items.push({ text, spoken: text.replace(/\s+/g, ''), done: false });
    return true;
  };
  if (jelajahLevel === 'dasar') {
    const vPick = shuffleArr(vowels).slice(0, 4);
    vPick.forEach(v => addItem(`${entry.c}${v} ${entry.c}${v}`));
    // Build all unique mixed pairs and shuffle them so no duplicates ever appear
    const allMixed = [];
    for (let i = 0; i < vowels.length; i++) {
      for (let j = 0; j < vowels.length; j++) {
        if (i !== j) allMixed.push(`${entry.c}${vowels[i]} ${entry.c}${vowels[j]}`);
      }
    }
    shuffleArr(allMixed).forEach(t => { if (items.length < 8) addItem(t); });
  } else {
    shuffleArr(vowels).forEach(v => addItem(`${entry.c}${v}`));
    shuffleArr(entry.words).forEach(w => { if (items.length < 8) addItem(w); });
  }
  jelajahCard = { c: entry.c, bg: jelajahLevel === 'dasar' ? '#FFFFFF' : entry.bg, items };
  jelajahItemIdx = 0;
}

function renderJelajahUI() {
  const pl = PLANETS[jelajahPlanetIdx % PLANETS.length];
  const steps = Math.min(JELAJAH_MAX_STEPS, Number((state.exploredSteps || {})[pl.id]) || 0);
  const found = (state.discoveries || {})[pl.id] || [];
  if (typeof renderWorldMapCompact === 'function') renderWorldMapCompact(jelajahPlanetIdx);
  const elTitle = document.getElementById('jelajah-title');
  const elSteps = document.getElementById('jelajah-steps-label');
  const elBar = document.getElementById('jelajah-steps-bar');
  if (elTitle) elTitle.innerHTML = `${uiIcon('jelajah', 18)}<span>Jelajah ${pl.short}</span>`;
  if (elSteps) elSteps.innerHTML = `<span class="inline-flex items-center gap-1">${uiIcon('footprint', 14)}<span>${steps} / ${JELAJAH_MAX_STEPS}</span></span>`;
  if (elBar) elBar.style.width = `${Math.round((steps / JELAJAH_MAX_STEPS) * 100)}%`;

  const bDasar = document.getElementById('jelajah-lvl-dasar');
  const bLanjut = document.getElementById('jelajah-lvl-lanjut');
  if (bDasar) {
    bDasar.style.background = jelajahLevel === 'dasar' ? 'rgba(93,144,181,0.24)' : 'var(--card)';
    bDasar.style.borderColor = jelajahLevel === 'dasar' ? '#5D90B5' : 'var(--border)';
  }
  if (bLanjut) {
    bLanjut.style.background = jelajahLevel === 'lanjut' ? 'rgba(155,137,179,0.24)' : 'var(--card)';
    bLanjut.style.borderColor = jelajahLevel === 'lanjut' ? '#9B89B3' : 'var(--border)';
  }

  // Render card items (NO auto-read speech!)
  const cardWrap = document.getElementById('jelajah-card-box');
  if (cardWrap && jelajahCard) {
    cardWrap.style.background = jelajahCard.bg;
    document.getElementById('jelajah-card-letter').textContent = jelajahCard.c.toUpperCase() + 'a';
    const grid = document.getElementById('jelajah-card-grid');
    grid.innerHTML = '';
    jelajahCard.items.forEach((it, i) => {
      const cell = document.createElement('div');
      const isCur = i === jelajahItemIdx && !it.done;
      cell.className = 'rounded-xl border-2 px-1.5 py-2 text-center font-extrabold text-base sm:text-xl tracking-wide transition select-none';
      cell.style.position = 'relative';
      cell.style.minHeight = '46px';
      cell.style.display = 'flex';
      cell.style.alignItems = 'center';
      cell.style.justifyContent = 'center';
      cell.style.whiteSpace = 'nowrap';
      cell.style.overflow = 'hidden';
      cell.style.borderColor = it.done ? '#5B8C68' : isCur ? '#D99B26' : 'rgba(51,59,72,0.18)';
      cell.style.background = it.done ? 'rgba(126,168,134,0.26)' : isCur ? 'rgba(242,201,76,0.42)' : 'rgba(255,255,255,0.75)';
      cell.style.color = it.done ? '#2E5438' : '#232B38';
      cell.innerHTML = it.done
        ? `<span style="white-space:nowrap">${it.text}</span><span aria-hidden="true" style="position:absolute;top:3px;right:5px;font-size:11px;font-weight:900;color:#2E5438;line-height:1">✓</span>`
        : `<span style="white-space:nowrap">${it.text}</span>`;
      grid.appendChild(cell);
    });
  }

  // Render discovery album (4 objek planet + 1 stiker rahasia emas di langkah 5/5)
  const album = document.getElementById('jelajah-album-grid');
  if (album) {
    album.innerHTML = '';
    const list = PLANET_DISCOVERIES[pl.id] || [];
    list.forEach((d, idx) => {
      const got = found.includes(d.id) || (d.stickerId && (state.unlockedStickers || []).includes(d.stickerId));
      const box = document.createElement('div');
      box.className = 'rounded-xl border-2 p-1.5 flex flex-col items-center justify-center text-center gap-1 transition min-w-0';
      if (d.isSecret) {
        box.style.borderColor = got ? '#C9A94E' : '#D9B96A';
        box.style.background = got ? 'rgba(242, 201, 76, 0.22)' : 'rgba(242, 201, 76, 0.08)';
      } else {
        box.style.borderColor = got ? '#5B8C68' : 'var(--border)';
        box.style.background = got ? 'rgba(126, 168, 134, 0.12)' : 'rgba(247, 243, 234, 0.55)';
      }
      box.style.opacity = got ? '1' : '0.72';
      box.innerHTML = got
        ? `${d.svg}<span class="text-[10px] font-bold leading-tight truncate w-full">${d.name}</span>`
        : `<div class="w-8 h-8 rounded-xl border border-dashed ${d.isSecret ? 'border-[#C9A94E] bg-[#FFF8E1]' : 'border-[var(--border)] bg-white/70'} flex items-center justify-center">${d.isSecret ? uiIcon('chest', 18) : uiIcon('question', 16)}</div><span class="text-[10px] font-bold leading-tight ${d.isSecret ? 'text-[#8C6214]' : 'text-[var(--muted-foreground)]'}">${d.isSecret ? '5/5' : `#${idx + 1}`}</span>`;
      album.appendChild(box);
    });
  }

  const micBtn = document.getElementById('jelajah-mic-btn');
  if (micBtn) {
    micBtn.innerHTML = jelajahListening
      ? `<span style="display:inline-flex;align-items:center;justify-content:center;gap:6px;">${uiIcon('speaker_mute', 18)}<span>Berhenti</span></span>`
      : `<span style="display:inline-flex;align-items:center;justify-content:center;gap:6px;">${uiIcon('mic', 18)}<span>Baca</span></span>`;
    micBtn.style.background = jelajahListening ? '#D97766' : '#5D90B5';
  }
}

function drawJelajahCanvas() {
  const c = document.getElementById('jelajah-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const dims = ensureCanvasSize(c, ctx);
  if (!dims) return;
  const { w, h } = dims;
  const pl = PLANETS[jelajahPlanetIdx % PLANETS.length];

  // 1. Scenic Nano Banana backdrop (cover-fit cleanly)
  const bg = _getJelajahBg(pl.id);
  if (bg && bg.complete && bg.naturalWidth > 0) {
    const imgAsp = bg.naturalWidth / bg.naturalHeight;
    const canAsp = w / h;
    let dw = w, dh = h, dx = 0, dy = 0;
    if (imgAsp > canAsp) {
      dh = h; dw = h * imgAsp; dx = (w - dw) / 2;
    } else {
      dw = w; dh = w / imgAsp; dy = (h - dh) / 2;
    }
    ctx.drawImage(bg, dx, dy, dw, dh);
  } else {
    const fallback = ctx.createLinearGradient(0, 0, 0, h);
    fallback.addColorStop(0, '#5D90B5'); fallback.addColorStop(1, '#365842');
    ctx.fillStyle = fallback; ctx.fillRect(0, 0, w, h);
  }

  // Soft bottom vignette so the 5-step trail pops clearly over any planet art
  const vig = ctx.createLinearGradient(0, h * 0.68, 0, h);
  vig.addColorStop(0, 'rgba(20, 28, 40, 0)');
  vig.addColorStop(1, 'rgba(20, 28, 40, 0.56)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  // 2. Five-step glowing adventure path across the lower third
  const steps = Math.min(JELAJAH_MAX_STEPS, Number((state.exploredSteps || {})[pl.id]) || 0);
  const startX = 38, endX = w - 38;
  const stepY = h * 0.85;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(startX, stepY);
  ctx.lineTo(endX, stepY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Filled golden progress line
  const curX = startX + ((endX - startX) * steps) / JELAJAH_MAX_STEPS;
  ctx.strokeStyle = '#F2C94C';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(startX, stepY);
  ctx.lineTo(curX, stepY);
  ctx.stroke();

  // Step dots (0..5) with special golden gift star at step 5!
  for (let i = 0; i <= JELAJAH_MAX_STEPS; i++) {
    const px = startX + ((endX - startX) * i) / JELAJAH_MAX_STEPS;
    const reached = i <= steps;
    const isFinal = i === JELAJAH_MAX_STEPS;
    ctx.fillStyle = isFinal ? (reached ? '#FFD15C' : '#FFF4CC') : (reached ? '#F2C94C' : 'rgba(255,255,255,0.85)');
    ctx.strokeStyle = '#2B3240';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(px, stepY, isFinal ? 10 : (i === steps ? 8 : 6.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B3240';
    ctx.font = 'bold 9px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isFinal ? '★' : (i === 0 ? 'S' : String(i)), px, stepY + 0.5);
  }
  ctx.restore();

  // 3. Real Nano Banana astronaut sprite walking along the path!
  const bob = Math.abs(Math.sin(jelajahWalkAnim)) * 9;
  const tilt = Math.sin(jelajahWalkAnim) * 0.08;
  const astroSize = Math.min(72, Math.max(54, h * 0.30));
  const ay = stepY - astroSize * 0.52 - bob;

  // Soft ground shadow under astronaut
  ctx.fillStyle = 'rgba(20, 28, 40, 0.30)';
  ctx.beginPath();
  ctx.ellipse(curX, stepY - 6, astroSize * 0.24, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (_jelajahAstroImg.complete && _jelajahAstroImg.naturalWidth > 0) {
    const asp = _jelajahAstroImg.naturalWidth / _jelajahAstroImg.naturalHeight;
    const dw = asp >= 1 ? astroSize : astroSize * asp;
    const dh = asp >= 1 ? astroSize / asp : astroSize;
    ctx.save();
    ctx.translate(curX, ay);
    ctx.rotate(tilt);
    ctx.drawImage(_jelajahAstroImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }
}

function advanceJelajahItem() {
  if (!jelajahCard) return;
  const cur = jelajahCard.items[jelajahItemIdx];
  if (!cur) return;
  cur.done = true;
  sfx.pop();
  jelajahItemIdx += 1;
  const fb = document.getElementById('jelajah-feedback');
  if (jelajahItemIdx >= jelajahCard.items.length) {
    completeJelajahStep();
  } else {
    const nextItem = jelajahCard.items[jelajahItemIdx];
    if (fb) fb.textContent = `Bagus! Lanjut baca: "${nextItem.text}"`;
    renderJelajahUI();
    if (jelajahListening && jelajahRec) {
      try { jelajahRec.stop(); } catch (_) {}
    }
  }
}

function completeJelajahStep() {
  stopJelajahMic();
  const pl = PLANETS[jelajahPlanetIdx % PLANETS.length];
  state.exploredSteps = state.exploredSteps || {};
  state.discoveries = state.discoveries || {};
  const prevSteps = Number(state.exploredSteps[pl.id]) || 0;
  const nextSteps = Math.min(JELAJAH_MAX_STEPS, prevSteps + 1);
  state.exploredSteps[pl.id] = nextSteps;

  // Walk animation
  let frames = 0;
  const walkInt = setInterval(() => {
    frames++; jelajahScroll += 10; jelajahWalkAnim += 0.72; drawJelajahCanvas();
    if (frames >= 12) { clearInterval(walkInt); jelajahWalkAnim = 0; drawJelajahCanvas(); }
  }, 40);

  // Every step 1..5 discovers 1 unique item; step 5 unlocks the EXCLUSIVE Galaksi Secret Sticker!
  const encIdx = JELAJAH_ENCOUNTER_STEPS[nextSteps];
  const list = PLANET_DISCOVERIES[pl.id] || [];
  let newDisc = null;
  if (typeof encIdx === 'number' && list[encIdx]) {
    const disc = list[encIdx];
    const arr = state.discoveries[pl.id] || [];
    if (!arr.includes(disc.id)) {
      arr.push(disc.id);
      state.discoveries[pl.id] = arr;
      newDisc = disc;
    }
    if (disc.isSecret && disc.stickerId) {
      state.unlockedStickers = state.unlockedStickers || [];
      if (!state.unlockedStickers.includes(disc.stickerId)) {
        state.unlockedStickers.push(disc.stickerId);
        newDisc = disc;
      }
    }
  }

  const finishedAll = nextSteps >= JELAJAH_MAX_STEPS && prevSteps < JELAJAH_MAX_STEPS;
  awardMissionReward(`Jelajah ${pl.short}`, finishedAll ? 2 : 1, finishedAll ? 8 : 2, finishedAll);
  sfx.success();

  const fb = document.getElementById('jelajah-feedback');
  if (newDisc && newDisc.isSecret) {
    if (fb) fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${uiIcon('chest', 16)}<span>STIKER RAHASIA! ${newDisc.name} masuk ke Stiker Galaksi!</span></span>`;
    showJelajahDiscoveryModal(newDisc, pl);
    if (typeof renderStickers === 'function') renderStickers();
  } else if (newDisc) {
    if (fb) fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${uiIcon('sparkle', 16)}<span>Menemukan: ${newDisc.name}! (${nextSteps}/${JELAJAH_MAX_STEPS})</span></span>`;
    showJelajahDiscoveryModal(newDisc, pl);
  } else if (finishedAll) {
    if (fb) fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${uiIcon('trophy', 16)}<span>Jelajah ${pl.short} selesai 5/5! +8 Koin &amp; +1 Peti!</span></span>`;
  } else {
    if (fb) fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${uiIcon('footprint', 16)}<span>Langkah ${nextSteps}/${JELAJAH_MAX_STEPS} berhasil! +2 Koin!</span></span>`;
  }

  generateJelajahCard();
  renderJelajahUI();
  renderPetaMisi();
}

function showJelajahDiscoveryModal(disc, pl) {
  const modal = document.getElementById('chest-modal');
  if (!modal) return;
  syncOpaqueModalTheme();
  document.getElementById('chest-reward-icon').innerHTML = `<div class="w-20 h-20 flex items-center justify-center">${disc.svg}</div>`;
  document.getElementById('chest-reward-title').textContent = disc.isSecret
    ? `Stiker Rahasia ${pl.short}!`
    : `Penemuan Baru di ${pl.short}!`;
  document.getElementById('chest-reward-desc').textContent = disc.isSecret
    ? `${disc.name} sekarang terbuka di Tab Galaksi → Rahasia!`
    : `${disc.name} berhasil dicatat ke Album Penemuan!`;
  modal.classList.remove('hidden');
}

const ID_LETTER_PHONETIC = {
  a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'ef', g: 'ge', h: 'ha',
  i: 'i', j: 'je', k: 'ka', l: 'el', m: 'em', n: 'en', o: 'o', p: 'pe',
  q: 'ki', r: 'er', s: 'es', t: 'te', u: 'u', v: 've', w: 'we', x: 'eks',
  y: 'ye', z: 'zet'
};

function expandIndonesianLetters(raw) {
  // Replace standalone letters or consonant-only tokens (e.g. "PP.", "p p", "bb")
  const tokens = String(raw || '').toLowerCase().replace(/[^a-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  const out = [];
  for (const tok of tokens) {
    if (tok.length === 1 && ID_LETTER_PHONETIC[tok]) {
      out.push(ID_LETTER_PHONETIC[tok]);
    } else if (/^[bcdfghjklmnpqrstvwxyz]+$/.test(tok)) {
      // Consonant-only string like "pp", "bb", "dd" -> "pepe", "bebe", "dede"
      for (const ch of tok) out.push(ID_LETTER_PHONETIC[ch] || ch);
    } else {
      out.push(tok);
    }
  }
  return out.join('');
}

function phoneticTokensId(str) {
  const cleaned = String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .trim();
  if (!cleaned) return [];
  return cleaned.split(/\s+/).filter(Boolean).map(tok => {
    let t = tok;
    // Common STT artifacts for Indonesian syllables (e.g. "jej" -> "je", "bih" -> "bi", "bee" -> "bi")
    t = t.replace(/([bcdfghjklmnpqrstvwxyz])\1+$/g, '$1');
    t = t.replace(/^(bee|be)$/g, 'bi');
    t = t.replace(/^(bay|ba)$/g, 'be');
    t = t.replace(/([aiueo])[hk]$/g, '$1');
    // Collapse double vowels/consonants gently for short spoken fragments
    t = t.replace(/([aiueo])\1+/g, '$1');
    return t;
  });
}

function sylKeyId(syl) {
  const t = phoneticTokensId(syl).join('');
  // Map near-homophone initial consonant clusters for kids' speech
  const m = t.match(/^([bcdfghjklmnpqrstvwxyz]+)?([aiueo])([bcdfghjklmnpqrstvwxyz]*)$/);
  if (!m) return t;
  let cons = (m[1] || '').replace(/z/g, 'j').replace(/v/g, 'f').replace(/q/g, 'k');
  const vow = m[2];
  let tail = (m[3] || '').replace(/[hk]$/g, '');
  return cons + vow + tail;
}

function matchSpokenToTarget(transcript, target) {
  const rawTranscript = String(transcript || '').toLowerCase().trim();
  const rawTarget = String(target || '').toLowerCase().trim();
  if (!rawTranscript || !rawTarget) return false;

  const normAlpha = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const saidCompact = normAlpha(rawTranscript);
  const wantCompact = normAlpha(rawTarget);
  if (!saidCompact || !wantCompact) return false;

  // 1. Direct or substring match
  if (saidCompact.includes(wantCompact) || wantCompact.includes(saidCompact)) return true;

  // 2. Expanded Indonesian letter names (e.g. "je" / "j")
  const saidExp = normAlpha(expandIndonesianLetters(rawTranscript));
  const wantExp = normAlpha(expandIndonesianLetters(rawTarget));
  if (saidExp.includes(wantExp) || wantExp.includes(saidExp)) return true;

  // 3. Token & phonetic syllable match (handles "jej" -> "je", "je je" -> "jeje", partial/echoed syllables)
  const saidToks = phoneticTokensId(rawTranscript);
  const wantToks = phoneticTokensId(rawTarget);
  const saidJoined = saidToks.join('');
  const wantJoined = wantToks.join('');
  if (saidJoined.includes(wantJoined) || wantJoined.includes(saidJoined)) return true;

  const saidKeys = saidToks.map(sylKeyId).join('');
  const wantKeys = wantToks.map(sylKeyId).join('');
  if (saidKeys && wantKeys && (saidKeys.includes(wantKeys) || wantKeys.includes(saidKeys))) return true;

  // 4. Repeated syllable check (e.g. target "je je" / "jeje" heard as "jej" or "je" or "j")
  if (wantCompact.length >= 2) {
    const baseSyl = wantToks[0] || wantCompact.slice(0, 2);
    const baseKey = sylKeyId(baseSyl);
    if (saidToks.some(tok => {
      const tk = sylKeyId(tok);
      return tok.startsWith(baseSyl[0]) && (tk.startsWith(baseKey.slice(0, 2)) || baseKey.startsWith(tk));
    })) {
      return true;
    }
  }

  return false;
}

let _jelajahRestartTimer = null;

function stopJelajahMic() {
  jelajahListening = false;
  if (_jelajahRestartTimer) {
    clearTimeout(_jelajahRestartTimer);
    _jelajahRestartTimer = null;
  }
  if (jelajahRec) {
    try { jelajahRec.abort(); } catch (_) {}
    jelajahRec = null;
  }
  renderJelajahUI();
}

function startJelajahMic() {
  if (jelajahListening) { stopJelajahMic(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const fb = document.getElementById('jelajah-feedback');
  if (!SR) {
    if (fb) fb.textContent = 'Mikrofon tidak didukung di browser ini — gunakan tombol "Terbaca" ya!';
    sfx.softNo();
    return;
  }
  if (typeof stopActiveAudio === 'function') {
    try { stopActiveAudio(); } catch (_) {}
  }
  if (_jelajahRestartTimer) {
    clearTimeout(_jelajahRestartTimer);
    _jelajahRestartTimer = null;
  }
  if (jelajahRec) {
    try { jelajahRec.abort(); } catch (_) {}
    jelajahRec = null;
  }
  jelajahListening = true;
  if (fb) fb.innerHTML = `<span class="inline-flex items-center gap-1 justify-center">${uiIcon('mic', 14)}<span>Mendengarkan... baca kotak kuning ya!</span></span>`;
  renderJelajahUI();
  let restartCount = 0;
  try {
    const bindAndStart = () => {
      if (!jelajahListening || activeTab !== 'jelajah') return;
      const rec = new SR();
      rec.lang = 'id-ID';
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      jelajahRec = rec;
      rec.onresult = ev => {
        restartCount = 0;
        const target = jelajahCard && jelajahCard.items[jelajahItemIdx];
        if (!target) return;
        const lastRes = ev.results[ev.results.length - 1];
        const alts = Array.from(lastRes).map(r => r.transcript);
        const matched = alts.some(t => matchSpokenToTarget(t, target.spoken) || matchSpokenToTarget(t, target.text));
        if (matched) {
          advanceJelajahItem();
        } else {
          if (fb) fb.textContent = `Terdengar "${alts[0]}". Terus baca: "${target.text}"`;
        }
      };
      rec.onerror = e => {
        const err = e && e.error;
        if (err === 'no-speech' || err === 'aborted') return;
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          if (fb) fb.textContent = 'Izin mikrofon diblokir — izinkan mic atau ketuk "Terbaca".';
        } else {
          if (fb) fb.textContent = 'Suara kurang jelas / offline — bisa ketuk "Terbaca"!';
        }
        stopJelajahMic();
      };
      rec.onend = () => {
        jelajahRec = null;
        restartCount += 1;
        if (jelajahListening && activeTab === 'jelajah' && jelajahCard && jelajahItemIdx < jelajahCard.items.length && restartCount <= 8) {
          _jelajahRestartTimer = setTimeout(bindAndStart, 350);
        } else {
          jelajahListening = false;
          renderJelajahUI();
        }
      };
      rec.start();
    };
    bindAndStart();
  } catch (err) {
    if (fb) fb.textContent = 'Mikrofon gagal dimulai — cek izin mic atau ketuk "Terbaca".';
    stopJelajahMic();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('jelajah-back-btn');
  const micBtn = document.getElementById('jelajah-mic-btn');
  const okBtn = document.getElementById('jelajah-manual-ok');
  const retryBtn = document.getElementById('jelajah-new-card');
  const bDasar = document.getElementById('jelajah-lvl-dasar');
  const bLanjut = document.getElementById('jelajah-lvl-lanjut');
  if (backBtn) backBtn.addEventListener('click', () => { stopJelajahMic(); switchTab('peta'); });
  if (micBtn) micBtn.addEventListener('click', startJelajahMic);
  if (okBtn) okBtn.addEventListener('click', advanceJelajahItem);
  if (retryBtn) retryBtn.addEventListener('click', () => { sfx.pop(); generateJelajahCard(); renderJelajahUI(); });
  if (bDasar) bDasar.addEventListener('click', () => { sfx.pop(); jelajahLevel = 'dasar'; generateJelajahCard(); renderJelajahUI(); });
  if (bLanjut) bLanjut.addEventListener('click', () => { sfx.pop(); jelajahLevel = 'lanjut'; generateJelajahCard(); renderJelajahUI(); });
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && jelajahListening) {
    stopJelajahMic();
  }
});
