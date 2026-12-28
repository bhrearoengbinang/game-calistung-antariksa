'use strict';
// =========================================================================
// 7. TAB 1 — PETA MISI RENDERER (VISUAL-FIRST!)
// =========================================================================
function renderPetaMisi() {
  const pet = PET_SPECIES.find(p => p.id === state.petSpecies) || PET_SPECIES[0];
  const acc = PET_ACCESSORIES.find(a => a.id === state.petAccessory) || PET_ACCESSORIES[0];
  const lvInfo = getCurrentLevelInfo();
  const name = (state.childName || '').trim();

  const petaPetMain = document.getElementById('peta-pet-main');
  if (petaPetMain) petaPetMain.innerHTML = renderPetWithAccessorySVG(pet.id, acc.id, 78);
  const petaAccEl = document.getElementById('peta-pet-acc');
  if (petaAccEl) petaAccEl.textContent = '';
  document.getElementById('peta-captain-title').textContent = name ? `Kapten ${name}!` : 'Kapten Astronot!';
  document.getElementById('peta-rank-label').textContent = `Lv.${lvInfo.cur.lv} · ${lvInfo.cur.title}`;

  document.getElementById('peta-xp-text').innerHTML = lvInfo.next
    ? `<span style="display:inline-flex;align-items:center;gap:4px;">${uiIcon('star', 16)}<span>${state.stars} / ${lvInfo.next.minStars}</span></span>`
    : `<span style="display:inline-flex;align-items:center;gap:4px;">${uiIcon('star', 16)}<span>${state.stars} MAX!</span></span>`;
  document.getElementById('peta-xp-bar').style.width = lvInfo.next
    ? `${Math.min(100, Math.round((Math.max(0, state.stars - lvInfo.cur.minStars) / (lvInfo.next.minStars - lvInfo.cur.minStars)) * 100))}%`
    : '100%';

  // Animated Treasure Chest Box
  const cBtn = document.getElementById('peta-open-chest-btn');
  const cLbl = document.getElementById('peta-chest-label');
  const cIcon = document.getElementById('peta-chest-icon');
  const cPips = document.getElementById('peta-chest-pips');
  if (state.chestsReady > 0) {
    cBtn.style.background = 'rgba(230, 197, 103, 0.40)';
    cBtn.style.borderColor = '#C9A94E';
    cIcon.classList.add('anim-chest');
    cLbl.textContent = `Buka ${state.chestsReady} Peti!`;
    if (cPips) cPips.innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${uiIcon('sparkle', 14)}${uiIcon('chest', 16)}${uiIcon('sparkle', 14)}</span>`;
  } else {
    const curStars = Math.min(2, Math.max(0, state.chestStarCounter || 0));
    cBtn.style.background = 'var(--background)';
    cBtn.style.borderColor = 'var(--border)';
    cIcon.classList.remove('anim-chest');
    cLbl.textContent = 'Peti Hadiah';
    if (cPips) cPips.innerHTML = makeIconPips(curStars, 3, uiIcon('star', 14));
  }

  // World Map 8 Planets (Nano Banana Scenic Cards!)
  const curIdx = state.planetIdx % PLANETS.length;
  document.getElementById('peta-planet-progress').textContent = `Planet ${curIdx + 1} / ${PLANETS.length}`;
  const grid = document.getElementById('world-map-grid');
  grid.innerHTML = '';
  PLANETS.forEach((pl, idx) => {
    const isCurrent = idx === curIdx;
    const isReached = idx <= (state.maxPlanetReached || 0) || idx <= curIdx || state.unlockAll;
    const stepsDone = Math.min(5, Number((state.exploredSteps || {})[pl.id]) || 0);
    const allDone = stepsDone >= 5;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'relative rounded-2xl border-2 overflow-hidden flex flex-col text-left transition active:scale-[0.98] p-0 bg-[var(--card)]';
    if (isCurrent) {
      card.style.borderColor = '#5D90B5';
      card.style.boxShadow = '0 0 0 2px rgba(93,144,181,0.32), 0 4px 10px rgba(35,43,56,0.12)';
    } else if (allDone) {
      card.style.borderColor = '#C9A94E';
    } else if (isReached) {
      card.style.borderColor = '#5B8C68';
    } else {
      card.style.borderColor = 'var(--border)';
    }

    const bgFilter = isReached ? '' : 'filter: grayscale(0.85) blur(2px) brightness(0.72); transform: scale(1.06);';
    card.innerHTML = `
      <div class="relative w-full overflow-hidden" style="height:82px;background:#223047;">
        <img src="./assets/jelajah/${pl.id}.jpg" alt="${pl.short}" class="w-full h-full object-cover block" style="${bgFilter}" draggable="false" />
        ${isCurrent ? `<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold text-white shadow inline-flex items-center gap-1" style="background:#5D90B5;">${stickerIcon('rocket', 12)}Di Sini</span>` : ''}
        ${!isReached ? `<div class="absolute inset-0 flex items-center justify-center"><span class="w-9 h-9 rounded-full bg-white/95 border border-[var(--border)] flex items-center justify-center shadow">${uiIcon('lock', 18)}</span></div>` : ''}
        ${allDone ? `<span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold text-[#2B2208] shadow inline-flex items-center gap-1" style="background:#F2C94C;">${uiIcon('star', 11)}Selesai</span>` : ''}
      </div>
      <div class="w-full px-2.5 py-2 flex flex-col gap-1.5 bg-[var(--card)]">
        <div class="flex items-center justify-between gap-1">
          <span class="text-xs font-extrabold leading-tight truncate">${isReached ? pl.short : `Planet ${idx + 1}`}</span>
          <span class="text-[11px] font-bold px-1.5 py-0.5 rounded-lg border shrink-0 inline-flex items-center gap-1" style="border-color:${allDone ? '#C9A94E' : isReached ? '#5B8C68' : 'var(--border)'};background:${allDone ? 'rgba(242,201,76,0.22)' : isReached ? 'rgba(126,168,134,0.16)' : 'var(--background)'}">
            ${isReached ? `${uiIcon('footprint', 12)}${stepsDone}/5` : 'Terkunci'}
          </span>
        </div>
        ${isReached
          ? `<div class="w-full py-1 px-2 rounded-lg text-[10.5px] font-extrabold text-center inline-flex items-center justify-center gap-1" style="background:${allDone ? 'rgba(242,201,76,0.26)' : isCurrent ? '#5D90B5' : 'rgba(91,140,104,0.16)'};color:${isCurrent && !allDone ? '#FFFFFF' : allDone ? '#6E4C0E' : '#2E5438'}">${allDone ? `${uiIcon('star', 11)}Baca Lagi →` : `${uiIcon('book', 12)}Jelajah →`}</div>`
          : `<div class="w-full py-1 px-2 rounded-lg text-[10.5px] font-bold text-center text-[var(--muted-foreground)] bg-[var(--background)]">Terbuka nanti</div>`}
      </div>
    `;
    if (isReached) {
      card.style.cursor = 'pointer';
      card.title = `Ketuk untuk jelajahi ${pl.short}`;
      card.addEventListener('click', () => {
        if (typeof openJelajahPlanet === 'function') openJelajahPlanet(idx);
      });
    } else {
      card.style.cursor = 'default';
      card.disabled = true;
    }
    grid.appendChild(card);
  });

  // Visual-First Main Quest Board (4 Misi)
  const curPlanet = PLANETS[curIdx];
  const nextPlanet = PLANETS[(curIdx + 1) % PLANETS.length];
  document.getElementById('quest-board-title').textContent = `Misi ${curPlanet.short}`;
  document.getElementById('quest-board-sub').innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${stickerIcon('rocket', 14)}Menuju <strong>${nextPlanet.short}</strong></span>`;

  const tier1Done = ['roket','planet','kucing','ufo'].filter(k => state.completedSheets.includes(k)).length;
  const paintPct = Math.min(100, Math.round((tier1Done / 4) * 100));
  const paintDone = tier1Done >= 4;
  document.getElementById('quest-paint-badge').innerHTML = paintDone ? uiIcon('check', 15) : `${tier1Done} / 4`;
  document.getElementById('quest-paint-prog').innerHTML = makeIconPips(tier1Done, 4, uiIcon('sparkle', 15));
  document.getElementById('quest-paint-bar').style.width = `${paintPct}%`;
  document.getElementById('quest-paint-btn').textContent = paintDone ? 'Gambar Rahasia →' : 'Main Warnai →';

  const meteorTarget = 5;
  const meteorProg = Math.min(meteorTarget, state.stats.meteorHits);
  const meteorPct = Math.min(100, Math.round((meteorProg / meteorTarget) * 100));
  const meteorDone = state.stats.meteorHits >= meteorTarget;
  document.getElementById('quest-meteor-badge').innerHTML = meteorDone ? uiIcon('check', 15) : `${meteorProg} / ${meteorTarget}`;
  document.getElementById('quest-meteor-prog').innerHTML = makeIconPips(meteorProg, meteorTarget, uiIcon('comet', 15));
  document.getElementById('quest-meteor-bar').style.width = `${meteorPct}%`;
  document.getElementById('quest-meteor-btn').textContent = meteorDone ? 'Main Lagi →' : 'Tembak Meteor →';

  const fuel = Math.min(5, state.mathFuel);
  const fuelPct = Math.min(100, Math.round((fuel / 5) * 100));
  const fuelDone = (state.maxPlanetReached || 0) > curIdx;
  document.getElementById('quest-fuel-badge').innerHTML = fuelDone ? uiIcon('check', 15) : `${fuel} / 5`;
  document.getElementById('quest-fuel-title').textContent = `Ke ${nextPlanet.short}!`;
  document.getElementById('quest-fuel-prog').innerHTML = makeIconPips(fuel, 5, uiIcon('flame', 15));
  document.getElementById('quest-fuel-bar').style.width = `${fuelPct}%`;
  document.getElementById('quest-fuel-btn').textContent = fuel >= 4 ? 'Terbang! →' : 'Isi Bahan Bakar →';

  const jSteps = Math.min(5, Number((state.exploredSteps || {})[curPlanet.id]) || 0);
  const jDone = jSteps >= 5;
  const jBadge = document.getElementById('quest-jelajah-badge');
  const jTitle = document.getElementById('quest-jelajah-title');
  const jProg = document.getElementById('quest-jelajah-prog');
  const jBar = document.getElementById('quest-jelajah-bar');
  const jBtn = document.getElementById('quest-jelajah-btn');
  if (jBadge) jBadge.innerHTML = jDone ? uiIcon('check', 15) : `${jSteps} / 5`;
  if (jTitle) jTitle.textContent = `Jelajah ${curPlanet.short}`;
  if (jProg) jProg.innerHTML = makeIconPips(jSteps, 5, uiIcon('footprint', 15));
  if (jBar) jBar.style.width = `${Math.round((jSteps / 5) * 100)}%`;
  if (jBtn) {
    jBtn.textContent = jDone ? 'Baca Lagi →' : `Jelajah ${curPlanet.short} →`;
    jBtn.onclick = () => {
      if (typeof openJelajahPlanet === 'function') openJelajahPlanet(curIdx);
    };
  }

  const completedQuests = (paintDone ? 1 : 0) + (meteorDone ? 1 : 0) + (fuel >= 5 || fuelDone ? 1 : 0) + (jDone ? 1 : 0);
  document.getElementById('quest-board-summary').innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;"><span>${completedQuests} / 4</span>${uiIcon('check', 14)}</span>`;
  document.getElementById('quest-board-bar').style.width = `${Math.round((completedQuests / 4) * 100)}%`;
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
