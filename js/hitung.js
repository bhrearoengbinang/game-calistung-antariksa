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
function _drawSceneSprite(ctx, name, cx, cy, sz, alpha = 1, bob = 0, rot = 0, flipX = false) {
  const img = _sceneImg(name);
  if (!img.complete || !img.naturalWidth) return;
  const aspect = img.naturalWidth / img.naturalHeight;
  const dw = aspect >= 1 ? sz : sz * aspect;
  const dh = aspect >= 1 ? sz / aspect : sz;
  ctx.save();
  ctx.translate(cx, cy + bob);
  if (rot) ctx.rotate(rot);
  if (flipX) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}
[
  'seamonster','jelly','submarine','octopus','mars','rover','ufo','fighter',
  'crystal','aurora','candyplanet','rainbow','snowflake','penguin','unicorn',
  'mushroom','flyplant','tiger_space','planet','moon','sparkle','shootingstar',
  'rainbowplanet','goldplanet','nebula','star_smile','station','flag','laser'
].forEach(_sceneImg);

function _drawLaserBeam(ctx, x, y, len, angle, color, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = glow;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.lineTo(len * 0.5, 0);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, 0);
  ctx.lineTo(len * 0.45, 0);
  ctx.stroke();
  ctx.restore();
}

function _drawAnimatedPegasus(ctx, cx, cy, scale, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Shimmering rainbow trail streaming from hooves
  const trailCols = ['#FF8FB1', '#FFBF73', '#FFE97D', '#8CE6B0', '#8ECFFF', '#C6A4FF'];
  for (let b = 0; b < trailCols.length; b++) {
    ctx.strokeStyle = trailCols[b];
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const tx = -22 - i * 8.5;
      const ty = 18 + (b - 2.5) * 3.1 + Math.sin(t * 7.2 - i * 0.55 + b * 0.35) * (3 + i * 0.45);
      if (i === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Flowing pastel tail
  ctx.strokeStyle = '#FF9FD0';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.quadraticCurveTo(-40, 2 + Math.sin(t * 6) * 5, -52, 10 + Math.sin(t * 5.2) * 7);
  ctx.stroke();
  ctx.strokeStyle = '#B8E4FF';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-22, 1);
  ctx.quadraticCurveTo(-38, 6 + Math.sin(t * 6 + 0.6) * 4, -49, 14 + Math.sin(t * 5.2 + 0.6) * 6);
  ctx.stroke();

  // Galloping legs
  const legSwing = Math.sin(t * 7.8);
  const legs = [
    [-16, 8, -22 - legSwing * 10, 25], // back far
    [-10, 9, -12 + legSwing * 9, 26],  // back near
    [10, 9, 16 + legSwing * 10, 25],   // front far
    [16, 8, 22 - legSwing * 9, 26]     // front near
  ];
  legs.forEach(([x1, y1, x2, y2], idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? '#E8E3F2' : '#FFFFFF';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // Golden/pink hoof
    ctx.fillStyle = idx < 2 ? '#FFCC66' : '#FF9EC4';
    ctx.beginPath();
    ctx.arc(x2, y2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Back wing
  const wingFlap = Math.sin(t * 8.5) * 0.42;
  ctx.save();
  ctx.translate(-2, -8);
  ctx.rotate(-0.48 + wingFlap);
  ctx.fillStyle = '#F2F6FF';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-18, -28, -42, -16);
  ctx.quadraticCurveTo(-24, -4, -6, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rounded body
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 13, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.quadraticCurveTo(22, -18, 28, -24);
  ctx.lineTo(35, -18);
  ctx.quadraticCurveTo(28, -4, 21, 5);
  ctx.closePath();
  ctx.fill();

  // Pastel mane
  ctx.strokeStyle = '#FF99CC';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(25, -24);
  ctx.quadraticCurveTo(14, -18, 12, -8);
  ctx.stroke();
  ctx.strokeStyle = '#9FE2FF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -22);
  ctx.quadraticCurveTo(16, -15, 14, -7);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(32, -21, 10.5, 7.2, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Cute ear
  ctx.beginPath();
  ctx.moveTo(25, -26);
  ctx.lineTo(23, -34);
  ctx.lineTo(29, -28);
  ctx.closePath();
  ctx.fill();
  // Golden unicorn horn
  ctx.fillStyle = '#FFD15C';
  ctx.beginPath();
  ctx.moveTo(33, -27);
  ctx.lineTo(44, -40);
  ctx.lineTo(37, -24);
  ctx.closePath();
  ctx.fill();
  // Eye + blush
  ctx.fillStyle = '#2F3746';
  ctx.beginPath();
  ctx.arc(33.5, -22, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,140,175,0.6)';
  ctx.beginPath();
  ctx.ellipse(36, -18.5, 2.4, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Front wing with shimmering tip
  ctx.save();
  ctx.translate(4, -5);
  ctx.rotate(-0.35 - wingFlap * 1.15);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DCE8FF';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-16, -34, -44, -20);
  ctx.quadraticCurveTo(-28, -4, -4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawPlanetScene(dt) {
  const dims = ensureCanvasSize(planetCanvas, pCtx);
  if (!dims) return;
  const { w, h } = dims;
  planetAnimTime += dt;
  const t = planetAnimTime, planet = PLANETS[state.planetIdx % PLANETS.length];
  const sp = Math.min(w, h);

  if (planet.id === 'jungle') {
    // Deep lush spooky jungle twilight
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#18332E'); sky.addColorStop(0.45, '#2E5E4B'); sky.addColorStop(0.80, '#4B7A58'); sky.addColorStop(1, '#162B22');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);

    // Eerie pale moon glow behind canopy
    pCtx.save();
    const moonG = pCtx.createRadialGradient(w * 0.72, h * 0.22, 6, w * 0.72, h * 0.22, sp * 0.30);
    moonG.addColorStop(0, 'rgba(235, 250, 210, 0.55)');
    moonG.addColorStop(1, 'rgba(235, 250, 210, 0)');
    pCtx.fillStyle = moonG; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(242, 252, 224, 0.85)';
    pCtx.beginPath(); pCtx.arc(w * 0.72, h * 0.22, sp * 0.08, 0, Math.PI * 2); pCtx.fill();
    pCtx.restore();

    // Distant shadowy canopy layer
    pCtx.fillStyle = '#1E4032';
    for (let i = 0; i < 9; i++) {
      const tx = (i / 8) * w;
      const tr = sp * (0.14 + (i % 3) * 0.04);
      pCtx.beginPath(); pCtx.arc(tx, h * 0.58 + (i % 2) * 14, tr, 0, Math.PI * 2); pCtx.fill();
    }

    // Tall swaying jungle tree trunks framing left & right
    const trees = [
      { x: w * 0.07, tw: 18, top: h * 0.14, r: 42 },
      { x: w * 0.19, tw: 14, top: h * 0.24, r: 34 },
      { x: w * 0.83, tw: 15, top: h * 0.20, r: 36 },
      { x: w * 0.94, tw: 20, top: h * 0.12, r: 46 }
    ];
    trees.forEach((tr, idx) => {
      const sway = Math.sin(t * 1.1 + idx * 1.3) * 5;
      pCtx.fillStyle = '#2B221D';
      pCtx.beginPath();
      pCtx.moveTo(tr.x - tr.tw * 0.65, h);
      pCtx.quadraticCurveTo(tr.x + sway * 0.4, h * 0.55, tr.x - tr.tw * 0.35 + sway, tr.top);
      pCtx.lineTo(tr.x + tr.tw * 0.35 + sway, tr.top);
      pCtx.quadraticCurveTo(tr.x + tr.tw * 0.5 + sway * 0.4, h * 0.55, tr.x + tr.tw * 0.65, h);
      pCtx.closePath(); pCtx.fill();
      // Dense leafy crown
      pCtx.fillStyle = idx % 2 === 0 ? '#1F4B36' : '#2D6347';
      pCtx.beginPath();
      pCtx.arc(tr.x + sway, tr.top, tr.r * (sp / 240), 0, Math.PI * 2);
      pCtx.arc(tr.x - tr.r * 0.55 + sway, tr.top + 12, tr.r * 0.72 * (sp / 240), 0, Math.PI * 2);
      pCtx.arc(tr.x + tr.r * 0.55 + sway, tr.top + 10, tr.r * 0.68 * (sp / 240), 0, Math.PI * 2);
      pCtx.fill();
    });

    // Hanging swinging vines
    pCtx.strokeStyle = '#3E7A4D';
    pCtx.lineWidth = 3.2;
    pCtx.lineCap = 'round';
    [0.12, 0.25, 0.77, 0.88].forEach((vxFrac, i) => {
      const vx = w * vxFrac;
      const vLen = h * (0.34 + (i % 2) * 0.14);
      const swing = Math.sin(t * (1.25 + i * 0.18) + i) * 14;
      pCtx.beginPath();
      pCtx.moveTo(vx, 0);
      pCtx.quadraticCurveTo(vx + swing * 0.55, vLen * 0.55, vx + swing, vLen);
      pCtx.stroke();
      // Vine leaf
      pCtx.fillStyle = '#5CA15F';
      pCtx.beginPath();
      pCtx.ellipse(vx + swing, vLen, 6, 3.2, swing * 0.04, 0, Math.PI * 2);
      pCtx.fill();
    });

    // Flying carnivorous plant swooping through canopy
    const fx = ((t * 52) % (w + 90)) - 45;
    const fy = h * 0.29 + Math.sin(t * 4.2) * 15;
    _drawSceneSprite(pCtx, 'flyplant', fx, fy, sp * 0.14, 0.94, 0, Math.sin(t * 6) * 0.14);

    // Jungle rolling floor + dark bushes
    pCtx.fillStyle = '#254C36';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.76); pCtx.quadraticCurveTo(w * 0.28, h * 0.66, w * 0.55, h * 0.76); pCtx.quadraticCurveTo(w * 0.82, h * 0.66, w, h * 0.76); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();

    // Cute glowing blinking eyes peeking from dark jungle bushes
    const eyeSpots = [[w * 0.14, h * 0.73, 0], [w * 0.84, h * 0.72, 2.4]];
    eyeSpots.forEach(([ex, ey, phase]) => {
      const blink = Math.sin(t * 0.9 + phase);
      const open = blink > -0.82 ? 1 : 0.12;
      pCtx.fillStyle = '#11291D';
      pCtx.beginPath(); pCtx.arc(ex, ey + 2, 22, 0, Math.PI * 2); pCtx.fill();
      pCtx.fillStyle = '#FFE46B';
      pCtx.beginPath(); pCtx.ellipse(ex - 6, ey, 3.4, 3.4 * open, 0, 0, Math.PI * 2); pCtx.fill();
      pCtx.beginPath(); pCtx.ellipse(ex + 6, ey, 3.4, 3.4 * open, 0, 0, Math.PI * 2); pCtx.fill();
      if (open > 0.5) {
        pCtx.fillStyle = '#162B22';
        pCtx.beginPath(); pCtx.arc(ex - 5.5, ey, 1.4, 0, Math.PI * 2); pCtx.fill();
        pCtx.beginPath(); pCtx.arc(ex + 6.5, ey, 1.4, 0, Math.PI * 2); pCtx.fill();
      }
    });

    // Foreground dark ground
    pCtx.fillStyle = '#1A3626';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.84); pCtx.quadraticCurveTo(w * 0.5, h * 0.78, w, h * 0.84); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();

    // Slithering animated green anaconda snake crawling along foreground!
    const snakeX = ((t * 34) % (w + 140)) - 90;
    const snakeY = h * 0.85;
    pCtx.save();
    pCtx.lineCap = 'round';
    pCtx.lineJoin = 'round';
    pCtx.strokeStyle = '#4B9A45';
    pCtx.lineWidth = 10;
    pCtx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const sx = snakeX - s * 5.2;
      const sy = snakeY + Math.sin(t * 5.5 - s * 0.52) * 5.5;
      if (s === 0) pCtx.moveTo(sx, sy); else pCtx.lineTo(sx, sy);
    }
    pCtx.stroke();
    // Anaconda diamond spots
    pCtx.fillStyle = '#234D24';
    for (let s = 2; s < 16; s += 3) {
      const sx = snakeX - s * 5.2;
      const sy = snakeY + Math.sin(t * 5.5 - s * 0.52) * 5.5;
      pCtx.beginPath(); pCtx.arc(sx, sy, 2.8, 0, Math.PI * 2); pCtx.fill();
    }
    // Snake head + flicking forked tongue
    const hy = snakeY + Math.sin(t * 5.5) * 5.5;
    pCtx.fillStyle = '#56AD4E';
    pCtx.beginPath(); pCtx.ellipse(snakeX + 4, hy, 7.5, 5.2, 0, 0, Math.PI * 2); pCtx.fill();
    pCtx.fillStyle = '#FFE46B';
    pCtx.beginPath(); pCtx.arc(snakeX + 7, hy - 2.2, 1.8, 0, Math.PI * 2); pCtx.fill();
    if (Math.sin(t * 6) > 0.25) {
      pCtx.strokeStyle = '#FF5C6C'; pCtx.lineWidth = 1.6;
      pCtx.beginPath();
      pCtx.moveTo(snakeX + 11, hy);
      pCtx.lineTo(snakeX + 17, hy);
      pCtx.moveTo(snakeX + 17, hy);
      pCtx.lineTo(snakeX + 20, hy - 3);
      pCtx.moveTo(snakeX + 17, hy);
      pCtx.lineTo(snakeX + 20, hy + 3);
      pCtx.stroke();
    }
    pCtx.restore();

    // Drifting low forest mist
    pCtx.fillStyle = 'rgba(205, 238, 215, 0.14)';
    for (let i = 0; i < 3; i++) {
      const mx = ((t * (10 + i * 4) + i * 160) % (w + 140)) - 70;
      pCtx.beginPath(); pCtx.ellipse(mx, h * (0.76 + i * 0.05), 55, 11, 0, 0, Math.PI * 2); pCtx.fill();
    }

    // Glowing drifting fireflies
    for (let i = 0; i < 11; i++) {
      const lx = w * (0.08 + ((i * 23) % 84) / 100) + Math.sin(t * 1.7 + i * 1.4) * 20;
      const ly = h * (0.28 + (i % 5) * 0.11) + Math.cos(t * 2.1 + i) * 12;
      const a = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 4.5 + i));
      pCtx.fillStyle = `rgba(255, 236, 130, ${a})`;
      pCtx.beginPath(); pCtx.arc(lx, ly, 2.5 + (i % 2), 0, Math.PI * 2); pCtx.fill();
    }
  } else if (planet.id === 'ocean') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4E7599'); sky.addColorStop(0.54, '#92B8CE'); sky.addColorStop(0.56, '#3B6A88'); sky.addColorStop(1, '#1A3A50');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Distant rising moon/planet
    _drawSceneSprite(pCtx, 'planet', w * 0.80, h * 0.20, sp * 0.19, 0.72, Math.sin(t * 0.7) * 3, Math.sin(t * 0.3) * 0.05);
    // Sea monster cruising slowly across the water horizon
    const smx = ((t * 24) % (w + 110)) - 55;
    _drawSceneSprite(pCtx, 'seamonster', smx, h * 0.59, sp * 0.22, 0.94, Math.sin(t * 2.8) * 5, Math.sin(t * 2.2) * 0.06);
    // Top rolling ocean wave
    pCtx.fillStyle = 'rgba(65,117,150,0.60)';
    pCtx.beginPath(); pCtx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) pCtx.lineTo(x, h * 0.63 + Math.sin(x * 0.045 + t * 2.4) * 5.5);
    pCtx.lineTo(w, h); pCtx.closePath(); pCtx.fill();

    // Jellyfish swimming STRICTLY UNDERWATER below the wave line!
    const jx = w * 0.18 + Math.sin(t * 0.9) * 18;
    const jy = h * 0.77 + Math.sin(t * 2.1) * 7;
    _drawSceneSprite(pCtx, 'jelly', jx, jy, sp * 0.13, 0.74, 0, Math.sin(t * 1.8) * 0.10);

    // Mid & deep rolling ocean waves layered over the jellyfish
    for (let row = 1; row < 3; row++) {
      const wy = h * (0.63 + row * 0.10);
      pCtx.fillStyle = row === 1 ? 'rgba(42,88,118,0.62)' : 'rgba(26,58,80,0.82)';
      pCtx.beginPath(); pCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) pCtx.lineTo(x, wy + Math.sin(x * 0.045 + t * (2.4 + row * 0.7) + row) * 5.5);
      pCtx.lineTo(w, h); pCtx.closePath(); pCtx.fill();
    }
    // Submarine gliding underwater with rising bubbles!
    const subX = w + 55 - ((t * 38) % (w + 110));
    const subY = h * 0.83 + Math.sin(t * 2.4) * 4;
    _drawSceneSprite(pCtx, 'submarine', subX, subY, sp * 0.19, 0.96, 0, 0, true);
    pCtx.strokeStyle = 'rgba(205, 238, 255, 0.55)'; pCtx.lineWidth = 1.6;
    for (let b = 0; b < 5; b++) {
      const bx = subX + 26 + b * 7 + Math.sin(t * 4 + b) * 4;
      const by = subY - ((t * 30 + b * 14) % 40);
      if (by > h * 0.64) {
        pCtx.beginPath(); pCtx.arc(bx, by, 2.2 + (b % 2) * 1.4, 0, Math.PI * 2); pCtx.stroke();
      }
    }
    // Floating landing pad
    pCtx.fillStyle = '#D4CFC3'; pCtx.strokeStyle = '#2F3746'; pCtx.lineWidth = 2.2;
    pCtx.beginPath(); pCtx.roundRect(w * 0.34, h * 0.82 + Math.sin(t * 2.5) * 2, w * 0.32, 13, 6); pCtx.fill(); pCtx.stroke();
  } else if (planet.id === 'mars') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#623F44'); sky.addColorStop(0.55, '#D49A7A'); sky.addColorStop(1, '#AC5E4B');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Repeated streaking shooting stars across the Mars sky!
    for (let s = 0; s < 2; s++) {
      const prog = (t * (0.48 + s * 0.18) + s * 0.55) % 1.4;
      const sx = w * 1.1 - prog * w * 1.25;
      const sy = h * (0.10 + s * 0.16) + prog * h * 0.32;
      _drawSceneSprite(pCtx, 'shootingstar', sx, sy, sp * 0.14, Math.max(0, 1 - Math.abs(prog - 0.65) * 1.3), 0, -0.2);
    }
    pCtx.fillStyle = '#A05040';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.72); pCtx.quadraticCurveTo(w * 0.25, h * 0.56, w * 0.50, h * 0.70); pCtx.quadraticCurveTo(w * 0.78, h * 0.54, w, h * 0.68); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    pCtx.fillStyle = '#C4725A';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.5, h * 0.74, w, h * 0.80); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    // Dust streaks blowing past
    pCtx.strokeStyle = 'rgba(248, 222, 195, 0.38)'; pCtx.lineWidth = 2; pCtx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const dx = ((t * (75 + i * 16) + i * 85) % (w + 90)) - 45;
      const dy = h * (0.36 + (i % 4) * 0.12);
      pCtx.beginPath(); pCtx.moveTo(dx, dy); pCtx.lineTo(dx + 34, dy - 3); pCtx.stroke();
    }
    // Mars rover driving smoothly left-right across the ridge
    const rx = w * 0.16 + (0.5 + 0.5 * Math.sin(t * 0.75)) * (w * 0.22);
    _drawSceneSprite(pCtx, 'rover', rx, h * 0.76, sp * 0.20, 0.98, Math.sin(t * 9) * 1.2, 0, Math.cos(t * 0.75) < 0);
    _drawSceneSprite(pCtx, 'flag', w * 0.82, h * 0.73, sp * 0.18, 0.96, 0, Math.sin(t * 3.5) * 0.05);
  } else if (planet.id === 'war') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#121728'); sky.addColorStop(0.68, '#232942'); sky.addColorStop(1, '#3B2F43');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Twinkling starfield
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 43 + 11) % 96) / 100 * w;
      const sy = ((i * 29 + 7) % 68) / 100 * h;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (2.5 + (i % 4)) + i));
      pCtx.fillStyle = `rgba(255, 250, 230, ${tw})`;
      pCtx.beginPath(); pCtx.arc(sx, sy, 1.1 + (i % 3) * 0.45, 0, Math.PI * 2); pCtx.fill();
    }
    // Distant slowly rotating space station in orbit
    _drawSceneSprite(pCtx, 'station', w * 0.18, h * 0.60, sp * 0.17, 0.70, Math.sin(t * 1.1) * 4, t * 0.22);

    // Passing fighter jet zooming left -> right shooting cyan lasers ciu-ciu-ciu!
    const jetLoop = (t * 0.46) % 1.35;
    const jx = -50 + jetLoop * (w + 110);
    const jy = h * 0.24 + Math.sin(t * 3.2) * 14;
    _drawSceneSprite(pCtx, 'fighter', jx, jy, sp * 0.16, 0.96, 0, Math.PI / 2 + Math.cos(t * 3.2) * 0.08);
    // 2 rapid cyan shots ahead of fighter
    for (let k = 0; k < 2; k++) {
      const lLoop = (t * 1.8 + k * 0.48) % 1;
      const lx = jx + 28 + lLoop * (w * 0.65);
      if (lx > 0 && lx < w + 40 && jetLoop < 1.1) {
        _drawLaserBeam(pCtx, lx, jy + Math.sin(t * 3.2) * 2, 26, 0, '#FFFFFF', '#59D5FF');
      }
    }

    // Enemy UFO swooping right -> left firing red/pink plasma lasers ciu-ciu!
    const ufoLoop = (t * 0.34 + 0.5) % 1.35;
    const ux = w + 50 - ufoLoop * (w + 110);
    const uy = h * 0.42 + Math.sin(t * 2.5 + 1.2) * 16;
    _drawSceneSprite(pCtx, 'ufo', ux, uy, sp * 0.18, 0.96, 0, Math.sin(t * 4) * 0.10);
    for (let k = 0; k < 2; k++) {
      const lLoop = (t * 1.6 + k * 0.52) % 1;
      const lx = ux - 26 - lLoop * (w * 0.62);
      if (lx > -30 && lx < w && ufoLoop < 1.1) {
        _drawLaserBeam(pCtx, lx, uy + 4, 24, 0, '#FFF5E8', '#FF6B6B');
      }
    }

    // Periodic tiny laser spark bursts in the background sky
    for (let spk = 0; spk < 2; spk++) {
      const spT = (t * 1.35 + spk * 0.62) % 1;
      if (spT < 0.35) {
        const bx = w * (spk === 0 ? 0.68 : 0.32) + Math.sin(Math.floor(t * 1.35 + spk) * 7) * 35;
        const by = h * (spk === 0 ? 0.28 : 0.46);
        const r = (spT / 0.35) * 18;
        const alpha = 1 - spT / 0.35;
        pCtx.save();
        pCtx.globalAlpha = alpha;
        pCtx.strokeStyle = spk === 0 ? '#FFE169' : '#7AE7FF';
        pCtx.lineWidth = 2.2;
        for (let ray = 0; ray < 6; ray++) {
          const ang = (ray / 6) * Math.PI * 2 + spk;
          pCtx.beginPath();
          pCtx.moveTo(bx + Math.cos(ang) * (r * 0.35), by + Math.sin(ang) * (r * 0.35));
          pCtx.lineTo(bx + Math.cos(ang) * r, by + Math.sin(ang) * r);
          pCtx.stroke();
        }
        pCtx.restore();
      }
    }

    // Extra crossing diagonal laser streaks ciu-ciu-ciu
    for (let d = 0; d < 2; d++) {
      const dp = (t * (1.25 + d * 0.35) + d * 0.4) % 1.2;
      const sx = d === 0 ? -30 + dp * (w + 80) : w + 30 - dp * (w + 80);
      const sy = h * (d === 0 ? 0.56 : 0.16) + dp * h * (d === 0 ? -0.35 : 0.32);
      _drawLaserBeam(pCtx, sx, sy, 28, d === 0 ? -0.32 : 0.28, '#FFFFFF', d === 0 ? '#6CE5E8' : '#FF8A5B');
    }

    pCtx.fillStyle = '#433C4E'; pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
  } else if (planet.id === 'crystal') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1C243C'); sky.addColorStop(0.6, '#344C6B'); sky.addColorStop(1, '#504770');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Flowing animated aurora ribbons
    for (let a = 0; a < 2; a++) {
      pCtx.strokeStyle = a === 0 ? 'rgba(116, 226, 185, 0.36)' : 'rgba(182, 148, 232, 0.32)';
      pCtx.lineWidth = 20; pCtx.lineCap = 'round';
      pCtx.beginPath();
      for (let x = 0; x <= w; x += 14) {
        const y = h * (0.20 + a * 0.13) + Math.sin(x * 0.025 + t * (1.5 + a * 0.3) + a) * 15;
        if (x === 0) pCtx.moveTo(x, y); else pCtx.lineTo(x, y);
      }
      pCtx.stroke();
    }
    pCtx.fillStyle = '#453F66'; pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'crystal', w * 0.18, h * 0.72, sp * 0.24, 0.96, 0);
    _drawSceneSprite(pCtx, 'crystal', w * 0.83, h * 0.72, sp * 0.22, 0.96, 0);
    // Rising shimmering crystal sparkles
    for (let i = 0; i < 8; i++) {
      const spY = h * 0.78 - ((t * (28 + (i % 3) * 12) + i * 38) % (h * 0.65));
      const spX = w * (0.1 + ((i * 23) % 80) / 100) + Math.sin(t * 2 + i) * 10;
      const al = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5 + i));
      pCtx.fillStyle = `rgba(180, 238, 255, ${al})`;
      pCtx.beginPath(); pCtx.arc(spX, spY, 2.4 + (i % 2), 0, Math.PI * 2); pCtx.fill();
    }
  } else if (planet.id === 'candy') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#F4C2D0'); sky.addColorStop(0.6, '#FCE4EC'); sky.addColorStop(1, '#E89EB4');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Fluffy drifting candy clouds
    pCtx.fillStyle = 'rgba(255,250,246,0.78)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (16 + i * 6) + i * 125) % (w + 100)) - 50, cy = h * (0.18 + i * 0.11);
      pCtx.beginPath(); pCtx.arc(cx, cy, 17, 0, Math.PI * 2); pCtx.arc(cx + 16, cy - 5, 22, 0, Math.PI * 2); pCtx.arc(cx + 34, cy, 15, 0, Math.PI * 2); pCtx.fill();
    }
    pCtx.fillStyle = '#D995A5';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.28, h * 0.69, w * 0.55, h * 0.78); pCtx.quadraticCurveTo(w * 0.80, h * 0.67, w, h * 0.79); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();

    // Playful bouncing candy planet with squash & stretch (no pegasus here!)
    const bounceWave = Math.abs(Math.sin(t * 3.1));
    const bounceH = bounceWave * 44;
    const bx = w * 0.21;
    const groundY = h * 0.69;
    const by = groundY - bounceH;
    const squash = bounceWave < 0.18 ? 1 + (0.18 - bounceWave) * 1.15 : 1 - bounceWave * 0.08;
    const stretch = 1 / squash;

    // Soft dynamic shadow underneath
    pCtx.fillStyle = `rgba(170, 95, 120, ${0.28 - bounceWave * 0.15})`;
    pCtx.beginPath();
    pCtx.ellipse(bx, groundY + 12, (20 - bounceWave * 7) * squash, 5, 0, 0, Math.PI * 2);
    pCtx.fill();

    const candyImg = _sceneImg('candyplanet');
    if (candyImg.complete && candyImg.naturalWidth) {
      const sz = sp * 0.22;
      const asp = candyImg.naturalWidth / candyImg.naturalHeight;
      const dw = asp >= 1 ? sz : sz * asp;
      const dh = asp >= 1 ? sz / asp : sz;
      pCtx.save();
      pCtx.translate(bx, by);
      pCtx.scale(squash, stretch);
      pCtx.rotate(Math.sin(t * 3.1) * 0.12);
      pCtx.drawImage(candyImg, -dw / 2, -dh / 2, dw, dh);
      pCtx.restore();
    }

    // Playful bouncing jelly-candy dots on the right cloud hill
    const jCols = ['#FF9EC4', '#FFE17D', '#9FE2FF', '#C5B4FF'];
    for (let j = 0; j < 4; j++) {
      const jx = w * (0.72 + j * 0.065);
      const jBounce = Math.abs(Math.sin(t * 3.8 + j * 0.85)) * 16;
      pCtx.fillStyle = jCols[j];
      pCtx.beginPath();
      pCtx.arc(jx, h * 0.72 - jBounce, 6 + (j % 2) * 2, 0, Math.PI * 2);
      pCtx.fill();
    }

    // Pastel confetti sparkles gently falling
    for (let i = 0; i < 12; i++) {
      const px = ((i * 41 + Math.sin(t * 1.5 + i) * 18) % w);
      const py = ((i * 47 + t * (26 + (i % 3) * 8)) % (h * 0.88));
      pCtx.fillStyle = jCols[i % jCols.length];
      pCtx.beginPath(); pCtx.arc(px, py, 3, 0, Math.PI * 2); pCtx.fill();
    }
  } else if (planet.id === 'ice') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4A7596'); sky.addColorStop(0.6, '#A8D2EB'); sky.addColorStop(1, '#DCEEF8');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = '#99CBE8';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.25, h * 0.64, w * 0.50, h * 0.78); pCtx.quadraticCurveTo(w * 0.78, h * 0.62, w, h * 0.76); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    // Gently rotating drifting snowflakes
    for (let f = 0; f < 3; f++) {
      const fx = w * (0.18 + f * 0.32) + Math.sin(t * 1.2 + f * 2) * 20;
      const fy = ((t * (22 + f * 6) + f * 80) % (h * 0.85));
      _drawSceneSprite(pCtx, 'snowflake', fx, fy, sp * (0.12 + (f % 2) * 0.04), 0.82, 0, t * (f % 2 ? 0.8 : -0.7));
    }
    // Cute penguin hopping happily along the ice hill
    const px = w * 0.20 + Math.sin(t * 0.9) * 18;
    _drawSceneSprite(pCtx, 'penguin', px, h * 0.74, sp * 0.20, 0.98, -Math.abs(Math.sin(t * 4.2)) * 9, Math.sin(t * 4.2) * 0.08);
    pCtx.fillStyle = '#F7FBFE';
    for (let i = 0; i < 20; i++) {
      const sx = ((i * 39 + t * 24) % (w + 20)) - 10, sy = ((i * 51 + t * (34 + (i % 3) * 10)) % (h * 0.88));
      pCtx.beginPath(); pCtx.arc(sx, sy, 2 + (i % 2) * 1.2, 0, Math.PI * 2); pCtx.fill();
    }
  } else {
    // Rainbow Cloud Palace: harp-wave animated rainbow + full-body winged Pegasus with rainbow hoof trail!
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#7BA3D1'); sky.addColorStop(0.55, '#DCE9F7'); sky.addColorStop(1, '#F2DFEE');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);

    // Flowing harp-string rainbow arc ("alunan harpa")
    const rbCols = ['#FF8FB1', '#FFBF73', '#FFE97D', '#8CE6B0', '#8ECFFF', '#C6A4FF'];
    const baseR = sp * 0.56;
    const cx = w * 0.50, cy = h * 0.76;
    pCtx.save();
    pCtx.lineCap = 'round';
    rbCols.forEach((col, band) => {
      const wave = Math.sin(t * 3.1 - band * 0.62);
      const rBand = baseR - band * (sp * 0.048) + wave * 3.5;
      pCtx.strokeStyle = col;
      pCtx.globalAlpha = 0.74 + 0.16 * wave;
      pCtx.lineWidth = (sp * 0.036) + wave * 2.2;
      pCtx.beginPath();
      for (let a = Math.PI; a <= Math.PI * 2 + 0.02; a += 0.06) {
        const ripple = Math.sin(a * 5 - t * 3.8 + band * 0.7) * 3.8;
        const px = cx + Math.cos(a) * (rBand + ripple);
        const py = cy + Math.sin(a) * (rBand + ripple) * 0.78;
        if (a === Math.PI) pCtx.moveTo(px, py); else pCtx.lineTo(px, py);
      }
      pCtx.stroke();

      // Gliding sparkle note along each harp rainbow string
      const noteAng = Math.PI + ((t * (0.28 + band * 0.04) + band * 0.18) % 1) * Math.PI;
      const nx = cx + Math.cos(noteAng) * rBand;
      const ny = cy + Math.sin(noteAng) * rBand * 0.78;
      pCtx.fillStyle = '#FFFFFF';
      pCtx.globalAlpha = 0.92;
      pCtx.beginPath(); pCtx.arc(nx, ny, 2.8, 0, Math.PI * 2); pCtx.fill();
    });
    pCtx.restore();

    // Soft puffy cloud floor
    pCtx.fillStyle = 'rgba(255,254,250,0.92)';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.25, h * 0.71, w * 0.5, h * 0.79); pCtx.quadraticCurveTo(w * 0.75, h * 0.71, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();

    // Full-body winged Pegasus/Unicorn galloping across the rainbow palace with rainbow hoof trail!
    const px = ((t * 42) % (w + 170)) - 60;
    const py = h * 0.50 + Math.sin(t * 2.8) * 14;
    _drawAnimatedPegasus(pCtx, px, py, Math.max(0.68, sp / 310), t);

    _drawSceneSprite(pCtx, 'star_smile', w * 0.84, h * 0.23, sp * 0.14, 0.92, Math.sin(t * 2.0) * 8, Math.sin(t * 1.4) * 0.12);
    for (let i = 0; i < 8; i++) {
      const sx = w * (0.1 + ((i * 21) % 80) / 100) + Math.sin(t * 1.5 + i) * 12;
      const sy = h * 0.72 - ((t * 20 + i * 35) % (h * 0.55));
      pCtx.fillStyle = `rgba(255, 232, 130, ${0.42 + 0.5 * Math.sin(t * 4 + i)})`;
      pCtx.beginPath(); pCtx.arc(sx, sy, 2.8, 0, Math.PI * 2); pCtx.fill();
    }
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
      checkAchievements(); saveState(); updatePlanetUI(); renderMagicSkillBar(); renderGalBgBar();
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
    if (idx === ci) { el.style.background = 'rgba(111,163,199,0.26)'; el.style.borderColor = '#6FA3C7'; el.innerHTML = `<span>${stickerIcon(pl.sticker || 'planet', 18)}</span><span>${pl.short}</span>`; }
    else if (idx <= (state.maxPlanetReached || 0)) { el.style.background = 'rgba(126,168,134,0.16)'; el.style.borderColor = '#7EA886'; el.innerHTML = `<span>${stickerIcon(pl.sticker || 'planet', 18)}</span><span>${pl.short} ✓</span>`; }
    else { el.style.opacity = '0.48'; el.innerHTML = `<span>${uiIcon('lock', 16)}</span><span>Planet ${idx + 1}</span>`; }
    pills.appendChild(el);
  });
}

