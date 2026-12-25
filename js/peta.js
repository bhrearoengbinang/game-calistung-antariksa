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

  if (lvInfo.next) {
    const span = lvInfo.next.minStars - lvInfo.cur.minStars;
    const prog = Math.max(0, state.stars - lvInfo.cur.minStars);
    const pct = Math.min(100, Math.round((prog / span) * 100));
    document.getElementById('peta-xp-text').textContent = `⭐ ${state.stars} / ${lvInfo.next.minStars}`;
    document.getElementById('peta-xp-bar').style.width = `${pct}%`;
  } else {
    document.getElementById('peta-xp-text').textContent = `⭐ ${state.stars} MAX!`;
    document.getElementById('peta-xp-bar').style.width = '100%';
  }

  // Animated SVG Treasure Chest Box
  const cBtn = document.getElementById('peta-open-chest-btn');
  const cLbl = document.getElementById('peta-chest-label');
  const cIcon = document.getElementById('peta-chest-icon');
  const cPips = document.getElementById('peta-chest-pips');
  if (state.chestsReady > 0) {
    cBtn.style.background = 'rgba(230, 197, 103, 0.40)';
    cBtn.style.borderColor = '#C9A94E';
    cIcon.classList.add('anim-chest');
    cLbl.textContent = `Buka ${state.chestsReady} Peti!`;
    if (cPips) cPips.textContent = '✨ 🎁 ✨';
  } else {
    const curStars = Math.min(2, Math.max(0, state.chestStarCounter || 0));
    cBtn.style.background = 'var(--background)';
    cBtn.style.borderColor = 'var(--border)';
    cIcon.classList.remove('anim-chest');
    cLbl.textContent = 'Peti Hadiah';
    if (cPips) cPips.textContent = makeIconPips(curStars, 3, '⭐', '○');
  }

  // World Map 5 Planets (Illustrated SVG Medallions!)
  const curIdx = state.planetIdx % PLANETS.length;
  document.getElementById('peta-planet-progress').textContent = `Planet ${curIdx + 1} / ${PLANETS.length}`;
  const grid = document.getElementById('world-map-grid');
  grid.innerHTML = '';
  PLANETS.forEach((pl, idx) => {
    const isCurrent = idx === curIdx;
    const isReached = idx <= (state.maxPlanetReached || 0) || idx <= curIdx;
    const card = document.createElement('div');
    card.className = 'relative rounded-2xl border-2 p-2.5 flex flex-col items-center justify-between gap-1 text-center transition';
    if (isCurrent) {
      card.style.borderColor = '#5D90B5';
      card.style.background = 'rgba(111, 163, 199, 0.18)';
    } else if (isReached) {
      card.style.borderColor = '#5B8C68';
      card.style.background = 'rgba(126, 168, 134, 0.14)';
    } else {
      card.style.borderColor = 'var(--border)';
      card.style.opacity = '0.58';
    }
    const planetVisual = isReached
      ? `<div class="${isCurrent ? 'anim-float' : ''}">${PLANET_SVGS[idx]}</div>`
      : `<div class="w-14 h-14 rounded-full border-2 border-dashed border-[var(--border)] flex items-center justify-center text-2xl bg-[var(--background)]">🔒</div>`;
    const stepsDone = Math.min(10, Number((state.exploredSteps || {})[pl.id]) || 0);
    card.innerHTML = `
      ${isCurrent ? '<span class="absolute -top-2.5 right-2 px-1.5 py-0.5 rounded-lg text-[11px] font-bold text-white shadow-sm" style="background:#5D90B5;">🚀</span>' : ''}
      ${planetVisual}
      <div class="text-xs font-bold leading-tight">${isReached ? pl.short : `Planet ${idx + 1}`}</div>
      <div class="text-[11px] font-bold">${isReached ? `🚶 ${stepsDone}/10` : PLANET_REWARD_ICONS[idx]}</div>
    `;
    if (isReached) {
      card.style.cursor = 'pointer';
      card.title = `Ketuk untuk jelajahi ${pl.short}`;
      card.addEventListener('click', () => {
        if (typeof openJelajahPlanet === 'function') openJelajahPlanet(idx);
      });
    }
    grid.appendChild(card);
  });

  // Visual-First Main Quest Board
  const curPlanet = PLANETS[curIdx];
  const nextPlanet = PLANETS[(curIdx + 1) % PLANETS.length];
  document.getElementById('quest-board-title').textContent = `Misi ${curPlanet.short}`;
  document.getElementById('quest-board-sub').innerHTML = `🚀 Menuju <strong>${nextPlanet.short}</strong>`;

  const tier1Done = ['roket','planet','kucing','ufo'].filter(k => state.completedSheets.includes(k)).length;
  const paintPct = Math.min(100, Math.round((tier1Done / 4) * 100));
  const paintDone = tier1Done >= 4;
  document.getElementById('quest-paint-badge').textContent = paintDone ? '✅' : `${tier1Done} / 4`;
  document.getElementById('quest-paint-prog').textContent = makeIconPips(tier1Done, 4, '🎨', '○');
  document.getElementById('quest-paint-bar').style.width = `${paintPct}%`;
  document.getElementById('quest-paint-btn').textContent = paintDone ? '🎨 Gambar Rahasia →' : '🎨 Main Warnai →';

  const meteorTarget = 5;
  const meteorProg = Math.min(meteorTarget, state.stats.meteorHits);
  const meteorPct = Math.min(100, Math.round((meteorProg / meteorTarget) * 100));
  const meteorDone = state.stats.meteorHits >= meteorTarget;
  document.getElementById('quest-meteor-badge').textContent = meteorDone ? '✅' : `${meteorProg} / ${meteorTarget}`;
  document.getElementById('quest-meteor-prog').textContent = makeIconPips(meteorProg, meteorTarget, '☄️', '○');
  document.getElementById('quest-meteor-bar').style.width = `${meteorPct}%`;
  document.getElementById('quest-meteor-btn').textContent = meteorDone ? '☄️ Main Lagi →' : '☄️ Tembak Meteor →';

  const fuel = Math.min(5, state.mathFuel);
  const fuelPct = Math.min(100, Math.round((fuel / 5) * 100));
  const fuelDone = (state.maxPlanetReached || 0) > curIdx;
  document.getElementById('quest-fuel-badge').textContent = fuelDone ? '✅' : `${fuel} / 5`;
  document.getElementById('quest-fuel-title').textContent = `Ke ${nextPlanet.short}!`;
  document.getElementById('quest-fuel-prog').textContent = makeIconPips(fuel, 5, '⛽', '○');
  document.getElementById('quest-fuel-bar').style.width = `${fuelPct}%`;
  document.getElementById('quest-fuel-btn').textContent = fuel >= 4 ? `🚀 Terbang! →` : `🚀 Isi Bahan Bakar →`;

  const completedQuests = (paintDone ? 1 : 0) + (meteorDone ? 1 : 0) + (fuel >= 5 || fuelDone ? 1 : 0);
  document.getElementById('quest-board-summary').textContent = `${completedQuests} / 3 ✅`;
  document.getElementById('quest-board-bar').style.width = `${Math.round((completedQuests / 3) * 100)}%`;
}

