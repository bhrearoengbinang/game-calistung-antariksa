const JARIMATIKA_BANK = [
  "5 + 1 + 1",
  "5 + 2 + 1",
  "5 + 2 - 1",
  "5 + 3 + 1",
  "5 + 1 + 2",
  "4 + 5 - 2 - 2 + 3 - 2 + 3",
  "3 + 1 + 5 - 4 + 3 - 5 + 1",
  "2 + 5 + 2 - 4 + 3 - 2 + 1",
  "1 + 5 + 2 + 1 - 5 - 2 - 1",
  "4 - 2 - 2 + 5 + 2 + 2 - 2",
  "3 + 1 - 2 - 1 - 1 + 5 + 1",
  "5 - 5 + 5 - 5 + 2 + 2 + 5",
  "4 - 4 + 3 + 1 + 5 - 3 - 1",
  "3 + 1 + 5 - 4 + 4 - 4 + 4",
  "2 + 2 - 3 + 5 - 1 + 3 + 1",
  "6 + 1 + 1",
  "6 + 2 + 1",
  "6 + 2 - 1",
  "6 + 3 - 1",
  "6 + 3 - 2",
  "6 + 3 - 3",
  "6 + 3 - 4",
  "6 + 3 - 5",
  "6 - 6 + 1",
  "6 - 6 + 2",
  "6 + 1 - 1",
  "6 + 2 - 2",
  "6 + 3 - 3",
  "6 + 3 - 5",
  "6 + 3 - 4",
  "6 + 3 - 4 + 2 + 2 - 2",
  "6 + 2 - 1 + 2 - 3 - 1",
  "6 + 3 - 4 - 5 + 6 + 2",
  "6 + 1 + 2 - 5 - 2 + 5",
  "6 - 6 + 6 - 5 + 3 + 5",
  "2 + 2 + 5 - 5 - 4 + 6",
  "3 + 5 - 2 - 6 + 6 + 2",
  "1 + 5 + 3 - 4 - 5 + 6",
  "6 - 1 - 5 + 6 + 2 + 1",
  "1 + 5 + 3 - 5 - 4 + 6",
  "6 + 2 + 1 - 6 + 5 + 1 - 5",
  "6 + 3 - 6 + 6 - 2 - 2 + 1",
  "6 + 1 - 6 + 5 - 6 + 3 + 1",
  "6 - 6 + 6 + 3 - 2 - 2 + 1",
  "3 + 6 - 4 + 3 - 6 + 1 + 1",
  "1 + 6 - 5 + 2 + 5 - 6 + 5",
  "4 - 2 + 6 - 6 + 5 - 6 + 5",
  "2 + 6 + 1 - 6 + 5 - 6 + 5",
  "5 + 4 - 6 + 5 - 6 + 5 - 6",
  "5 + 3 - 6 + 5 - 6 + 5 - 6",
  "7 + 1 + 1",
  "7 + 2 - 1",
  "7 + 2 - 2",
  "7 + 2 - 3",
  "7 + 2 - 5",
  "7 + 1 - 1",
  "7 + 1 - 2",
  "7 + 1 - 3",
  "7 + 1 - 5",
  "7 + 1 - 8"
];
let jarimatikaQueue = [];
function pickNextJarimatika() {
  if (!jarimatikaQueue.length) {
    jarimatikaQueue = JARIMATIKA_BANK.slice();
    for (let i = jarimatikaQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [jarimatikaQueue[i], jarimatikaQueue[j]] = [jarimatikaQueue[j], jarimatikaQueue[i]];
    }
  }
  return jarimatikaQueue.shift();
}

'use strict';
// =========================================================================
// 12. TAB 4 — HITUNG ROKET (8 ANIMATED PLANETS + CUSTOM ROCKET!)
// =========================================================================
const planetCanvas = document.getElementById('planet-launch-canvas');
const pCtx = planetCanvas.getContext('2d');
let planetAnimTime = 0, launchPhase = 'idle', launchProgress = 0;

function resizePlanetCanvas() { ensureCanvasSize(planetCanvas, pCtx); }
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => resizePlanetCanvas()).observe(planetCanvas);

