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

function drawPlanetScene(dt) {
  const dims = ensureCanvasSize(planetCanvas, pCtx);
  if (!dims) return;
  const { w, h } = dims;
  planetAnimTime += dt;
  const t = planetAnimTime, planet = PLANETS[state.planetIdx % PLANETS.length];

  if (planet.id === 'jungle') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#78A8C2'); sky.addColorStop(0.65, '#C8DEC4'); sky.addColorStop(1, '#587E5E');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(255,252,245,0.65)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (12 + i * 5) + i * 130) % (w + 90)) - 45, cy = h * (0.14 + i * 0.08);
      pCtx.beginPath(); pCtx.arc(cx, cy, 16, 0, Math.PI * 2); pCtx.arc(cx + 15, cy - 4, 19, 0, Math.PI * 2); pCtx.arc(cx + 31, cy, 14, 0, Math.PI * 2); pCtx.fill();
    }
    pCtx.fillStyle = '#6D9477';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.68); pCtx.quadraticCurveTo(w * 0.28, h * 0.48, w * 0.55, h * 0.65); pCtx.quadraticCurveTo(w * 0.82, h * 0.50, w, h * 0.66); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    [{ x: 0.12, h: 0.34, col: '#446B4D' }, { x: 0.24, h: 0.26, col: '#55805E' }, { x: 0.80, h: 0.28, col: '#55805E' }, { x: 0.90, h: 0.35, col: '#3F6347' }].forEach((tr, i) => {
      const sway = Math.sin(t * 1.8 + i) * 5, tx = w * tr.x, by = h * 0.84, ty = by - h * tr.h;
      pCtx.strokeStyle = '#6E5544'; pCtx.lineWidth = 7;
      pCtx.beginPath(); pCtx.moveTo(tx, by); pCtx.quadraticCurveTo(tx + sway * 0.4, (by + ty) / 2, tx + sway, ty); pCtx.stroke();
      pCtx.fillStyle = tr.col;
      pCtx.beginPath(); pCtx.arc(tx + sway, ty, 24, 0, Math.PI * 2); pCtx.arc(tx + sway - 16, ty + 10, 17, 0, Math.PI * 2); pCtx.arc(tx + sway + 16, ty + 10, 17, 0, Math.PI * 2); pCtx.fill();
    });
    pCtx.fillStyle = '#4B7253';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.83); pCtx.quadraticCurveTo(w * 0.5, h * 0.77, w, h * 0.83); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    for (let i = 0; i < 6; i++) {
      const fx = w * (0.1 + ((i * 19) % 80) / 100) + Math.sin(t * 2 + i) * 14, fy = h * (0.45 + (i % 3) * 0.14) + Math.cos(t * 2.5 + i) * 10;
      pCtx.fillStyle = `rgba(246, 224, 130, ${0.45 + 0.5 * Math.sin(t * 4 + i)})`;
      pCtx.beginPath(); pCtx.arc(fx, fy, 3.2, 0, Math.PI * 2); pCtx.fill();
    }
  } else if (planet.id === 'ocean') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#557B9C'); sky.addColorStop(0.55, '#99BCCF'); sky.addColorStop(0.56, '#437391'); sky.addColorStop(1, '#284E68');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    const mx = w * 0.22 + Math.sin(t * 0.9) * 14, my = h * 0.65 + Math.sin(t * 2.4) * 5;
    pCtx.fillStyle = '#5E998E'; pCtx.strokeStyle = '#263C42'; pCtx.lineWidth = 2.2;
    pCtx.beginPath(); pCtx.arc(mx - 22, my + 4, 11, Math.PI, 0); pCtx.fill(); pCtx.stroke();
    pCtx.beginPath(); pCtx.arc(mx - 4, my + 2, 13, Math.PI, 0); pCtx.fill(); pCtx.stroke();
    pCtx.beginPath(); pCtx.moveTo(mx + 8, my + 6); pCtx.quadraticCurveTo(mx + 14, my - 24, mx + 24, my - 20);
    pCtx.arc(mx + 24, my - 18, 9, -Math.PI / 2, Math.PI * 0.7); pCtx.quadraticCurveTo(mx + 18, my - 8, mx + 16, my + 6); pCtx.fill(); pCtx.stroke();
    for (let k = 0; k < 2; k++) {
      const kx = w * (0.78 + k * 0.10), ky = h * 0.70, wag = Math.sin(t * 3 + k * 1.4) * 10;
      pCtx.strokeStyle = '#9B89B3'; pCtx.lineWidth = 8; pCtx.lineCap = 'round';
      pCtx.beginPath(); pCtx.moveTo(kx, ky + 14); pCtx.quadraticCurveTo(kx + wag, ky - 8, kx - wag * 0.6, ky - 26); pCtx.stroke();
    }
    for (let row = 0; row < 3; row++) {
      const wy = h * (0.60 + row * 0.11);
      pCtx.fillStyle = row === 0 ? 'rgba(75,127,158,0.65)' : row === 1 ? 'rgba(54,102,133,0.72)' : 'rgba(38,76,104,0.85)';
      pCtx.beginPath(); pCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) pCtx.lineTo(x, wy + Math.sin(x * 0.04 + t * (2.2 + row * 0.6) + row) * 5);
      pCtx.lineTo(w, h); pCtx.closePath(); pCtx.fill();
    }
    pCtx.fillStyle = '#D4CFC3'; pCtx.strokeStyle = '#2F3746'; pCtx.lineWidth = 2.4;
    pCtx.beginPath(); pCtx.roundRect(w * 0.34, h * 0.82 + Math.sin(t * 2.5) * 2, w * 0.32, 14, 6); pCtx.fill(); pCtx.stroke();
  } else if (planet.id === 'mars') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6B484B'); sky.addColorStop(0.55, '#D49A7A'); sky.addColorStop(1, '#B36451');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#EFE3D0'; pCtx.beginPath(); pCtx.arc(w * 0.24 + Math.sin(t * 0.5) * 8, h * 0.18, 12, 0, Math.PI * 2); pCtx.fill();
    pCtx.fillStyle = '#A85745';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.68); pCtx.lineTo(w * 0.14, h * 0.52); pCtx.lineTo(w * 0.32, h * 0.52); pCtx.lineTo(w * 0.42, h * 0.68);
    pCtx.lineTo(w * 0.66, h * 0.68); pCtx.lineTo(w * 0.74, h * 0.48); pCtx.lineTo(w * 0.90, h * 0.48); pCtx.lineTo(w, h * 0.65); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    pCtx.fillStyle = '#C6745D';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.78); pCtx.quadraticCurveTo(w * 0.5, h * 0.73, w, h * 0.79); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    pCtx.strokeStyle = 'rgba(245, 214, 185, 0.38)'; pCtx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const dx = ((t * (55 + i * 12) + i * 70) % (w + 80)) - 40; pCtx.beginPath(); pCtx.moveTo(dx, h * (0.38 + i * 0.09)); pCtx.lineTo(dx + 32, h * (0.38 + i * 0.09) - 3); pCtx.stroke(); }
  } else if (planet.id === 'war') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#171C2B'); sky.addColorStop(0.7, '#2A2F47'); sky.addColorStop(1, '#3E3342');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(255,250,230,0.7)';
    for (let i = 0; i < 22; i++) { pCtx.beginPath(); pCtx.arc(((i * 43 + 11) % 96) / 100 * w, ((i * 29 + 7) % 68) / 100 * h, 1.4, 0, Math.PI * 2); pCtx.fill(); }
    const l1 = ((t * 220) % (w + 80)) - 40, l2 = w - (((t * 200 + 110) % (w + 80)) - 40);
    pCtx.strokeStyle = '#E07A68'; pCtx.lineWidth = 3; pCtx.beginPath(); pCtx.moveTo(l1, h * 0.25); pCtx.lineTo(l1 + 26, h * 0.29); pCtx.stroke();
    pCtx.strokeStyle = '#7CC4E0'; pCtx.beginPath(); pCtx.moveTo(l2, h * 0.36); pCtx.lineTo(l2 - 26, h * 0.32); pCtx.stroke();
    pCtx.fillStyle = '#4A4454'; pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.lineTo(w * 0.22, h * 0.75); pCtx.lineTo(w * 0.78, h * 0.76); pCtx.lineTo(w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
  } else if (planet.id === 'crystal') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#222B45'); sky.addColorStop(0.6, '#3C5473'); sky.addColorStop(1, '#585175');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    for (let a = 0; a < 2; a++) {
      pCtx.strokeStyle = a === 0 ? 'rgba(126, 200, 168, 0.35)' : 'rgba(176, 150, 218, 0.32)'; pCtx.lineWidth = 22; pCtx.lineCap = 'round';
      pCtx.beginPath(); for (let x = 0; x <= w; x += 14) { const y = h * (0.20 + a * 0.12) + Math.sin(x * 0.025 + t * 1.4 + a) * 14; if (x === 0) pCtx.moveTo(x, y); else pCtx.lineTo(x, y); } pCtx.stroke();
    }
    pCtx.fillStyle = '#4B446B'; pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
  } else if (planet.id === 'candy') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#F4C2D0'); sky.addColorStop(0.6, '#FCE4EC'); sky.addColorStop(1, '#E89EB4');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(255,250,245,0.78)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (10 + i * 4) + i * 110) % (w + 90)) - 45, cy = h * (0.18 + i * 0.10);
      pCtx.beginPath(); pCtx.arc(cx, cy, 18, 0, Math.PI * 2); pCtx.arc(cx + 16, cy - 5, 22, 0, Math.PI * 2); pCtx.arc(cx + 34, cy, 15, 0, Math.PI * 2); pCtx.fill();
    }
    pCtx.fillStyle = '#D995A5';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.28, h * 0.68, w * 0.55, h * 0.78); pCtx.quadraticCurveTo(w * 0.80, h * 0.66, w, h * 0.79); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
  } else if (planet.id === 'ice') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4E7A9B'); sky.addColorStop(0.6, '#A8D2EB'); sky.addColorStop(1, '#DCEEF8');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#99CBE8';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.78); pCtx.lineTo(w * 0.22, h * 0.56); pCtx.lineTo(w * 0.42, h * 0.78); pCtx.lineTo(w * 0.68, h * 0.52); pCtx.lineTo(w * 0.88, h * 0.78); pCtx.lineTo(w, h * 0.74); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    pCtx.fillStyle = '#F7FBFE';
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 39 + t * 18) % (w + 20)) - 10, sy = ((i * 51 + t * (28 + (i % 3) * 8)) % (h * 0.85));
      pCtx.beginPath(); pCtx.arc(sx, sy, 2.2 + (i % 2), 0, Math.PI * 2); pCtx.fill();
    }
  } else {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8BA9D0'); sky.addColorStop(0.6, '#EFEAE1'); sky.addColorStop(1, '#E6D6E8');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    const cols = ['#D97766', '#E6C567', '#7EA886', '#6FA3C7', '#9B89B3'];
    cols.forEach((c, ci) => {
      pCtx.strokeStyle = c; pCtx.lineWidth = 7; pCtx.lineCap = 'round';
      pCtx.beginPath(); pCtx.arc(w * 0.5, h * 0.82, h * (0.48 - ci * 0.045), Math.PI, 0); pCtx.stroke();
    });
    pCtx.fillStyle = 'rgba(255,254,250,0.9)';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.5, h * 0.80); pCtx.quadraticCurveTo(w * 0.75, h * 0.72, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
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
    // Jarimatika: hasil akhir & nilai berjalan selalu di antara 0..9 (cukup 1-2 tangan),
    // dengan rantai panjang 3..5 langkah supaya anak terbiasa buka-tutup jari!
    const layers = 3 + Math.floor(Math.random() * 3); // 3, 4, atau 5 angka
    if (mathMode === 'add') {
      const ops = [];
      const nums = [1 + Math.floor(Math.random() * 5)]; // mulai 1..5
      let cur = nums[0];
      for (let i = 1; i < layers; i++) {
        const canAdd = cur < 9;
        const canSub = cur > 1;
        const doAdd = (canAdd && canSub) ? (Math.random() < 0.6) : canAdd;
        if (doAdd) {
          const n = 1 + Math.floor(Math.random() * Math.min(4, 9 - cur));
          ops.push('+'); nums.push(n); cur += n;
        } else {
          const n = 1 + Math.floor(Math.random() * Math.min(4, cur));
          ops.push('−'); nums.push(n); cur -= n;
        }
      }
      const exprText = nums.map((n, i) => i === 0 ? `${n}` : `${ops[i - 1]}  ${n}`).join('  ');
      const spokenParts = nums.map((n, i) => i === 0 ? `${n}` : `${ops[i - 1] === '+' ? 'tambah' : 'kurang'}, ${n}`).join(', ');
      key = `j:${exprText}`;
      prob = {
        type: 'add',
        answer: cur,
        nums,
        ops,
        story: `🖐️ Jarimatika:  ${exprText}  =  ?`,
        spoken: `Berapa kode peluncuran... ${spokenParts}?`
      };
    } else {
      const start = 5 + Math.floor(Math.random() * 5); // 5..9
      const nums = [start];
      const ops = [];
      let cur = start;
      for (let i = 1; i < layers; i++) {
        const maxSub = Math.min(3, cur);
        if (maxSub <= 0) break;
        const n = 1 + Math.floor(Math.random() * maxSub);
        ops.push('−'); nums.push(n); cur -= n;
      }
      if (nums.length < 3 || cur < 0) continue;
      const exprText = nums.map((n, i) => i === 0 ? `${n}` : `${ops[i - 1]}  ${n}`).join('  ');
      const spokenParts = nums.map((n, i) => i === 0 ? `${n}` : `kurang, ${n}`).join(', ');
      key = `s:${exprText}`;
      prob = {
        type: 'sub',
        answer: cur,
        nums,
        ops,
        story: `🖐️ Jarimatika:  ${exprText}  =  ?`,
        spoken: `Berapa kode peluncuran... ${spokenParts}?`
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
    fb.textContent = 'Kurang tepat, ganti soal baru ya! 🔢';
    let mathAdvanced = false;
    const goNextMath = () => {
      if (mathAdvanced) return;
      mathAdvanced = true;
      if (mathStarted && activeTab === 'hitung') newMathProblem(true);
    };
    const fallbackTimer = setTimeout(goNextMath, 1800);
    speak('Kurang tepat, coba dihitung ulang', {
      onEnd: () => {
        clearTimeout(fallbackTimer);
        setTimeout(goNextMath, 300);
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
