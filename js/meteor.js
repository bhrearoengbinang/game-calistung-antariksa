'use strict';
// =========================================================================
// 11. TAB 3 — TANGKIS METEOR (3 NYAWA ❤️❤️❤️ + START & GAME OVER)
// =========================================================================
const meteorCanvas = document.getElementById('meteor-canvas');
const mCtx = meteorCanvas.getContext('2d');
let meteorMode = 'syl'; // 'syl' | 'math'
let meteorGameState = 'ready'; // 'ready' | 'playing' | 'wave_clear' | 'gameover'
let meteorLives = 3, meteorWaveHits = 0, meteorCombo = 0;
let meteorRunHits = 0, meteorRunBestCombo = 0;
let meteorTargetAnswer = '', meteorLastTarget = '', meteorPromptSpoken = '';
let meteorTargetParts = [], meteorPartIdx = 0;
let meteorEntities = [], meteorLasers = [], meteorParticles = [], meteorTime = 0;
let meteorShieldFlash = 0, meteorSpawnTimer = null;
function clearMeteorTimers() { if (meteorSpawnTimer) { clearTimeout(meteorSpawnTimer); meteorSpawnTimer = null; } }

function resizeMeteorCanvas() { ensureCanvasSize(meteorCanvas, mCtx); }
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => resizeMeteorCanvas()).observe(meteorCanvas);

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function formatHearts(lives, sz = 16) {
  return `<span style="display:inline-flex;align-items:center;gap:3px;vertical-align:middle;">${[0, 1, 2].map(i => uiIcon(i < lives ? 'heart' : 'heart_empty', sz)).join('')}</span>`;
}

function syncMeteorOverlays() {
  document.getElementById('meteor-start-overlay').classList.toggle('hidden', meteorGameState !== 'ready');
  document.getElementById('meteor-wave-overlay').classList.toggle('hidden', meteorGameState !== 'wave_clear');
  document.getElementById('meteor-gameover-overlay').classList.toggle('hidden', meteorGameState !== 'gameover');
  updateMeteorStatsUI();
}

function updateMeteorStatsUI() {
  document.getElementById('meteor-lives-pill').innerHTML = formatHearts(meteorLives, 15);
  document.getElementById('meteor-hearts-big').innerHTML = formatHearts(meteorLives, 28);
  document.getElementById('meteor-combo-pill').innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${uiIcon('flame', 15)}<span>×${meteorCombo}</span></span>`;
  document.getElementById('meteor-wave-pill').innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${uiIcon('star', 15)}<span>${meteorWaveHits}/5</span></span>`;
  document.getElementById('meteor-wave-stars').innerHTML = makeIconPips(meteorWaveHits, 5, uiIcon('star', 20));
  document.getElementById('meteor-total-hits').textContent = String(state.stats.meteorHits);
  document.getElementById('meteor-best-combo').textContent = String(state.stats.bestCombo);
}

function stopMeteorGame() {
  clearMeteorTimers();
  meteorGameState = 'ready';
  meteorEntities = [];
  meteorLasers = [];
  meteorParticles = [];
  meteorShieldFlash = 0;
  const fb = document.getElementById('meteor-feedback');
  if (fb) fb.textContent = '';
  const txt = document.getElementById('meteor-target-text');
  if (txt) txt.textContent = 'SIAP!';
  syncMeteorOverlays();
}

function startMeteorGame() {
  if (meteorSpawnTimer) { clearTimeout(meteorSpawnTimer); meteorSpawnTimer = null; }
  meteorLives = 3;
  meteorWaveHits = 0;
  meteorCombo = 0;
  meteorRunHits = 0;
  meteorRunBestCombo = 0;
  meteorShieldFlash = 0;
  meteorLasers = [];
  meteorParticles = [];
  meteorGameState = 'playing';
  document.getElementById('meteor-feedback').textContent = '';
  syncMeteorOverlays();
  spawnMeteorWave(true);
}