const _sceneImgCache = {};
function _sceneImg(name) {
  if (_sceneImgCache[name]) return _sceneImgCache[name];
  const img = new Image();
  img.src = `./assets/stickers/${name}.png`;
  _sceneImgCache[name] = img;
  return img;
}
function _drawSceneSprite(ctx, name, cx, cy, sz, alpha = 1, bob = 0) {
  const img = _sceneImg(name);
  if (!img.complete || !img.naturalWidth) return;
  const aspect = img.naturalWidth / img.naturalHeight;
  const dw = aspect >= 1 ? sz : sz * aspect;
  const dh = aspect >= 1 ? sz / aspect : sz;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2 + bob, dw, dh);
  ctx.restore();
}
[
  'seamonster','jelly','submarine','octopus','mars','rover','ufo','fighter',
  'crystal','aurora','candyplanet','rainbow','snowflake','penguin','unicorn',
  'mushroom','flyplant','tiger_space','planet','moon','sparkle','shootingstar',
  'rainbowplanet','goldplanet','nebula','star_smile'
].forEach(_sceneImg);

function drawPlanetScene(dt) {
  const dims = ensureCanvasSize(planetCanvas, pCtx);
  if (!dims) return;
  const { w, h } = dims;
  planetAnimTime += dt;
  const t = planetAnimTime, planet = PLANETS[state.planetIdx % PLANETS.length];
  const sp = Math.min(w, h);

  if (planet.id === 'jungle') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6F9FBD'); sky.addColorStop(0.62, '#C8E0C2'); sky.addColorStop(1, '#4C7452');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#5F8B69';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.72); pCtx.quadraticCurveTo(w * 0.28, h * 0.56, w * 0.55, h * 0.70); pCtx.quadraticCurveTo(w * 0.82, h * 0.56, w, h * 0.70); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    pCtx.fillStyle = '#446B4C';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'moon', w * 0.16, h * 0.18, sp * 0.18, 0.85, Math.sin(t * 0.8) * 3);
    _drawSceneSprite(pCtx, 'flyplant', w * 0.82, h * 0.34, sp * 0.20, 0.96, Math.sin(t * 2.4) * 7);
    _drawSceneSprite(pCtx, 'mushroom', w * 0.16, h * 0.74, sp * 0.24, 0.96, 0);
    _drawSceneSprite(pCtx, 'tiger_space', w * 0.84, h * 0.75, sp * 0.23, 0.95, Math.sin(t * 1.8) * 2);
    for (let i = 0; i < 6; i++) {
      const fx = w * (0.12 + ((i * 19) % 76) / 100) + Math.sin(t * 2 + i) * 14, fy = h * (0.42 + (i % 3) * 0.14) + Math.cos(t * 2.5 + i) * 9;
      pCtx.fillStyle = `rgba(246, 224, 130, ${0.45 + 0.5 * Math.sin(t * 4 + i)})`;
      pCtx.beginPath(); pCtx.arc(fx, fy, 3, 0, Math.PI * 2); pCtx.fill();
    }
  } else if (planet.id === 'ocean') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4E7599'); sky.addColorStop(0.54, '#92B8CE'); sky.addColorStop(0.56, '#3B6A88'); sky.addColorStop(1, '#20425A');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    _drawSceneSprite(pCtx, 'planet', w * 0.82, h * 0.20, sp * 0.22, 0.78, Math.sin(t * 0.9) * 3);
    _drawSceneSprite(pCtx, 'seamonster', w * 0.20, h * 0.58, sp * 0.28, 0.96, Math.sin(t * 2.0) * 5);
    _drawSceneSprite(pCtx, 'octopus', w * 0.83, h * 0.57, sp * 0.25, 0.94, Math.sin(t * 1.7 + 1) * 6);
    _drawSceneSprite(pCtx, 'jelly', w * 0.18, h * 0.30, sp * 0.16, 0.88, Math.sin(t * 2.2) * 8);
    for (let row = 0; row < 3; row++) {
      const wy = h * (0.64 + row * 0.10);
      pCtx.fillStyle = row === 0 ? 'rgba(65,117,150,0.52)' : row === 1 ? 'rgba(46,94,126,0.68)' : 'rgba(32,66,90,0.82)';
      pCtx.beginPath(); pCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) pCtx.lineTo(x, wy + Math.sin(x * 0.04 + t * (2.2 + row * 0.6) + row) * 4.5);
      pCtx.lineTo(w, h); pCtx.closePath(); pCtx.fill();
    }
    _drawSceneSprite(pCtx, 'submarine', w * 0.79, h * 0.82, sp * 0.22, 0.96, Math.sin(t * 2.6) * 3);
    pCtx.fillStyle = '#D4CFC3'; pCtx.strokeStyle = '#2F3746'; pCtx.lineWidth = 2.2;
    pCtx.beginPath(); pCtx.roundRect(w * 0.34, h * 0.82 + Math.sin(t * 2.5) * 2, w * 0.32, 13, 6); pCtx.fill(); pCtx.stroke();
  } else if (planet.id === 'mars') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#623F44'); sky.addColorStop(0.55, '#D49A7A'); sky.addColorStop(1, '#AC5E4B');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#A05040';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.72); pCtx.quadraticCurveTo(w * 0.25, h * 0.56, w * 0.50, h * 0.70); pCtx.quadraticCurveTo(w * 0.78, h * 0.54, w, h * 0.68); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    pCtx.fillStyle = '#C4725A';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.5, h * 0.74, w, h * 0.80); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'mars', w * 0.17, h * 0.20, sp * 0.20, 0.85, Math.sin(t * 0.7) * 3);
    _drawSceneSprite(pCtx, 'shootingstar', w * 0.80, h * 0.20, sp * 0.22, 0.9, Math.sin(t * 1.4) * 5);
    _drawSceneSprite(pCtx, 'rover', w * 0.20, h * 0.74, sp * 0.24, 0.98, 0);
    _drawSceneSprite(pCtx, 'flag', w * 0.82, h * 0.72, sp * 0.22, 0.96, 0);
  } else if (planet.id === 'war') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#161B2B'); sky.addColorStop(0.7, '#282E46'); sky.addColorStop(1, '#3D3244');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(255,250,230,0.72)';
    for (let i = 0; i < 22; i++) { pCtx.beginPath(); pCtx.arc(((i * 43 + 11) % 96) / 100 * w, ((i * 29 + 7) % 68) / 100 * h, 1.3, 0, Math.PI * 2); pCtx.fill(); }
    pCtx.fillStyle = '#4A4454'; pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'ufo', w * 0.20, h * 0.26, sp * 0.24, 0.96, Math.sin(t * 2.1) * 7);
    _drawSceneSprite(pCtx, 'fighter', w * 0.82, h * 0.28, sp * 0.24, 0.96, Math.cos(t * 1.9) * 6);
    _drawSceneSprite(pCtx, 'station', w * 0.18, h * 0.68, sp * 0.24, 0.92, Math.sin(t * 1.3) * 4);
    _drawSceneSprite(pCtx, 'laser', w * 0.82, h * 0.68, sp * 0.20, 0.92, Math.sin(t * 3.2) * 3);
  } else if (planet.id === 'crystal') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1E2740'); sky.addColorStop(0.6, '#395270'); sky.addColorStop(1, '#544B73');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    _drawSceneSprite(pCtx, 'aurora', w * 0.50, h * 0.22, sp * 0.62, 0.72, Math.sin(t * 1.2) * 4);
    pCtx.fillStyle = '#453F66'; pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'crystal', w * 0.18, h * 0.70, sp * 0.28, 0.98, 0);
    _drawSceneSprite(pCtx, 'crystal', w * 0.82, h * 0.70, sp * 0.26, 0.98, 0);
    _drawSceneSprite(pCtx, 'sparkle', w * 0.18, h * 0.24, sp * 0.14, 0.9, Math.sin(t * 2.8) * 5);
    _drawSceneSprite(pCtx, 'sparkle', w * 0.82, h * 0.28, sp * 0.12, 0.9, Math.cos(t * 2.4) * 5);
  } else if (planet.id === 'candy') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#F4C2D0'); sky.addColorStop(0.6, '#FCE4EC'); sky.addColorStop(1, '#E89EB4');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#D995A5';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.28, h * 0.69, w * 0.55, h * 0.78); pCtx.quadraticCurveTo(w * 0.80, h * 0.67, w, h * 0.79); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'candyplanet', w * 0.18, h * 0.22, sp * 0.24, 0.94, Math.sin(t * 1.4) * 4);
    _drawSceneSprite(pCtx, 'rainbowplanet', w * 0.82, h * 0.24, sp * 0.25, 0.95, Math.cos(t * 1.2) * 4);
    _drawSceneSprite(pCtx, 'unicorn', w * 0.20, h * 0.72, sp * 0.26, 0.96, Math.sin(t * 1.9) * 3);
    _drawSceneSprite(pCtx, 'star_smile', w * 0.82, h * 0.72, sp * 0.22, 0.96, Math.sin(t * 2.3) * 4);
  } else if (planet.id === 'ice') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4A7596'); sky.addColorStop(0.6, '#A8D2EB'); sky.addColorStop(1, '#DCEEF8');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#99CBE8';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.25, h * 0.64, w * 0.50, h * 0.78); pCtx.quadraticCurveTo(w * 0.78, h * 0.62, w, h * 0.76); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'snowflake', w * 0.17, h * 0.24, sp * 0.20, 0.90, Math.sin(t * 1.5) * 6);
    _drawSceneSprite(pCtx, 'snowflake', w * 0.83, h * 0.26, sp * 0.18, 0.88, Math.cos(t * 1.3) * 6);
    _drawSceneSprite(pCtx, 'penguin', w * 0.20, h * 0.72, sp * 0.26, 0.98, Math.sin(t * 2.1) * 2);
    _drawSceneSprite(pCtx, 'crystal', w * 0.82, h * 0.72, sp * 0.24, 0.94, 0);
    pCtx.fillStyle = '#F7FBFE';
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 39 + t * 18) % (w + 20)) - 10, sy = ((i * 51 + t * (28 + (i % 3) * 8)) % (h * 0.85));
      pCtx.beginPath(); pCtx.arc(sx, sy, 2.2 + (i % 2), 0, Math.PI * 2); pCtx.fill();
    }
  } else {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8BA9D0'); sky.addColorStop(0.6, '#EFEAE1'); sky.addColorStop(1, '#E6D6E8');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    _drawSceneSprite(pCtx, 'rainbow', w * 0.50, h * 0.34, sp * 0.62, 0.92, Math.sin(t * 1.1) * 3);
    pCtx.fillStyle = 'rgba(255,254,250,0.92)';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.5, h * 0.80); pCtx.quadraticCurveTo(w * 0.75, h * 0.72, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'unicorn', w * 0.19, h * 0.72, sp * 0.25, 0.96, Math.sin(t * 1.8) * 3);
    _drawSceneSprite(pCtx, 'nebula', w * 0.82, h * 0.22, sp * 0.24, 0.92, Math.cos(t * 1.2) * 4);
    _drawSceneSprite(pCtx, 'goldplanet', w * 0.82, h * 0.72, sp * 0.23, 0.96, Math.sin(t * 1.6) * 3);
  }

  const fuel = Math.min(5, state.mathFuel);
  let rx = w * 0.5, ry = h * 0.74 - fuel * 5, flame = fuel * 0.16;
  if (launchPhase === 'launching') {
    launchProgress += dt * 0.72;
    ry = h * 0.70 - launchProgress * launchProgress * (h * 1.05);
    rx = w * 0.5 + Math.sin(t * 45) * (launchProgress < 0.25 ? 4 : 1);
    flame = 1.4;
    pCtx.fillStyle = `rgba(246, 242, 232, ${Math.max(0, 0.85 - launchProgress)})`;
    for (let s = 0; s < 7; s++) { pCtx.beginPath(); pCtx.arc(w * 0.5 + (s - 3) * (14 + launchProgress * 28), h * 0.84, 12 + launchProgress * 18, 0, Math.PI * 2); pCtx.fill(); }
    if (launchProgress >= 1) {
      state.planetIdx = (state.planetIdx + 1) % PLANETS.length;
      state.maxPlanetReached = Math.max(state.maxPlanetReached || 0, state.planetIdx);
      state.mathFuel = 0;
      state.chestsReady += 1; // Bonus Treasure Chest every new planet!
      checkAchievements(); saveState(); updatePlanetUI(); renderMagicSkillBar(); renderGalBgBar();
      spawnFloatingGain('btn-chest-hdr', '+1 🎁', '#B58414', 120);
      launchPhase = 'landing'; launchProgress = 0;
      mathStarted = false;
      syncMathStartUI();
      speak(PLANETS[state.planetIdx].arriveSpeech, { excited: true });
    }
  } else if (launchPhase === 'landing') {
    launchProgress += dt * 0.9;
    const eo = 1 - Math.pow(1 - Math.min(1, launchProgress), 3);
    ry = -30 + eo * (h * 0.74 + 30); flame = 0.5 * (1 - eo);
    if (launchProgress >= 1) { launchPhase = 'idle'; launchProgress = 0; }
  } else {
    ry += Math.sin(t * (2.5 + fuel)) * (1.2 + fuel * 0.6);
  }
  drawCustomRocket(pCtx, rx, ry, Math.min(1.05, w / 260, h / 210), flame, t);
}

