'use strict';
// =========================================================================
// 14. TAB 6 — GARASI ROKET, TEMAN ASTRONOT & 12 ACHIEVEMENTS
// =========================================================================
let activeGarasiCat = 'warna'; // 'warna' | 'sayap' | 'api' | 'aksesoris'

function garasiItemSVG(kind, item, size = 34) {
  if (kind === 'body') {
    const s = Math.round(size * 0.92);
    return `<div aria-hidden="true" style="width:${s}px;height:${s}px;border-radius:9999px;overflow:hidden;border:2.5px solid #2B3240;display:inline-flex;flex-direction:column;box-shadow:inset 0 2px 4px rgba(255,255,255,0.35),0 2px 5px rgba(43,50,64,0.14);pointer-events:none;flex-shrink:0">
      <div style="flex:1;background:${item.nose};border-bottom:1.5px solid rgba(43,50,64,0.35)"></div>
      <div style="flex:1;background:${item.hex}"></div>
    </div>`;
  }
  if (kind === 'wing') {
    const safe = ['classic','turbo','star','crystal'].includes(item.id) ? item.id : 'classic';
    return `<img src="./assets/garasi/wing_${safe}.png" alt="${item.name}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;
  }
  if (kind === 'flame') {
    const safe = ['orange','blue','rainbow','galaxy'].includes(item.id) ? item.id : 'orange';
    return `<img src="./assets/garasi/flame_${safe}.png" alt="${item.name}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;
  }
  if (kind === 'acc') {
    if (['cap','glasses','star','crown','helmet'].includes(item.id)) {
      return `<img src="./assets/garasi/acc_${item.id}.png" alt="${item.name}" width="${size}" height="${size}" style="width:${size}px;height:${size}px;object-fit:contain;display:inline-block;pointer-events:none" draggable="false" />`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="11" fill="#EFEAE1" stroke="#8B95A3" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="12" y1="12" x2="24" y2="24" stroke="#8B95A3" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  return '';
}

function drawGarasiRocket() {
  const c = document.getElementById('garasi-rocket-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  drawCustomRocket(ctx, 80, 68, 1.38, 0.75, performance.now() / 1000);
}

function setGarasiCategory(cat) {
  activeGarasiCat = ['warna', 'sayap', 'api', 'aksesoris'].includes(cat) ? cat : 'warna';
  document.querySelectorAll('.garasi-cat-btn').forEach(btn => {
    const active = btn.dataset.gcat === activeGarasiCat;
    btn.style.background = active ? 'rgba(93, 144, 181, 0.24)' : 'var(--card)';
    btn.style.borderColor = active ? '#5D90B5' : 'var(--border)';
    btn.style.color = active ? '#294C66' : 'var(--foreground)';
  });
  document.querySelectorAll('.garasi-cat-panel').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== `garasi-panel-${activeGarasiCat}`);
  });
}