function setMeteorMode(m) {
  meteorMode = m;
  document.querySelectorAll('.mmode-btn').forEach(b => {
    const act = b.dataset.mmode === m;
    b.style.background = act ? 'rgba(217, 119, 102, 0.24)' : 'var(--background)';
    b.style.borderColor = act ? '#C96F5E' : '';
  });
  if (meteorSpawnTimer) { clearTimeout(meteorSpawnTimer); meteorSpawnTimer = null; }
  if (meteorGameState === 'playing') {
    meteorWaveHits = 0;
    spawnMeteorWave(true);
  } else {
    meteorEntities = [];
    document.getElementById('meteor-target-icon').innerHTML = uiIcon(m === 'syl' ? 'abc' : '123', 32);
    document.getElementById('meteor-target-text').textContent = 'SIAP!';
    meteorPromptSpoken = 'Tekan tombol mulai untuk menangkis meteor!';
    syncMeteorOverlays();
  }
}

let meteorWordQueue = [];
function pickNextMeteorWord() {
  if (!meteorWordQueue.length) {
    meteorWordQueue = shuffle(WRITE_WORDS);
    if (meteorWordQueue.length > 1 && meteorWordQueue[0].spoken === meteorLastTarget) {
      meteorWordQueue.push(meteorWordQueue.shift());
    }
  }
  return meteorWordQueue.shift();
}

function updateMeteorWordBanner() {
  if (meteorMode !== 'syl' || !meteorTargetParts.length) return;
  // Sembunyikan tulisan soal agar anak fokus pada gambar & suara (hanya tampilkan titik progres)
  document.getElementById('meteor-target-text').innerHTML = meteorTargetParts
    .map((_, i) => (i < meteorPartIdx
      ? `<span style="display:inline-flex;align-items:center;color:#1B5E20;">${uiIcon('check', 18)}</span>`
      : `<span style="display:inline-block;width:12px;height:12px;border-radius:999px;border:2px solid currentColor;opacity:0.45;"></span>`))
    .join('<span class="mx-2 opacity-40">·</span>');
}

function spawnMeteorWave(shouldSpeak = false) {
  if (meteorSpawnTimer) { clearTimeout(meteorSpawnTimer); meteorSpawnTimer = null; }
  let options = [];
  if (meteorMode === 'syl') {
    const word = pickNextMeteorWord();
    meteorTargetParts = word.parts.slice();
    meteorPartIdx = 0;
    meteorTargetAnswer = meteorTargetParts[0];
    meteorLastTarget = word.spoken;
    const partSet = new Set(meteorTargetParts);
    const others = shuffle(BASIC_SYLS.filter(s => !partSet.has(s))).slice(0, 2);
    options = shuffle([...meteorTargetParts, ...others]);
    const _ic = word.icon || '';
    let wIcon = uiIcon('abc', 32);
    if (_ic.startsWith('v:') && typeof vocabIcon === 'function') wIcon = vocabIcon(_ic.slice(2), 44);
    else if (_ic.startsWith('s:') && typeof stickerIcon === 'function') wIcon = stickerIcon(_ic.slice(2), 44);
    else if (_ic.startsWith('u:') && typeof uiIcon === 'function') wIcon = uiIcon(_ic.slice(2), 42);
    document.getElementById('meteor-target-icon').innerHTML = wIcon;
    updateMeteorWordBanner();
    meteorPromptSpoken = word.spoken;
  } else {
    meteorTargetParts = [];
    meteorPartIdx = 0;
    let a = 1 + Math.floor(Math.random() * 5);
    let b = 1 + Math.floor(Math.random() * Math.min(5, 10 - a));
    if (String(a + b) === meteorLastTarget) {
      a = 1 + Math.floor(Math.random() * 5);
      b = 1 + Math.floor(Math.random() * Math.min(5, 10 - a));
    }
    const ans = a + b;
    meteorTargetAnswer = String(ans);
    meteorLastTarget = String(ans);
    options = pickMathChoices(ans, 1, 10, 4).map(String);
    document.getElementById('meteor-target-icon').innerHTML = uiIcon('123', 32);
    document.getElementById('meteor-target-text').textContent = `${a} + ${b} = ?`;
    meteorPromptSpoken = `${a} tambah ${b}`;
  }

  const lanes = [0.18, 0.39, 0.61, 0.82];
  // Slower descent in syl mode because kids must shoot 2 syllable meteors per word.
  const baseVy = meteorMode === 'syl' ? 0.028 : 0.036;
  meteorEntities = options.map((lbl, idx) => ({
    label: lbl,
    isTarget: lbl === meteorTargetAnswer,
    x: lanes[idx] + (Math.random() * 0.04 - 0.02),
    y: 0.13 + (idx % 2) * 0.08 + Math.random() * 0.04,
    vy: baseVy + Math.random() * 0.008,
    r: 0.078,
    wobble: 0,
    spin: Math.random() * 6.28
  }));
  updateMeteorStatsUI();
  if (shouldSpeak) speak(meteorPromptSpoken);
}