// Unified 60fps loop (runs only for active animated tab!)
let lastAnimFrame = performance.now();
function mainAnimLoop(now) {
  const dt = Math.min(0.05, (now - lastAnimFrame) / 1000);
  lastAnimFrame = now;
  if (activeTab === 'hitung') drawPlanetScene(dt);
  if (activeTab === 'meteor') drawMeteorScene(dt);
  requestAnimationFrame(mainAnimLoop);
}
requestAnimationFrame(mainAnimLoop);

function updatePlanetUI() {
  const ci = state.planetIdx % PLANETS.length, p = PLANETS[ci];
  document.getElementById('planet-badge-icon').textContent = p.icon;
  document.getElementById('planet-name-title').textContent = p.title;
  document.getElementById('planet-desc').textContent = p.desc;
  const fuel = Math.min(5, state.mathFuel);
  document.getElementById('math-fuel-label').textContent = `${fuel} / 5`;
  const dots = document.getElementById('math-fuel-dots'); dots.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const d = document.createElement('div'); d.className = 'h-3 rounded-full border border-[var(--border)] transition';
    d.style.background = i < fuel ? '#E6C567' : 'var(--background)'; dots.appendChild(d);
  }
  const pills = document.getElementById('planet-pills'); pills.innerHTML = '';
  PLANETS.forEach((pl, idx) => {
    const el = document.createElement('div');
    el.className = 'py-1.5 px-1 rounded-xl border border-[var(--border)] text-[10px] font-bold flex flex-col items-center leading-tight select-none';
    if (idx === ci) { el.style.background = 'rgba(111,163,199,0.26)'; el.style.borderColor = '#6FA3C7'; el.innerHTML = `<span class="text-sm">${pl.icon}</span><span>${pl.short}</span>`; }
    else if (idx <= (state.maxPlanetReached || 0)) { el.style.background = 'rgba(126,168,134,0.16)'; el.style.borderColor = '#7EA886'; el.innerHTML = `<span class="text-sm">${pl.icon}</span><span>${pl.short} ✓</span>`; }
    else { el.style.opacity = '0.48'; el.innerHTML = `<span class="text-sm">🔒</span><span>Planet ${idx + 1}</span>`; }
    pills.appendChild(el);
  });
}