// =========================================================================
// 8. SHARED VERIFIED ROCKET SPRITE RENDERER (SHOWS GARASI UPGRADES!)
// =========================================================================
function drawCustomRocket(ctx, x, y, scale, flameIntensity, animTime = 0, tilt = 0) {
  const bodyObj = ROCKET_BODIES.find(b => b.id === state.rocketBody) || ROCKET_BODIES[0];
  const petObj = PET_SPECIES.find(p => p.id === state.petSpecies) || PET_SPECIES[0];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Flame (Orange / Blue Plasma / Rainbow!)
  if (flameIntensity > 0) {
    const fl = 18 + flameIntensity * 28 + Math.sin(animTime * 28) * 6;
    if (state.rocketFlame === 'rainbow') {
      const cols = ['#D97766', '#E6C567', '#7EA886', '#6FA3C7'];
      cols.forEach((c, ci) => {
        ctx.beginPath();
        ctx.moveTo(-11 + ci * 2, 22);
        ctx.quadraticCurveTo(0, 22 + fl - ci * 5, 11 - ci * 2, 22);
        ctx.fillStyle = c; ctx.fill();
      });
    } else if (state.rocketFlame === 'galaxy') {
      const cols = ['#9B89B3', '#6FA3C7', '#E6C567'];
      cols.forEach((c, ci) => {
        ctx.beginPath();
        ctx.moveTo(-10 + ci * 2, 22);
        ctx.quadraticCurveTo(0, 22 + fl - ci * 4, 10 - ci * 2, 22);
        ctx.fillStyle = c; ctx.fill();
      });
    } else {
      const outer = state.rocketFlame === 'blue' ? '#5D90B5' : '#E09F5A';
      const inner = state.rocketFlame === 'blue' ? '#B8E0F5' : '#F7E08B';
      ctx.beginPath(); ctx.moveTo(-10, 22); ctx.quadraticCurveTo(0, 22 + fl, 10, 22); ctx.fillStyle = outer; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5, 22); ctx.quadraticCurveTo(0, 22 + fl * 0.65, 5, 22); ctx.fillStyle = inner; ctx.fill();
    }
  }

  // Wings (Classic / Turbo / Star)
  ctx.fillStyle = bodyObj.nose;
  ctx.strokeStyle = '#2B3240';
  ctx.lineWidth = 2.4;
  if (state.rocketWing === 'turbo') {
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-30, 18); ctx.lineTo(-24, 26); ctx.lineTo(-14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 2); ctx.lineTo(30, 18); ctx.lineTo(24, 26); ctx.lineTo(14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (state.rocketWing === 'star') {
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-28, 10); ctx.lineTo(-22, 16); ctx.lineTo(-28, 25); ctx.lineTo(-14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(28, 10); ctx.lineTo(22, 16); ctx.lineTo(28, 25); ctx.lineTo(14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(-26, 23); ctx.lineTo(-14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 6); ctx.lineTo(26, 23); ctx.lineTo(14, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Body
  ctx.fillStyle = bodyObj.hex;
  ctx.beginPath();
  ctx.moveTo(-14, -10); ctx.quadraticCurveTo(-14, -28, 0, -38); ctx.quadraticCurveTo(14, -28, 14, -10);
  ctx.lineTo(14, 22); ctx.lineTo(-14, 22); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Nose
  ctx.fillStyle = bodyObj.nose;
  ctx.beginPath();
  ctx.moveTo(-12, -16); ctx.quadraticCurveTo(-8, -30, 0, -38); ctx.quadraticCurveTo(8, -30, 12, -16);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Window with Pet Companion peeking inside!
  ctx.fillStyle = '#6FA3C7';
  ctx.beginPath(); ctx.arc(0, -1, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(petObj.emoji, 0, 0);

  // Gold Stripe
  ctx.fillStyle = '#E6C567';
  ctx.fillRect(-13, 12, 26, 5);
  ctx.restore();
}