const MATH_OBJECTS = [
  { emoji: stickerIcon('star_smile', 28), name: 'bintang' }, { emoji: stickerIcon('planet', 28), name: 'planet' },
  { emoji: stickerIcon('rocket', 28), name: 'roket mini' }, { emoji: stickerIcon('moon', 28), name: 'bulan' },
  { emoji: stickerIcon('comet', 28), name: 'komet' }, { emoji: stickerIcon('ufo', 28), name: 'UFO' },
  { emoji: stickerIcon('alien', 28), name: 'alien' }, { emoji: stickerIcon('satellite', 28), name: 'satelit' },
  { emoji: stickerIcon('telescope', 28), name: 'teleskop' }, { emoji: stickerIcon('crystal', 28), name: 'kristal' }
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
let mathNextTimer = null;
function clearMathTimers() { if (mathNextTimer) { clearTimeout(mathNextTimer); mathNextTimer = null; } }
function stopHitungGame() {
  clearMathTimers();
  mathStarted = false;
  syncMathStartUI();
}
function newMathProblem(shouldSpeak = true) {
  clearMathTimers();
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
      story: `Jarimatika:  ${exprText}  =  ?`,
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
        story: `Penjumlahan:  ${a}  +  ${b}  =  ?`,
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
        story: `Pengurangan:  ${a}  −  ${b}  =  ?`,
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
  if (typeof stopActiveAudio === 'function') stopActiveAudio();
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
      fb.innerHTML = `<span class="inline-flex items-center gap-1.5">${stickerIcon('rocket', 18)}<span>Roket meluncur!</span></span>`;
      awardMissionReward('Roket meluncur ke planet baru!', 2, 3);
    } else {
      sfx.success(); fb.innerHTML = `<span class="inline-flex items-center gap-1">${uiIcon('check', 16)}<span>Benar!</span>${uiIcon('flame', 15)}<span>+1</span></span>`;
      checkAchievements(); saveState();
      let mathCorrectAdv = false;
      const goNextCorrect = () => {
        if (mathCorrectAdv) return;
        mathCorrectAdv = true;
        if (mathStarted && activeTab === 'hitung') newMathProblem(true);
      };
      clearMathTimers();
      mathNextTimer = setTimeout(goNextCorrect, 4200);
      speak('Benar sekali!', {
        excited: true,
        onEnd: () => {
          clearMathTimers();
          mathNextTimer = setTimeout(goNextCorrect, 750);
        }
      });
    }
    updatePlanetUI();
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
    clearMathTimers();
    mathNextTimer = setTimeout(goNextMath, 3800);
    speak('Kurang tepat', {
      onEnd: () => {
        clearMathTimers();
        mathNextTimer = setTimeout(goNextMath, 700);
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