const MATH_OBJECTS = [
  { emoji: '⭐', name: 'bintang' }, { emoji: '🪐', name: 'planet' },
  { emoji: '🚀', name: 'roket mini' }, { emoji: '🌙', name: 'bulan' },
  { emoji: '☄️', name: 'komet' }, { emoji: '🛸', name: 'UFO' },
  { emoji: '👽', name: 'alien' }, { emoji: '🛰️', name: 'satelit' },
  { emoji: '🔭', name: 'teleskop' }, { emoji: '💎', name: 'kristal' }
];
let mathMode = 'add', mathProblem = null, mathTappedCount = 0, mathSolved = false, lastMathKey = '';
let mathStarted = false;
function syncMathStartUI() {
  const ov = document.getElementById('math-start-overlay');
  const body = document.getElementById('math-play-body');
  if (ov) ov.classList.toggle('hidden', mathStarted);
  if (body) body.classList.toggle('hidden', !mathStarted);
}

function setMathMode(m) {
  mathMode = (m === 'sub' || m === 'jarimatika') ? m : 'add';
  document.querySelectorAll('.mathmode-btn').forEach(b => {
    const a = b.dataset.mathmode === mathMode;
    b.style.background = a ? 'rgba(155,137,179,0.24)' : ''; b.style.borderColor = a ? '#9B89B3' : '';
  });
  syncMathStartUI();
  if (mathStarted) newMathProblem(true);
}
function newMathProblem(shouldSpeak = true) {
  mathSolved = false; mathTappedCount = 0;
  const tapEl = document.getElementById('math-tapped-readout');
  if (tapEl) tapEl.textContent = '0';
  document.getElementById('math-feedback').textContent = '';

  let prob = null, key = '';
  if (mathMode === 'jarimatika') {
    const expr = pickNextJarimatika();
    const toks = expr.split(' ');
    const nums = [];
    const ops = [];
    let cur = parseInt(toks[0], 10);
    nums.push(cur);
    for (let i = 1; i < toks.length; i += 2) {
      const opChar = toks[i] === '-' ? '−' : '+';
      const n = parseInt(toks[i + 1], 10);
      ops.push(opChar);
      nums.push(n);
      cur = opChar === '+' ? cur + n : cur - n;
    }
    const exprText = nums.map((n, i) => i === 0 ? `${n}` : `${ops[i - 1]}  ${n}`).join('  ');
    const spokenParts = nums.map((n, i) => i === 0 ? `${n}` : `${ops[i - 1] === '+' ? 'tambah' : 'kurang'}, ${n}`).join(', ');
    prob = {
      type: 'jarimatika',
      answer: cur,
      nums,
      ops,
      story: `🖐️ Jarimatika:  ${exprText}  =  ?`,
      spoken: `Berapa kode peluncuran... ${spokenParts}?`
    };
    lastMathKey = `jbank:${expr}`;
  } else for (let tries = 0; tries < 50; tries++) {
    if (mathMode === 'add') {
      // Penjumlahan biasa (a + b = ?) tanpa campuran / label Jarimatika
      const a = 1 + Math.floor(Math.random() * 9);
      const b = 1 + Math.floor(Math.random() * Math.min(9, 15 - a));
      const ans = a + b;
      key = `add:${a}+${b}`;
      prob = {
        type: 'add',
        answer: ans,
        nums: [a, b],
        ops: ['+'],
        story: `➕ Penjumlahan:  ${a}  +  ${b}  =  ?`,
        spoken: `Berapa ${a} tambah ${b}?`
      };
    } else {
      // Pengurangan biasa (a − b = ?) tanpa campuran / label Jarimatika
      const a = 2 + Math.floor(Math.random() * 11); // 2..12
      const b = 1 + Math.floor(Math.random() * (a - 1)); // 1..a-1
      const ans = a - b;
      key = `sub:${a}-${b}`;
      prob = {
        type: 'sub',
        answer: ans,
        nums: [a, b],
        ops: ['−'],
        story: `➖ Pengurangan:  ${a}  −  ${b}  =  ?`,
        spoken: `Berapa ${a} kurang ${b}?`
      };
    }
    if (key !== lastMathKey) break;
  }
  if (mathMode !== 'jarimatika') lastMathKey = key;
  mathProblem = prob;
  document.getElementById('math-story').textContent = mathProblem.story;
  renderMathVisuals(); renderMathChoices();
  if (shouldSpeak && activeTab === 'hitung') speak(mathProblem.spoken, { rate: 0.86 });
}
function createCountableItem(emoji, faded = false) {
  const btn = document.createElement('button'); btn.type = 'button';
  btn.className = 'game-btn relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] text-2xl sm:text-3xl flex items-center justify-center';
  btn.textContent = emoji;
  if (faded) { btn.style.opacity = '0.32'; btn.style.borderStyle = 'dashed'; btn.disabled = true; return btn; }
  btn.dataset.counted = '0';
  btn.addEventListener('click', () => {
    if (btn.dataset.counted === '1') return;
    btn.dataset.counted = '1'; mathTappedCount += 1;
    btn.style.borderColor = '#5B8C68'; btn.style.background = 'rgba(126,168,134,0.24)';
    const badge = document.createElement('span'); badge.textContent = String(mathTappedCount);
    badge.className = 'absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center text-white anim-pop';
    badge.style.background = '#5B8C68'; btn.appendChild(badge);
    document.getElementById('math-tapped-readout').textContent = String(mathTappedCount);
    sfx.pop(); playCount(mathTappedCount);
  });
  return btn;
}
function renderMathVisuals() {
  const st = document.getElementById('math-visual-stage'); st.innerHTML = '';
  const panel = document.createElement('div');
  panel.className = 'w-full max-w-md rounded-2xl border-2 border-[var(--border)] p-4 flex flex-wrap items-center justify-center gap-2.5 text-3xl sm:text-4xl font-extrabold tabular-nums';
  panel.style.background = 'linear-gradient(180deg, #222B3E 0%, #344566 100%)';
  panel.style.color = '#FAF8F3';

  mathProblem.nums.forEach((num, idx) => {
    if (idx > 0) {
      const opEl = document.createElement('span');
      opEl.textContent = (mathProblem.ops && mathProblem.ops[idx - 1]) ? mathProblem.ops[idx - 1] : mathProblem.op;
      opEl.style.color = '#E6C567';
      panel.appendChild(opEl);
    }
    const chip = document.createElement('span');
    chip.className = 'px-3.5 py-2 rounded-xl border-2';
    chip.style.background = 'rgba(255,255,255,0.12)';
    chip.style.borderColor = 'rgba(230,197,103,0.55)';
    chip.textContent = String(num);
    panel.appendChild(chip);
  });

  const eq = document.createElement('span');
  eq.textContent = '=';
  eq.style.color = '#7CC4E0';
  const q = document.createElement('span');
  q.className = 'px-3.5 py-2 rounded-xl border-2 border-dashed';
  q.style.borderColor = '#7CC4E0';
  q.style.color = '#7CC4E0';
  q.textContent = '?';
  panel.append(eq, q);
  st.appendChild(panel);
}
function renderMathChoices() {
  const ans = mathProblem.answer;
  const wrap = document.getElementById('math-choices'); wrap.innerHTML = '';
  pickMathChoices(ans, 0, 9, 4).forEach(num => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'game-btn py-3.5 rounded-2xl border-2 border-[var(--border)] bg-[var(--background)] text-2xl sm:text-3xl font-bold tabular-nums hover:opacity-90';
    b.textContent = String(num); b.addEventListener('click', () => handleMathAnswer(num, b)); wrap.appendChild(b);
  });
}
function handleMathAnswer(num, btn) {
  if (mathSolved) return;
  if (typeof stopNumAudio === 'function') stopNumAudio();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  const fb = document.getElementById('math-feedback');
  if (num === mathProblem.answer) {
    mathSolved = true; btn.style.borderColor = '#5B8C68'; btn.style.background = 'rgba(126,168,134,0.28)';
    state.stats.mathCount += 1; state.mathFuel += 1;
    const readyLaunch = state.mathFuel >= 5;
    if (readyLaunch) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      sfx.launch(); launchPhase = 'launching'; launchProgress = 0;
      fb.textContent = '🚀 Roket meluncur! 🎁';
      awardMissionReward('Roket meluncur ke planet baru!', 2, 3);
    } else {
      sfx.success(); fb.textContent = `🎉 Benar! ⛽ +1`;
      speak('Benar sekali!', { excited: true });
      checkAchievements(); saveState();
    }
    updatePlanetUI();
    if (!readyLaunch) setTimeout(() => { if (mathStarted) newMathProblem(true); }, 1650);
  } else {
    mathSolved = true;
    sfx.softNo(); btn.classList.add('anim-wobble'); setTimeout(() => btn.classList.remove('anim-wobble'), 380);
    fb.textContent = 'Kurang tepat.';
    let mathAdvanced = false;
    const goNextMath = () => {
      if (mathAdvanced) return;
      mathAdvanced = true;
      if (mathStarted && activeTab === 'hitung') newMathProblem(true);
    };
    const fallbackTimer = setTimeout(goNextMath, 3800);
    speak('Kurang tepat', {
      onEnd: () => {
        clearTimeout(fallbackTimer);
        setTimeout(goNextMath, 700);
      }
    });
  }
}
document.querySelectorAll('.mathmode-btn').forEach(b => b.addEventListener('click', () => { sfx.pop(); setMathMode(b.dataset.mathmode); }));
document.getElementById('math-speak-btn').addEventListener('click', () => { if (mathProblem) speak(mathProblem.spoken, { rate: 0.86 }); });
document.getElementById('math-new-btn').addEventListener('click', () => { sfx.pop(); newMathProblem(true); });

const mathStartBtn = document.getElementById('math-start-btn');
if (mathStartBtn) {
  mathStartBtn.addEventListener('click', () => {
    sfx.pop();
    mathStarted = true;
    syncMathStartUI();
    newMathProblem(true);
  });
}