function renderGarasi() {
  document.getElementById('garasi-coins-label').textContent = String(state.coins);
  const pet = PET_SPECIES.find(p => p.id === state.petSpecies) || PET_SPECIES[0];
  const acc = PET_ACCESSORIES.find(a => a.id === state.petAccessory) || PET_ACCESSORIES[0];
  const garasiPetPrev = document.getElementById('garasi-pet-preview');
  if (garasiPetPrev) garasiPetPrev.innerHTML = renderPetWithAccessorySVG(pet.id, acc.id, 78);
  const garasiAccEl = document.getElementById('garasi-pet-acc-preview');
  if (garasiAccEl) garasiAccEl.textContent = '';
  document.getElementById('garasi-pet-name').textContent = pet.name;

  // Pet species picker (free switch anytime, SVG so Huawei renders cleanly!)
  const spBar = document.getElementById('pet-species-bar');
  spBar.innerHTML = '';
  PET_SPECIES.forEach(sp => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'p-1 rounded-xl border-2 flex items-center justify-center transition hover:opacity-90 active:scale-95';
    b.style.borderColor = state.petSpecies === sp.id ? '#5D90B5' : 'var(--border)';
    b.style.background = state.petSpecies === sp.id ? 'rgba(111,163,199,0.22)' : 'var(--card)';
    b.innerHTML = renderPetWithAccessorySVG(sp.id, 'none', 30);
    b.title = sp.name;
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
    card.className = 'rounded-xl border-2 p-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer';
    card.style.minHeight = '78px';
    card.style.borderColor = equipped ? '#5B8C68' : 'var(--border)';
    card.style.background = equipped ? 'rgba(126, 168, 134, 0.16)' : 'var(--background)';
    card.innerHTML = `${visualHTML}<span class="text-xs font-bold leading-tight">${name}</span>`;
    card.addEventListener('click', onAction);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full py-1.5 px-1.5 rounded-xl border text-[11px] font-extrabold flex items-center justify-center gap-1 transition active:scale-95 hover:opacity-90';
    if (equipped) {
      btn.innerHTML = `<span class="inline-flex items-center gap-1 justify-center">${uiIcon('check', 13)}<span>Dipakai</span></span>`;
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
      btn.innerHTML = canBuy
        ? `<span>Beli · ${cost}</span>${coinSVG(13)}`
        : `<span class="inline-flex items-center gap-0.5">${uiIcon('lock', 12)}${cost}</span>${coinSVG(13)}`;
      btn.style.borderColor = canBuy ? '#C9A94E' : 'var(--border)';
      btn.style.background = canBuy ? 'rgba(230, 197, 103, 0.34)' : 'var(--card)';
      btn.style.color = canBuy ? '#5C440F' : 'var(--muted-foreground)';
    }
    btn.addEventListener('click', onAction);
    wrap.append(card, btn);
    return wrap;
  }

  // 1. Warna Badan Roket
  const bGrid = document.getElementById('upg-body-grid');
  bGrid.innerHTML = '';
  ROCKET_BODIES.forEach(item => {
    const owned = state.unlockAll || state.ownedBodies.includes(item.id);
    const equipped = state.rocketBody === item.id;
    bGrid.appendChild(makeGarasiItemCard({
      visualHTML: garasiItemSVG('body', item, 38),
      name: item.name,
      cost: item.cost,
      owned,
      equipped,
      onAction: () => {
        if (!owned) {
          if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} Koin untuk membeli warna ${item.name}!`); return; }
          state.coins -= item.cost; state.ownedBodies.push(item.id); sfx.chest();
          showToast(`Warna Roket ${item.name} berhasil dibeli & dipasang!`);
          speak(`Selamat, mendapatkan cat ${item.name}!`, { excited: true });
        } else sfx.pop();
        state.rocketBody = item.id; saveState(); renderGarasi(); drawGarasiRocket();
      }
    }));
  });

  // 2. Jenis Sayap
  const wGrid = document.getElementById('upg-wing-grid');
  if (wGrid) {
    wGrid.innerHTML = '';
    ROCKET_WINGS.forEach(item => {
      const owned = state.unlockAll || state.ownedWings.includes(item.id);
      const equipped = state.rocketWing === item.id;
      wGrid.appendChild(makeGarasiItemCard({
        visualHTML: garasiItemSVG('wing', item, 38),
        name: item.name,
        cost: item.cost,
        owned,
        equipped,
        onAction: () => {
          if (!owned) {
            if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} Koin untuk membuka ${item.name}!`); return; }
            state.coins -= item.cost; state.ownedWings.push(item.id); sfx.chest();
            showToast(`${item.name} terpasang di roketmu!`);
            speak(`Selamat, mendapatkan ${item.name}!`, { excited: true });
          } else sfx.pop();
          state.rocketWing = item.id; saveState(); renderGarasi(); drawGarasiRocket();
        }
      }));
    });
  }

  // 3. Api Roket
  const fGrid = document.getElementById('upg-flame-grid');
  if (fGrid) {
    fGrid.innerHTML = '';
    ROCKET_FLAMES.forEach(item => {
      const owned = state.unlockAll || state.ownedFlames.includes(item.id);
      const equipped = state.rocketFlame === item.id;
      fGrid.appendChild(makeGarasiItemCard({
        visualHTML: garasiItemSVG('flame', item, 38),
        name: item.name,
        cost: item.cost,
        owned,
        equipped,
        onAction: () => {
          if (!owned) {
            if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} Koin untuk membuka ${item.name}!`); return; }
            state.coins -= item.cost; state.ownedFlames.push(item.id); sfx.chest();
            showToast(`${item.name} terpasang di roketmu!`);
            speak(`Selamat, mendapatkan ${item.name}!`, { excited: true });
          } else sfx.pop();
          state.rocketFlame = item.id; saveState(); renderGarasi(); drawGarasiRocket();
        }
      }));
    });
  }

  // 4. Aksesoris Teman
  const aGrid = document.getElementById('upg-pet-acc-grid');
  aGrid.innerHTML = '';
  PET_ACCESSORIES.forEach(item => {
    const owned = state.unlockAll || state.ownedPetAccs.includes(item.id);
    const equipped = state.petAccessory === item.id;
    aGrid.appendChild(makeGarasiItemCard({
      visualHTML: garasiItemSVG('acc', item, 38),
      name: item.name,
      cost: item.cost,
      owned,
      equipped,
      onAction: () => {
        if (!owned) {
          if (state.coins < item.cost) { sfx.softNo(); showToast(`Butuh ${item.cost} Koin untuk membeli ${item.name}!`); return; }
          state.coins -= item.cost; state.ownedPetAccs.push(item.id); sfx.chest();
          showToast(`Aksesoris ${item.name} terpasang di temanmu!`);
          speak(`Selamat, mendapatkan ${item.name}!`, { excited: true });
        } else sfx.pop();
        state.petAccessory = item.id; saveState(); renderGarasi();
      }
    }));
  });

  setGarasiCategory(activeGarasiCat);
  drawGarasiRocket();
}

const BADGE_ICON_MAP = {
  first_paint:   { src: './assets/ui/misi_warnai.png' },
  four_paint:    { src: './assets/ui/badge_seniman.png',    fallback: './assets/stickers/planet.png' },
  color_col:     { src: './assets/ui/badge_cat_air.png',    fallback: './assets/stickers/rainbow.png' },
  all_skills:    { src: './assets/ui/badge_kuas_ajaib.png', fallback: './assets/ui/ui_brush.png' },
  writer_3:      { src: './assets/ui/badge_penulis.png',    fallback: './assets/ui/ui_abc.png' },
  writer_10:     { src: './assets/ui/ui_book.png' },
  meteor_5:      { src: './assets/ui/misi_meteor.png' },
  meteor_combo:  { src: './assets/ui/badge_kombo.png',      fallback: './assets/ui/ui_comet.png' },
  math_5:        { src: './assets/ui/ui_123.png' },
  planet_ocean:  { src: './assets/stickers/seamonster.png' },
  planet_war:    { src: './assets/stickers/fighter.png' },
  planet_crys:   { src: './assets/stickers/crystal.png' },
  bridge_5:      { src: './assets/ui/ui_bridge.png' },
  scale_5:       { src: './assets/ui/ui_scale.png' },
  puzzle_3:      { src: './assets/ui/misi_puzzle.png' },
  planet_nebula: { src: './assets/ui/badge_penakluk.png',   fallback: './assets/stickers/rainbowplanet.png' }
};

function renderBadgeIcon(badgeId, done) {
  if (!done) return uiIcon('lock', 42);
  const entry = BADGE_ICON_MAP[badgeId];
  if (!entry) return uiIcon('medal', 42);
  const onErr = entry.fallback ? ` onerror="this.onerror=null;this.src='${entry.fallback}';"` : '';
  return `<img src="${entry.src}" alt="" class="w-11 h-11 object-contain select-none pointer-events-none"${onErr} />`;
}

function renderAchievements() {
  const grid = document.getElementById('achievements-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const pill = document.getElementById('badge-progress-pill');
  if (pill) pill.textContent = `${state.unlockedBadges.length} / ${ACHIEVEMENTS.length}`;
  ACHIEVEMENTS.forEach((a) => {
    const done = state.unlockedBadges.includes(a.id);
    const card = document.createElement('div');
    card.className = 'rounded-2xl border-2 p-3 flex flex-col items-center text-center gap-1.5 transition';
    card.style.borderColor = done ? '#C9A94E' : 'var(--border)';
    card.style.background = done ? 'rgba(242, 201, 76, 0.16)' : 'rgba(255,255,255,0.55)';
    card.style.opacity = done ? '1' : '0.68';
    card.innerHTML = `
      <div class="w-12 h-12 flex items-center justify-center">${renderBadgeIcon(a.id, done)}</div>
      <div class="text-xs font-extrabold leading-tight">${a.title}</div>
      <div class="text-[10px] text-[var(--muted-foreground)] leading-snug">${a.desc}</div>
    `;
    grid.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.garasi-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.pop();
      setGarasiCategory(btn.dataset.gcat);
    });
  });
});
