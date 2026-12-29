'use strict';
// =========================================================================
// 7. HALAMAN UTAMA (4 MISI UTAMA) & PETA 8 PLANET RINGKAS (DI JELAJAH)
// =========================================================================
function getReachedPlanetCount() {
  const curIdx = state.planetIdx % PLANETS.length;
  if (state.unlockAll) return PLANETS.length;
  return Math.min(PLANETS.length, Math.max(curIdx, state.maxPlanetReached || 0) + 1);
}

function renderWorldMapCompact(selectedIdx) {
  const curIdx = state.planetIdx % PLANETS.length;
  const activeIdx = typeof selectedIdx === 'number'
    ? (selectedIdx % PLANETS.length)
    : (typeof jelajahPlanetIdx === 'number' ? (jelajahPlanetIdx % PLANETS.length) : curIdx);
  const reachedCount = getReachedPlanetCount();

  const progEl = document.getElementById('peta-planet-progress');
  if (progEl) progEl.textContent = `${reachedCount} / ${PLANETS.length} Terbuka`;

  const grid = document.getElementById('world-map-grid');
  if (!grid) return;
  grid.innerHTML = '';

  PLANETS.forEach((pl, idx) => {
    const isSelected = idx === activeIdx;
    const isRocketHere = idx === curIdx;
    const isReached = idx <= (state.maxPlanetReached || 0) || idx <= curIdx || state.unlockAll;
    const stepsDone = Math.min(5, Number((state.exploredSteps || {})[pl.id]) || 0);
    const allDone = stepsDone >= 5;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'relative rounded-xl border-2 overflow-hidden flex flex-col text-center transition p-0 bg-[var(--card)]';
    if (isSelected) {
      card.style.borderColor = '#5D90B5';
      card.style.boxShadow = '0 0 0 2px rgba(93,144,181,0.30)';
      card.style.background = 'rgba(93,144,181,0.12)';
    } else if (allDone) {
      card.style.borderColor = '#C9A94E';
    } else if (isReached) {
      card.style.borderColor = '#7EA886';
    } else {
      card.style.borderColor = 'var(--border)';
      card.style.opacity = '0.72';
    }

    const bgFilter = isReached ? '' : 'filter:grayscale(0.9) brightness(0.68);';
    card.innerHTML = `
      <div style="position:relative;width:100%;height:26px;overflow:hidden;background:#223047;">
        <img src="./assets/jelajah/${pl.id}.jpg" alt="${pl.short}" style="width:100%;height:100%;object-fit:cover;display:block;${bgFilter}" draggable="false" />
        ${isRocketHere ? `<span style="position:absolute;top:2px;right:2px;line-height:1;">${stickerIcon('rocket', 13)}</span>` : ''}
        ${!isReached ? `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.28);">${uiIcon('lock', 12)}</span>` : ''}
      </div>
      <div style="width:100%;padding:3px 2px 4px;line-height:1.12;">
        <div style="font-size:10.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${pl.short}</div>
        <div style="font-size:9.5px;font-weight:700;margin-top:1px;color:${allDone ? '#8C6214' : isReached ? '#2E5438' : 'var(--muted-foreground)'};">
          ${!isReached ? `#${idx + 1}` : allDone ? '★ 5/5' : `${stepsDone}/5`}
        </div>
      </div>
    `;
    card.title = isReached ? `Jelajah ${pl.short} (${stepsDone}/5)` : `Planet ${idx + 1} belum terbuka`;
    card.addEventListener('click', () => {
      if (typeof openJelajahPlanet === 'function') openJelajahPlanet(idx);
    });
    grid.appendChild(card);
  });
}

function renderPetaMisi() {
  const curIdx = state.planetIdx % PLANETS.length;
  const curPlanet = PLANETS[curIdx];
  const nextPlanet = PLANETS[(curIdx + 1) % PLANETS.length];
  const reachedCount = getReachedPlanetCount();

  renderWorldMapCompact();

  const boardTitle = document.getElementById('quest-board-title');
  const boardSub = document.getElementById('quest-board-sub');
  if (boardTitle) boardTitle.textContent = `Planet ${curIdx + 1}: ${curPlanet.short}`;
  if (boardSub) boardSub.textContent = `→ ${nextPlanet.short}`;

  const tier1Done = ['roket','planet','kucing','ufo'].filter(k => state.completedSheets.includes(k)).length;
  const paintPct = Math.min(100, Math.round((tier1Done / 4) * 100));
  const paintDone = tier1Done >= 4;
  document.getElementById('quest-paint-badge').innerHTML = paintDone ? uiIcon('check', 13) : `${tier1Done}/4`;
  document.getElementById('quest-paint-bar').style.width = `${paintPct}%`;
  document.getElementById('quest-paint-btn').textContent = paintDone ? 'Gambar Baru →' : 'Main →';

  const meteorTarget = 5;
  const meteorProg = Math.min(meteorTarget, state.stats.meteorHits);
  const meteorPct = Math.min(100, Math.round((meteorProg / meteorTarget) * 100));
  const meteorDone = state.stats.meteorHits >= meteorTarget;
  document.getElementById('quest-meteor-badge').innerHTML = meteorDone ? uiIcon('check', 13) : `${meteorProg}/${meteorTarget}`;
  document.getElementById('quest-meteor-bar').style.width = `${meteorPct}%`;
  document.getElementById('quest-meteor-btn').textContent = 'Main →';

  const fuel = Math.min(5, state.mathFuel);
  const fuelPct = Math.min(100, Math.round((fuel / 5) * 100));
  const fuelDone = (state.maxPlanetReached || 0) > curIdx;
  const fuelSub = document.getElementById('quest-fuel-sub');
  if (fuelSub) fuelSub.textContent = `Ke ${nextPlanet.short}`;
  document.getElementById('quest-fuel-badge').innerHTML = fuelDone ? uiIcon('check', 13) : `${fuel}/5`;
  document.getElementById('quest-fuel-title').textContent = 'Hitung';
  document.getElementById('quest-fuel-bar').style.width = `${fuelPct}%`;
  document.getElementById('quest-fuel-btn').textContent = fuel >= 4 ? 'Terbang! →' : 'Main →';

  const jSteps = Math.min(5, Number((state.exploredSteps || {})[curPlanet.id]) || 0);
  const jDone = jSteps >= 5;
  const jSub = document.getElementById('quest-jelajah-sub');
  const jBadge = document.getElementById('quest-jelajah-badge');
  const jTitle = document.getElementById('quest-jelajah-title');
  const jBar = document.getElementById('quest-jelajah-bar');
  const jBtn = document.getElementById('quest-jelajah-btn');
  const jCard = document.getElementById('quest-card-jelajah');
  if (jSub) jSub.textContent = `Peta ${reachedCount}/8`;
  if (jBadge) jBadge.innerHTML = jDone ? uiIcon('check', 13) : `${jSteps}/5`;
  if (jTitle) jTitle.textContent = `Jelajah ${curPlanet.short}`;
  if (jBar) jBar.style.width = `${Math.round((jSteps / 5) * 100)}%`;
  if (jBtn) jBtn.textContent = jDone ? 'Peta & Baca →' : 'Jelajah →';
  if (jCard) {
    jCard.onclick = () => {
      if (typeof openJelajahPlanet === 'function') openJelajahPlanet(curIdx);
    };
  }

  const completedQuests = (paintDone ? 1 : 0) + (meteorDone ? 1 : 0) + (fuel >= 5 || fuelDone ? 1 : 0) + (jDone ? 1 : 0);
  document.getElementById('quest-board-summary').innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;"><span>Misi ${completedQuests}/4</span>${uiIcon('check', 12)}</span>`;
  const boardBar = document.getElementById('quest-board-bar');
  if (boardBar) boardBar.style.width = `${Math.round((completedQuests / 4) * 100)}%`;
}

// =========================================================================
// 8. SHARED VERIFIED ROCKET SPRITE RENDERER (SHOWS GARASI UPGRADES!)
// =========================================================================
const _rocketSpriteCache = {};
function _getRocketSprite(src) {
  if (_rocketSpriteCache[src]) return _rocketSpriteCache[src];
  const img = new Image();
  img.onload = () => {
    if (typeof drawGarasiRocket === 'function' && document.getElementById('garasi-rocket-canvas')) {
      drawGarasiRocket();
    }
  };
  img.src = src;
  _rocketSpriteCache[src] = img;
  return img;
}

// Preload Garasi sprites so rocket preview renders instantly
['classic', 'turbo', 'star', 'crystal'].forEach(id => _getRocketSprite(`./assets/garasi/wing_${id}.png`));
['orange', 'blue', 'rainbow', 'galaxy'].forEach(id => _getRocketSprite(`./assets/garasi/flame_${id}.png`));
['cat', 'robot', 'dragon'].forEach(id => _getRocketSprite(`./assets/garasi/pet_${id}.png`));

function drawCustomRocket(ctx, x, y, scale, flameIntensity, animTime = 0, tilt = 0) {
  const bodyObj = ROCKET_BODIES.find(b => b.id === state.rocketBody) || ROCKET_BODIES[0];
  const petObj = PET_SPECIES.find(p => p.id === state.petSpecies) || PET_SPECIES[0];
  const wingId = ['classic', 'turbo', 'star', 'crystal'].includes(state.rocketWing) ? state.rocketWing : 'classic';
  const flameId = ['orange', 'blue', 'rainbow', 'galaxy'].includes(state.rocketFlame) ? state.rocketFlame : 'orange';
  const petId = ['cat', 'robot', 'dragon'].includes(petObj.id) ? petObj.id : 'cat';

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // 1. Thruster Flame (Nano Banana sprite, animated flicker)
  if (flameIntensity > 0) {
    const flImg = _getRocketSprite(`./assets/garasi/flame_${flameId}.png`);
    const pulse = 1 + Math.sin(animTime * 22) * 0.09 + Math.cos(animTime * 15) * 0.04;
    const fw = 28 * (0.75 + flameIntensity * 0.35);
    const fh = 34 * (0.65 + flameIntensity * 0.55) * pulse;
    if (flImg.complete && flImg.naturalWidth > 0) {
      ctx.drawImage(flImg, -fw / 2, 22, fw, fh);
    } else {
      const fl = 18 + flameIntensity * 28 + Math.sin(animTime * 28) * 6;
      const outer = flameId === 'blue' ? '#5D90B5' : flameId === 'galaxy' ? '#9B89B3' : '#E09F5A';
      const inner = flameId === 'blue' ? '#B8E0F5' : '#F7E08B';
      ctx.beginPath(); ctx.moveTo(-10, 22); ctx.quadraticCurveTo(0, 22 + fl, 10, 22); ctx.fillStyle = outer; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5, 22); ctx.quadraticCurveTo(0, 22 + fl * 0.65, 5, 22); ctx.fillStyle = inner; ctx.fill();
    }
  }

  // 2. Wings (Nano Banana sprite behind fuselage — includes Sayap Kristal!)
  const wImg = _getRocketSprite(`./assets/garasi/wing_${wingId}.png`);
  if (wImg.complete && wImg.naturalWidth > 0) {
    const wingCfg = {
      classic: { w: 72, y: -14 },
      turbo:   { w: 74, y: -15 },
      star:    { w: 76, y: -16 },
      crystal: { w: 78, y: -18 }
    }[wingId];
    const ratio = wImg.naturalHeight / wImg.naturalWidth;
    const wh = wingCfg.w * ratio;
    ctx.drawImage(wImg, -wingCfg.w / 2, wingCfg.y, wingCfg.w, wh);
  } else {
    ctx.fillStyle = wingId === 'crystal' ? '#A7D8F5' : bodyObj.nose;
    ctx.strokeStyle = '#2B3240';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-28, 22); ctx.lineTo(-14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 4); ctx.lineTo(28, 22); ctx.lineTo(14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // 3. Bottom Thruster Nozzle Bell
  const nzGrad = ctx.createLinearGradient(-10, 0, 10, 0);
  nzGrad.addColorStop(0, '#445066');
  nzGrad.addColorStop(0.5, '#7E8BA3');
  nzGrad.addColorStop(1, '#364152');
  ctx.fillStyle = nzGrad;
  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, 19);
  ctx.lineTo(-12, 26);
  ctx.lineTo(12, 26);
  ctx.lineTo(9, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Sleek Shaded Rocket Fuselage
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-15, -6);
  ctx.quadraticCurveTo(-15, -28, 0, -40);
  ctx.quadraticCurveTo(15, -28, 15, -6);
  ctx.quadraticCurveTo(15, 16, 12, 21);
  ctx.lineTo(-12, 21);
  ctx.quadraticCurveTo(-15, 16, -15, -6);
  ctx.closePath();
  ctx.fillStyle = bodyObj.hex;
  ctx.fill();

  // Clip interior details to fuselage
  ctx.clip();
  // Soft left specular highlight & right shadow
  const shadeGrad = ctx.createLinearGradient(-15, 0, 15, 0);
  shadeGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
  shadeGrad.addColorStop(0.35, 'rgba(255,255,255,0.08)');
  shadeGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
  shadeGrad.addColorStop(1, 'rgba(20,28,44,0.28)');
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(-16, -42, 32, 66);

  // Nosecone
  ctx.fillStyle = bodyObj.nose;
  ctx.beginPath();
  ctx.moveTo(-16, -17);
  ctx.quadraticCurveTo(0, -13, 16, -17);
  ctx.lineTo(16, -42);
  ctx.lineTo(-16, -42);
  ctx.closePath();
  ctx.fill();
  // Nosecone specular shine
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.ellipse(-5, -27, 3.2, 6.5, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Nose seam line
  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -17);
  ctx.quadraticCurveTo(0, -13, 16, -17);
  ctx.stroke();

  // Gold Band Stripe near base
  ctx.fillStyle = '#E6C567';
  ctx.fillRect(-16, 12.5, 32, 4.8);
  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-16, 12.5); ctx.lineTo(16, 12.5); ctx.moveTo(-16, 17.3); ctx.lineTo(16, 17.3); ctx.stroke();
  ctx.restore();

  // Crisp outer fuselage stroke
  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-15, -6);
  ctx.quadraticCurveTo(-15, -28, 0, -40);
  ctx.quadraticCurveTo(15, -28, 15, -6);
  ctx.quadraticCurveTo(15, 16, 12, 21);
  ctx.lineTo(-12, 21);
  ctx.quadraticCurveTo(-15, 16, -15, -6);
  ctx.closePath();
  ctx.stroke();

  // 5. Metallic Bevel Porthole Window + Real Nano Banana Pet Companion
  ctx.fillStyle = '#C9D3DF';
  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -1, 11.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.save();
  ctx.beginPath(); ctx.arc(0, -1, 8.8, 0, Math.PI * 2); ctx.clip();
  const winGrad = ctx.createRadialGradient(-2, -4, 1, 0, -1, 10);
  winGrad.addColorStop(0, '#9AD0F5');
  winGrad.addColorStop(1, '#31547A');
  ctx.fillStyle = winGrad;
  ctx.fillRect(-10, -11, 20, 20);

  const pImg = _getRocketSprite(`./assets/garasi/pet_${petId}.png`);
  if (pImg.complete && pImg.naturalWidth > 0) {
    // Frame the buddy head/face cleanly inside the porthole
    const pw = 21;
    const ph = pw * (pImg.naturalHeight / pImg.naturalWidth);
    ctx.drawImage(pImg, -pw / 2, -9.2, pw, ph);
  } else {
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(petObj.emoji, 0, 0);
  }
  // Subtle glass reflection arc
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, -1, 6.8, Math.PI * 1.12, Math.PI * 1.55); ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, -1, 8.8, 0, Math.PI * 2); ctx.stroke();

  ctx.restore();
}
