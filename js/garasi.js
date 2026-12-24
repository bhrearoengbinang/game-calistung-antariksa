'use strict';
// =========================================================================
// 14. TAB 6 — GARASI ROKET, TEMAN ASTRONOT & 12 ACHIEVEMENTS
// =========================================================================
function drawGarasiRocket() {
  const c = document.getElementById('garasi-rocket-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  drawCustomRocket(ctx, 80, 74, 1.55, 0.75, performance.now() / 1000);
}

function renderGarasi() {
  document.getElementById('garasi-coins-label').textContent = String(state.coins);
  const pet = PET_SPECIES.find(p => p.id === state.petSpecies) || PET_SPECIES[0];
  const acc = PET_ACCESSORIES.find(a => a.id === state.petAccessory) || PET_ACCESSORIES[0];
  document.getElementById('garasi-pet-preview').textContent = pet.emoji;
  const garasiAccEl = document.getElementById('garasi-pet-acc-preview');
  garasiAccEl.textContent = acc.emoji;
  if (typeof applyPetAccessoryPosition === 'function') applyPetAccessoryPosition(garasiAccEl, acc.id, pet.id, 'garasi');
  document.getElementById('garasi-pet-name').textContent = pet.name;

  // Pet species picker (free switch anytime!)
  const spBar = document.getElementById('pet-species-bar'); spBar.innerHTML = '';
  PET_SPECIES.forEach(sp => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'px-2 py-1 rounded-lg border text-sm transition';
    b.style.borderColor = state.petSpecies === sp.id ? '#6FA3C7' : 'var(--border)';
    b.style.background = state.petSpecies === sp.id ? 'rgba(111,163,199,0.22)' : '';
    b.textContent = sp.emoji; b.title = sp.name;
    b.addEventListener('click', () => {
      state.petSpecies = sp.id; saveState(); renderGarasi(); drawGarasiRocket(); sfx.pop();
      speak(`Sekarang ${sp.name} menemanimu bertualang!`);
    });
    spBar.appendChild(b);
  });

  // Helper: render an item preview card + a separate Buy/Equip button box below it
  function makeGarasiItemCard({ visualHTML, name, cost, owned, equipped, onAction }) {
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col gap-1.5';

    const card = document.createElement('div');
    card.className = 'rounded-xl border p-2 flex flex-col items-center justify-center gap-1 text-center min-h-[60px] transition';
    card.style.borderColor = equipped ? '#5B8C68' : 'var(--border)';
    card.style.background = equipped ? 'rgba(126, 168, 134, 0.16)' : 'var(--background)';
    card.innerHTML = `${visualHTML}<span class="text-[11px] font-bold leading-tight">${name}</span>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full py-1.5 px-1.5 rounded-xl border text-[11px] font-extrabold transition active:scale-95 hover:opacity-90';
    if (equipped) {
      btn.textContent = '✓ Dipakai';
      btn.style.borderColor = '#5B8C68';
      btn.style.background = 'rgba(126, 168, 134, 0.24)';
      btn.style.color = '#2E5438';
    } else if (owned) {
      btn.textContent = 'Pakai';
      btn.style.borderColor = '#5D90B5';
      btn.style.background = 'rgba(111, 163, 199, 0.18)';
      btn.style.color = '#294C66';
    } else {
      const canBuy = state.coins >= cost;
      btn.textContent = canBuy ? `Beli · ${cost} 🪙` : `🔒 ${cost} 🪙`;
      btn.style.borderColor = canBuy ? '#C9A94E' : 'var(--border)';
      btn.style.background = canBuy ? 'rgba(230, 197, 103, 0.34)' : 'var(--card)';
      btn.style.color = canBuy ? '#5C440F' : 'var(--muted-foreground)';
    }
    btn.addEventListener('click', onAction);
    wrap.append(card, btn);
    return wrap;
  }

  // Rocket body colors
  const bGrid = document.getElementById('upg-body-grid'); bGrid.innerHTML = '';
  ROCKET_BODIES.forEach(item => {
    const owned = state.unlockAll || state.ownedBodies.includes(item.id);
    const equipped = state.rocketBody === item.id;
    bGrid.appendChild(makeGarasiItemCard({
      visualHTML: `<span class="w-6 h-6 rounded-full border border-stone-400 shrink-0" style="background:${item.nose}"></span>`,
      name: item.name,
      cost: item.cost,
      owned,
      equipped,
      onAction: () => {
        if (!owned) {
          if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} 🪙 Koin untuk membeli cat ${item.name}!`); return; }
          state.coins -= item.cost; state.ownedBodies.push(item.id); sfx.chest();
          showToast(`🚀 Cat Roket ${item.name} berhasil dibeli & dipasang!`);
          speak(`Selamat, mendapatkan cat ${item.name}!`, { excited: true });
        } else sfx.pop();
        state.rocketBody = item.id; saveState(); renderGarasi(); drawGarasiRocket();
      }
    }));
  });

  // Wings & Flames
  const pGrid = document.getElementById('upg-parts-grid'); pGrid.innerHTML = '';
  [...ROCKET_WINGS.map(x => ({ ...x, kind: 'wing' })), ...ROCKET_FLAMES.map(x => ({ ...x, kind: 'flame' }))].forEach(item => {
    const ownedArr = item.kind === 'wing' ? state.ownedWings : state.ownedFlames;
    const owned = state.unlockAll || ownedArr.includes(item.id);
    const equipped = (item.kind === 'wing' ? state.rocketWing : state.rocketFlame) === item.id;
    pGrid.appendChild(makeGarasiItemCard({
      visualHTML: `<span class="text-lg leading-none">${item.icon}</span>`,
      name: item.name,
      cost: item.cost,
      owned,
      equipped,
      onAction: () => {
        if (!owned) {
          if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} 🪙 Koin untuk membuka ${item.name}!`); return; }
          state.coins -= item.cost; ownedArr.push(item.id); sfx.chest();
          showToast(`🚀 ${item.name} terpasang di roketmu!`);
          speak(`Selamat, mendapatkan ${item.name}!`, { excited: true });
        } else sfx.pop();
        if (item.kind === 'wing') state.rocketWing = item.id; else state.rocketFlame = item.id;
        saveState(); renderGarasi(); drawGarasiRocket();
      }
    }));
  });

  // Pet Accessories
  const aGrid = document.getElementById('upg-pet-acc-grid'); aGrid.innerHTML = '';
  PET_ACCESSORIES.forEach(item => {
    const owned = state.unlockAll || state.ownedPetAccs.includes(item.id);
    const equipped = state.petAccessory === item.id;
    aGrid.appendChild(makeGarasiItemCard({
      visualHTML: `<span class="text-lg leading-none">${item.emoji || '✨'}</span>`,
      name: item.name,
      cost: item.cost,
      owned,
      equipped,
      onAction: () => {
        if (!owned) {
          if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} 🪙 Koin untuk membeli ${item.name}!`); return; }
          state.coins -= item.cost; state.ownedPetAccs.push(item.id); sfx.chest();
          showToast(`🐾 Aksesoris ${item.name} terpasang di temanmu!`);
          speak(`Selamat, mendapatkan ${item.name}!`, { excited: true });
        } else sfx.pop();
        state.petAccessory = item.id; saveState(); renderGarasi();
      }
    }));
  });

  drawGarasiRocket();
}

function renderAchievements() {
  const grid = document.getElementById('achievements-grid'); grid.innerHTML = '';
  document.getElementById('badge-progress-pill').textContent = `${state.unlockedBadges.length} / ${ACHIEVEMENTS.length}`;
  ACHIEVEMENTS.forEach(a => {
    const done = state.unlockedBadges.includes(a.id);
    const card = document.createElement('div');
    card.className = 'rounded-2xl border p-2.5 flex flex-col items-center text-center gap-1 transition';
    card.style.borderColor = done ? '#7EA886' : 'var(--border)';
    card.style.background = done ? 'rgba(126, 168, 134, 0.16)' : '';
    card.style.opacity = done ? '1' : '0.52';
    card.innerHTML = `
      <div class="text-2xl leading-none">${done ? a.icon : '🔒'}</div>
      <div class="text-xs font-extrabold leading-tight">${a.title}</div>
      <div class="text-[10px] text-[var(--muted-foreground)] leading-snug">${a.desc}</div>
    `;
    grid.appendChild(card);
  });
}