function burstMeteorParticles(nx, ny, color) {
  for (let i = 0; i < 18; i++) {
    const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.3;
    const spd = 0.18 + Math.random() * 0.24;
    meteorParticles.push({ x: nx, y: ny, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, color: i % 2 === 0 ? '#E6C567' : color });
  }
}

function handleMeteorShieldBreach(breached) {
  meteorEntities = [];
  meteorLives = Math.max(0, meteorLives - 1);
  meteorCombo = 0;
  meteorShieldFlash = 1.0;
  sfx.softNo();
  burstMeteorParticles(breached.x, 0.72, '#D97766');
  updateMeteorStatsUI();

  if (meteorLives <= 0) {
    meteorGameState = 'gameover';
    document.getElementById('meteor-gameover-score').innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.14);white-space:nowrap;">${uiIcon('comet', 18)}<span>${meteorRunHits}</span></span>
      <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.14);white-space:nowrap;">${uiIcon('flame', 18)}<span>×${meteorRunBestCombo}</span></span>
    `;
    document.getElementById('meteor-feedback').innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${uiIcon('shield', 16)}<span>Perisai habis!</span></span>`;
    syncMeteorOverlays();
  } else {
    document.getElementById('meteor-feedback').innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;"><span>Sisa nyawa:</span>${formatHearts(meteorLives, 16)}</span>`;
    meteorSpawnTimer = setTimeout(() => {
      if (meteorGameState === 'playing' && activeTab === 'meteor') spawnMeteorWave(true);
    }, 550);
  }
}

meteorCanvas.addEventListener('pointerdown', e => {
  if (meteorGameState !== 'playing') return;
  const pt = getNormPt(meteorCanvas, e);
  const r = meteorCanvas.getBoundingClientRect();
  const aspect = r.width / (r.height || 1);

  let hitObj = null;
  for (const m of meteorEntities) {
    const dx = (pt.x - m.x) * aspect, dy = pt.y - m.y;
    if (Math.hypot(dx, dy) <= m.r * 1.38) { hitObj = m; break; }
  }
  if (!hitObj) return;

  meteorLasers.push({ x1: 0.5, y1: 0.84, x2: hitObj.x, y2: hitObj.y, life: 1, color: hitObj.isTarget ? '#7CC4E0' : '#E09F5A' });

  if (hitObj.isTarget) {
    sfx.laser();
    burstMeteorParticles(hitObj.x, hitObj.y, '#7CC4E0');

    // In word mode, hitting the first syllable keeps the remaining meteors falling
    // and advances the target to the second syllable (no speech on hit).
    if (meteorMode === 'syl' && meteorPartIdx + 1 < meteorTargetParts.length) {
      meteorPartIdx += 1;
      meteorTargetAnswer = meteorTargetParts[meteorPartIdx];
      meteorEntities = meteorEntities.filter(m => m !== hitObj);
      meteorEntities.forEach(m => { m.isTarget = (m.label === meteorTargetAnswer); });
      updateMeteorWordBanner();
      document.getElementById('meteor-feedback').textContent = 'Lanjut suku kata ke-2!';
      return;
    }

    // Mark the final syllable checked too so both green ✓ show before next word/overlay.
    if (meteorMode === 'syl' && meteorTargetParts.length) {
      meteorPartIdx = meteorTargetParts.length;
      updateMeteorWordBanner();
    }
    meteorCombo += 1;
    meteorWaveHits += 1;
    meteorRunHits += 1;
    meteorRunBestCombo = Math.max(meteorRunBestCombo, meteorCombo);
    state.stats.meteorHits += 1;
    if (meteorCombo > state.stats.bestCombo) state.stats.bestCombo = meteorCombo;
    meteorEntities = [];
    updateMeteorStatsUI();

    const fb = document.getElementById('meteor-feedback');
    if (meteorWaveHits >= 5) {
      sfx.success();
      meteorGameState = 'wave_clear';
      fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;">${uiIcon('sparkle', 16)}<span>Roket selamat! Gelombang selesai!</span></span>`;
      awardMissionReward('Berhasil menangkis 5 meteor!', 2, 4);
      document.getElementById('meteor-wave-reward').innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">${uiIcon('star', 20)}<span>+2</span></span>
        <span style="opacity:0.45;">•</span>
        <span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">${coinSVG(20)}<span>+4</span></span>
      `;
      syncMeteorOverlays();
      speak('Hebat!', { excited: true });
    } else {
      fb.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${uiIcon('comet', 16)}<span>Kena! Combo ×${meteorCombo}!</span></span>`;
      checkAchievements(); saveState();
      meteorSpawnTimer = setTimeout(() => {
        if (meteorGameState === 'playing' && activeTab === 'meteor') spawnMeteorWave(true);
      }, 420);
    }
  } else {
    // Wrong meteor: it detonates every meteor on screen and the blast hurts the rocket
    // (−1 life, then a fresh question). SFX + visuals only, no voice.
    meteorEntities.forEach(m => burstMeteorParticles(m.x, m.y, '#E09F5A'));
    handleMeteorShieldBreach(hitObj);
  }
});

