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

function drawPlanetScene(dt) {
  const dims = ensureCanvasSize(planetCanvas, pCtx);
  if (!dims) return;
  const { w, h } = dims;
  planetAnimTime += dt;
  const t = planetAnimTime, planet = PLANETS[state.planetIdx % PLANETS.length];
  const sp = Math.min(w, h);

  if (planet.id === 'jungle') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#6A9BBA'); sky.addColorStop(0.62, '#C8E0C2'); sky.addColorStop(1, '#4C7452');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Drifting clouds
    pCtx.fillStyle = 'rgba(255,252,245,0.68)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (14 + i * 5) + i * 140) % (w + 110)) - 55, cy = h * (0.14 + i * 0.08);
      pCtx.beginPath(); pCtx.arc(cx, cy, 15, 0, Math.PI * 2); pCtx.arc(cx + 15, cy - 5, 19, 0, Math.PI * 2); pCtx.arc(cx + 31, cy, 14, 0, Math.PI * 2); pCtx.fill();
    }
    pCtx.fillStyle = '#5F8B69';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.72); pCtx.quadraticCurveTo(w * 0.28, h * 0.56, w * 0.55, h * 0.70); pCtx.quadraticCurveTo(w * 0.82, h * 0.56, w, h * 0.70); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    // Gentle swaying hill
    pCtx.fillStyle = '#446B4C';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.5, h * 0.76, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    // Flying plant buzzing across the jungle sky
    const fx = ((t * 58) % (w + 90)) - 45;
    const fy = h * 0.30 + Math.sin(t * 4.2) * 18;
    _drawSceneSprite(pCtx, 'flyplant', fx, fy, sp * 0.16, 0.96, 0, Math.sin(t * 6) * 0.14);
    // Mushroom & wandering space tiger near foreground
    _drawSceneSprite(pCtx, 'mushroom', w * 0.15, h * 0.74, sp * 0.20, 0.95, 0, Math.sin(t * 1.4) * 0.04);
    const tx = w * 0.82 + Math.sin(t * 0.85) * 16;
    _drawSceneSprite(pCtx, 'tiger_space', tx, h * 0.76, sp * 0.19, 0.94, Math.abs(Math.sin(t * 3.2)) * -4);
    // Glowing drifting fireflies
    for (let i = 0; i < 9; i++) {
      const lx = w * (0.08 + ((i * 23) % 84) / 100) + Math.sin(t * 1.7 + i * 1.4) * 20;
      const ly = h * (0.36 + (i % 4) * 0.11) + Math.cos(t * 2.1 + i) * 12;
      const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 4.5 + i));
      pCtx.fillStyle = `rgba(255, 232, 130, ${a})`;
      pCtx.beginPath(); pCtx.arc(lx, ly, 2.8 + (i % 2), 0, Math.PI * 2); pCtx.fill();
    }
  } else if (planet.id === 'ocean') {
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4E7599'); sky.addColorStop(0.54, '#92B8CE'); sky.addColorStop(0.56, '#3B6A88'); sky.addColorStop(1, '#20425A');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    // Distant rising moon/planet
    _drawSceneSprite(pCtx, 'planet', w * 0.80, h * 0.20, sp * 0.19, 0.70, Math.sin(t * 0.7) * 3, Math.sin(t * 0.3) * 0.05);
    // Drifting jellyfish bobbing vertically
    const jx = w * 0.17 + Math.sin(t * 0.9) * 18;
    const jy = h * 0.30 + Math.sin(t * 1.8) * 16;
    _drawSceneSprite(pCtx, 'jelly', jx, jy, sp * 0.14, 0.86, 0, Math.sin(t * 1.6) * 0.08);
    // Sea monster cruising slowly across the horizon
    const smx = ((t * 24) % (w + 110)) - 55;
    _drawSceneSprite(pCtx, 'seamonster', smx, h * 0.59, sp * 0.22, 0.94, Math.sin(t * 2.8) * 5, Math.sin(t * 2.2) * 0.06);
    // Rolling animated ocean waves
    for (let row = 0; row < 3; row++) {
      const wy = h * (0.63 + row * 0.10);
      pCtx.fillStyle = row === 0 ? 'rgba(65,117,150,0.58)' : row === 1 ? 'rgba(46,94,126,0.72)' : 'rgba(32,66,90,0.86)';
      pCtx.beginPath(); pCtx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) pCtx.lineTo(x, wy + Math.sin(x * 0.045 + t * (2.4 + row * 0.7) + row) * 5.5);
      pCtx.lineTo(w, h); pCtx.closePath(); pCtx.fill();
    }
    // Submarine gliding across the foreground with rising bubbles!
    const subX = w + 55 - ((t * 38) % (w + 110));
    const subY = h * 0.82 + Math.sin(t * 2.4) * 5;
    _drawSceneSprite(pCtx, 'submarine', subX, subY, sp * 0.19, 0.96, 0, 0, true);
    pCtx.strokeStyle = 'rgba(205, 238, 255, 0.55)'; pCtx.lineWidth = 1.6;
    for (let b = 0; b < 5; b++) {
      const bx = subX + 26 + b * 7 + Math.sin(t * 4 + b) * 4;
      const by = subY - ((t * 30 + b * 14) % 44);
      pCtx.beginPath(); pCtx.arc(bx, by, 2.2 + (b % 2) * 1.4, 0, Math.PI * 2); pCtx.stroke();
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
    pCtx.fillStyle = 'rgba(255,250,246,0.75)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (16 + i * 6) + i * 125) % (w + 100)) - 50, cy = h * (0.18 + i * 0.11);
      pCtx.beginPath(); pCtx.arc(cx, cy, 17, 0, Math.PI * 2); pCtx.arc(cx + 16, cy - 5, 22, 0, Math.PI * 2); pCtx.arc(cx + 34, cy, 15, 0, Math.PI * 2); pCtx.fill();
    }
    pCtx.fillStyle = '#D995A5';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.80); pCtx.quadraticCurveTo(w * 0.28, h * 0.69, w * 0.55, h * 0.78); pCtx.quadraticCurveTo(w * 0.80, h * 0.67, w, h * 0.79); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    _drawSceneSprite(pCtx, 'candyplanet', w * 0.18, h * 0.23, sp * 0.18, 0.90, Math.sin(t * 1.4) * 5, t * 0.12);
    // Gentle flying unicorn drifting across the candy clouds
    const ux = ((t * 30) % (w + 100)) - 50;
    _drawSceneSprite(pCtx, 'unicorn', ux, h * 0.44 + Math.sin(t * 2.5) * 14, sp * 0.19, 0.92, 0, Math.sin(t * 2.5) * 0.08);
    // Pastel confetti sparkles gently falling
    const pCols = ['#FFE17D', '#FF9EC4', '#9FE2FF', '#C5B4FF'];
    for (let i = 0; i < 12; i++) {
      const px = ((i * 41 + Math.sin(t * 1.5 + i) * 18) % w);
      const py = ((i * 47 + t * (26 + (i % 3) * 8)) % (h * 0.88));
      pCtx.fillStyle = pCols[i % pCols.length];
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
    const sky = pCtx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8BA9D0'); sky.addColorStop(0.6, '#EFEAE1'); sky.addColorStop(1, '#E6D6E8');
    pCtx.fillStyle = sky; pCtx.fillRect(0, 0, w, h);
    _drawSceneSprite(pCtx, 'rainbow', w * 0.50, h * 0.34, sp * 0.62, 0.86, Math.sin(t * 1.1) * 4);
    pCtx.fillStyle = 'rgba(255,254,250,0.92)';
    pCtx.beginPath(); pCtx.moveTo(0, h * 0.82); pCtx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.5, h * 0.80); pCtx.quadraticCurveTo(w * 0.75, h * 0.72, w, h * 0.82); pCtx.lineTo(w, h); pCtx.lineTo(0, h); pCtx.closePath(); pCtx.fill();
    const ux = ((t * 32) % (w + 100)) - 50;
    _drawSceneSprite(pCtx, 'unicorn', ux, h * 0.64 + Math.sin(t * 2.4) * 10, sp * 0.19, 0.94, 0, Math.sin(t * 2.2) * 0.06);
    _drawSceneSprite(pCtx, 'star_smile', w * 0.82, h * 0.24, sp * 0.15, 0.92, Math.sin(t * 2.0) * 8, Math.sin(t * 1.4) * 0.12);
    for (let i = 0; i < 8; i++) {
      const sx = w * (0.1 + ((i * 21) % 80) / 100) + Math.sin(t * 1.5 + i) * 12;
      const sy = h * 0.72 - ((t * 20 + i * 35) % (h * 0.55));
      pCtx.fillStyle = `rgba(255, 224, 120, ${0.4 + 0.5 * Math.sin(t * 4 + i)})`;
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