function drawMeteorScene(dt) {
  const dims = ensureCanvasSize(meteorCanvas, mCtx);
  if (!dims) return;
  const { w, h } = dims;
  meteorTime += dt;
  if (meteorShieldFlash > 0) meteorShieldFlash = Math.max(0, meteorShieldFlash - dt * 2.2);

  // Calm twilight starry sky with subtle shake on shield hit
  mCtx.save();
  if (meteorShieldFlash > 0.2) {
    mCtx.translate(Math.sin(meteorTime * 55) * 4 * meteorShieldFlash, 0);
  }

  const grad = mCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1E273B'); grad.addColorStop(1, '#344566');
  mCtx.fillStyle = grad; mCtx.fillRect(0, 0, w, h);

  // Twinkling stars
  for (let i = 0; i < 32; i++) {
    const sx = ((i * 41 + 11) % 97) / 100 * w;
    const sy = ((i * 59 + meteorTime * 10) % 95) / 100 * h;
    const alpha = 0.4 + 0.45 * Math.sin(meteorTime * 2.5 + i);
    mCtx.fillStyle = `rgba(255,248,225,${alpha.toFixed(2)})`;
    mCtx.beginPath(); mCtx.arc(sx, sy, 1.2 + (i % 2) * 1.0, 0, Math.PI * 2); mCtx.fill();
  }

  // Shield arc above rocket (turns glowing red on impact!)
  const shieldStroke = meteorShieldFlash > 0
    ? `rgba(217, 100, 88, ${(0.45 + meteorShieldFlash * 0.5).toFixed(2)})`
    : 'rgba(124, 196, 224, 0.45)';
  mCtx.strokeStyle = shieldStroke;
  mCtx.lineWidth = meteorShieldFlash > 0 ? 6 : 3.5;
  mCtx.beginPath();
  mCtx.arc(w * 0.5, h * 0.87, w * 0.28, Math.PI * 1.10, Math.PI * 1.90);
  mCtx.stroke();

  // Update & draw meteors ONLY while playing!
  if (meteorGameState === 'playing' && meteorEntities.length > 0) {
    let breachedObj = null;
    for (const m of meteorEntities) {
      m.y += m.vy * dt;
      m.spin += dt * 0.5;
      if (m.wobble > 0) m.wobble = Math.max(0, m.wobble - dt * 3);
      if (m.y >= 0.72) { breachedObj = m; break; }
    }
    if (breachedObj) {
      handleMeteorShieldBreach(breachedObj);
    } else {
      meteorEntities.forEach(m => {
        const cx = m.x * w + Math.sin(m.wobble * 22) * 7;
        const cy = m.y * h;
        const rad = m.r * h;

        mCtx.save();
        // Warm glowing comet tail
        mCtx.fillStyle = 'rgba(224, 159, 90, 0.34)';
        mCtx.beginPath(); mCtx.moveTo(cx - rad * 0.72, cy); mCtx.lineTo(cx, cy - rad * 1.8); mCtx.lineTo(cx + rad * 0.72, cy); mCtx.closePath(); mCtx.fill();

        // Asteroid rock body + craters
        mCtx.fillStyle = '#9C7E68'; mCtx.strokeStyle = '#F5EFE2'; mCtx.lineWidth = 3;
        mCtx.beginPath(); mCtx.arc(cx, cy, rad, 0, Math.PI * 2); mCtx.fill(); mCtx.stroke();
        mCtx.fillStyle = 'rgba(72, 54, 42, 0.25)';
        mCtx.beginPath(); mCtx.arc(cx - rad * 0.38, cy - rad * 0.28, rad * 0.18, 0, Math.PI * 2); mCtx.fill();
        mCtx.beginPath(); mCtx.arc(cx + rad * 0.36, cy + rad * 0.32, rad * 0.14, 0, Math.PI * 2); mCtx.fill();

        // Crisp Fredoka label
        mCtx.fillStyle = '#FFFFFF';
        mCtx.font = `700 ${Math.round(rad * 0.86)}px Fredoka, ui-rounded, sans-serif`;
        mCtx.textAlign = 'center'; mCtx.textBaseline = 'middle';
        mCtx.fillText(m.label, cx, cy + 1);
        mCtx.restore();
      });
    }
  }

  // Lasers
  meteorLasers = meteorLasers.filter(l => l.life > 0);
  meteorLasers.forEach(l => {
    l.life -= dt * 3.8;
    mCtx.save();
    mCtx.globalAlpha = Math.max(0, l.life);
    mCtx.strokeStyle = l.color; mCtx.lineWidth = 7; mCtx.lineCap = 'round';
    mCtx.beginPath(); mCtx.moveTo(l.x1 * w, l.y1 * h); mCtx.lineTo(l.x2 * w, l.y2 * h); mCtx.stroke();
    mCtx.restore();
  });

  // Star explosion particles
  meteorParticles = meteorParticles.filter(p => p.life > 0);
  meteorParticles.forEach(p => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.8;
    mCtx.save();
    mCtx.globalAlpha = Math.max(0, p.life);
    mCtx.fillStyle = p.color;
    mCtx.beginPath(); mCtx.arc(p.x * w, p.y * h, 5, 0, Math.PI * 2); mCtx.fill();
    mCtx.restore();
  });

  // Child's custom upgraded rocket guarding at bottom center!
  drawCustomRocket(mCtx, w * 0.5, h * 0.86 + Math.sin(meteorTime * 3) * 2.5, Math.min(1.0, w / 480), 0.50, meteorTime);
  mCtx.restore();
}

document.querySelectorAll('.mmode-btn').forEach(b => b.addEventListener('click', () => { sfx.pop(); setMeteorMode(b.dataset.mmode); }));
document.getElementById('meteor-speak-btn').addEventListener('click', () => {
  if (meteorGameState !== 'playing') { sfx.pop(); return; }
  speak(meteorPromptSpoken);
});
document.getElementById('meteor-start-btn').addEventListener('click', () => { sfx.pop(); startMeteorGame(); });
document.getElementById('meteor-retry-btn').addEventListener('click', () => { sfx.pop(); startMeteorGame(); });
document.getElementById('meteor-restart-btn').addEventListener('click', () => {
  sfx.pop();
  if (meteorGameState === 'playing' && activeTab === 'meteor') spawnMeteorWave(true);
  else startMeteorGame();
});
document.getElementById('meteor-next-wave-btn').addEventListener('click', () => {
  sfx.pop();
  meteorWaveHits = 0;
  meteorLives = Math.min(3, meteorLives + 1); // Bonus +1 heart for clearing a wave!
  meteorGameState = 'playing';
  syncMeteorOverlays();
  spawnMeteorWave(true);
});
