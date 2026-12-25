'use strict';
// =========================================================================
// 14. TAB 6 — GARASI ROKET, TEMAN ASTRONOT & 12 ACHIEVEMENTS
// =========================================================================
let activeGarasiCat = 'warna'; // 'warna' | 'sayap' | 'api' | 'aksesoris'

function garasiItemSVG(kind, item, size = 34) {
  if (kind === 'body') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 4 C13 10 11 18 11 26 L25 26 C25 18 23 10 18 4 Z" fill="${item.hex}" stroke="#333B48" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M18 4 C15.2 7.5 13.7 10.6 13 13.5 L23 13.5 C22.3 10.6 20.8 7.5 18 4 Z" fill="${item.nose}" stroke="#333B48" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="18" cy="20" r="3.2" fill="#A5C9E1" stroke="#333B48" stroke-width="1.8"/>
      <path d="M11 22 L6 28 L11 26 Z M25 22 L30 28 L25 26 Z" fill="${item.nose}" stroke="#333B48" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`;
  }
  if (kind === 'wing') {
    const id = item.id;
    if (id === 'turbo') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M16 10 L32 22 L28 30 L14 25 L16 10 Z" fill="#6FA3C7" stroke="#333B48" stroke-width="2" stroke-linejoin="round"/>
        <path d="M20 7 L14 18 L20 18 L15 29 L25 16 L19 16 Z" fill="#F2C94C" stroke="#8C6214" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>`;
    }
    if (id === 'star') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M12 10 L31 20 L27 30 L10 26 Z" fill="#9B89B3" stroke="#333B48" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="22,8 24,13 29,13.5 25,17 26,22 22,19 18,22 19,17 15,13.5 20,13" fill="#F2C94C" stroke="#8C6214" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>`;
    }
    if (id === 'crystal') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <polygon points="18,4 30,14 26,30 10,30 6,14" fill="#A5E0EB" stroke="#2E6B7B" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="18,4 24,16 18,30 12,16" fill="#E1F7FA" opacity="0.85"/>
        <line x1="6" y1="14" x2="30" y2="14" stroke="#2E6B7B" stroke-width="1.4"/>
      </svg>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M8 27 C8 14 18 7 30 9 C28 17 22 24 14 27 Z" fill="#DCEAF4" stroke="#333B48" stroke-width="2" stroke-linejoin="round"/>
      <path d="M11 23 C15 19 20 15 26 12" stroke="#5D90B5" stroke-width="2" stroke-linecap="round"/>
      <path d="M15 26 C18 23 22 20 26 18" stroke="#5D90B5" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  if (kind === 'flame') {
    const id = item.id;
    if (id === 'blue') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 4 C24 12 28 17 26 24 C24 29 21 32 18 32 C15 32 12 29 10 24 C8 17 12 12 18 4 Z" fill="#5D90B5" stroke="#2B4861" stroke-width="2"/>
        <path d="M18 11 C21 16 23 19 22 23 C21 26 19.5 28 18 28 C16.5 28 15 26 14 23 C13 19 15 16 18 11 Z" fill="#A5E5F5"/>
        <circle cx="18" cy="22" r="2.5" fill="#FFFFFF"/>
      </svg>`;
    }
    if (id === 'rainbow') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 4 C25 12 28 18 26 24 C24 29 21 32 18 32 C15 32 12 29 10 24 C8 18 11 12 18 4 Z" fill="#D97766" stroke="#333B48" stroke-width="2"/>
        <path d="M18 10 C22 16 24 20 22 25 C21 28 19.5 29 18 29 C16.5 29 15 28 14 25 C12 20 14 16 18 10 Z" fill="#E6C567"/>
        <path d="M18 16 C20 19 21 22 20 25 C19.5 27 18.8 27.5 18 27.5 C17.2 27.5 16.5 27 16 25 C15 22 16 19 18 16 Z" fill="#6FA3C7"/>
      </svg>`;
    }
    if (id === 'galaxy') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 4 C25 12 28 18 26 24 C24 29 21 32 18 32 C15 32 12 29 10 24 C8 18 11 12 18 4 Z" fill="#7D62A8" stroke="#333B48" stroke-width="2"/>
        <path d="M18 12 C21 16 23 20 21.5 24 C20.5 27 19.2 28 18 28 C16.8 28 15.5 27 14.5 24 C13 20 15 16 18 12 Z" fill="#C9B3EB"/>
        <circle cx="11" cy="11" r="1.8" fill="#F2C94C"/>
        <circle cx="26" cy="9" r="1.5" fill="#F2C94C"/>
        <circle cx="18" cy="21" r="2" fill="#FFFFFF"/>
      </svg>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M18 4 C24 12 28 18 26 24 C24 29 21 32 18 32 C15 32 12 29 10 24 C8 18 12 12 18 4 Z" fill="#E07A48" stroke="#7A3416" stroke-width="2"/>
      <path d="M18 12 C21 16 23 20 22 24 C21 27 19.5 28 18 28 C16.5 28 15 27 14 24 C13 20 15 16 18 12 Z" fill="#F5CC5F"/>
      <path d="M18 19 C19.5 21 20 23 19.5 25 C19 26.5 18.5 27 18 27 C17.5 27 17 26.5 16.5 25 C16 23 16.5 21 18 19 Z" fill="#FFF7DC"/>
    </svg>`;
  }
  if (kind === 'acc') {
    const id = item.id;
    if (id === 'cap') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M7 22 C7 12 13 8 19 8 C25 8 29 12 29 22 Z" fill="#5D90B5" stroke="#2B3240" stroke-width="2.1"/>
        <path d="M19 22 L33 22 C33 25 28 26 20 25 Z" fill="#467294" stroke="#2B3240" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="18" cy="8" r="2.2" fill="#E6C567" stroke="#2B3240" stroke-width="1.4"/>
      </svg>`;
    }
    if (id === 'glasses') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="4" y="13" width="12" height="10" rx="3" fill="#2B3240" stroke="#1F2430" stroke-width="2"/>
        <rect x="20" y="13" width="12" height="10" rx="3" fill="#2B3240" stroke="#1F2430" stroke-width="2"/>
        <path d="M16 17 L20 17" stroke="#2B3240" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="7" y1="16" x2="11" y2="16" stroke="#7CC4E0" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="23" y1="16" x2="27" y2="16" stroke="#7CC4E0" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    }
    if (id === 'star') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <polygon points="18,4 22,13 32,14 24.5,20.5 26.8,30 18,24.8 9.2,30 11.5,20.5 4,14 14,13" fill="#F2C94C" stroke="#8C6214" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
    }
    if (id === 'crown') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M5 26 L7 11 L14 18 L18 8 L22 18 L29 11 L31 26 Z" fill="#F2C94C" stroke="#8C6214" stroke-width="2.1" stroke-linejoin="round"/>
        <rect x="6" y="25" width="24" height="4" rx="1.5" fill="#E0A53A" stroke="#8C6214" stroke-width="1.6"/>
        <circle cx="18" cy="21" r="2" fill="#D97766"/>
      </svg>`;
    }
    if (id === 'helmet') {
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="19" r="12.5" fill="rgba(220,238,248,0.85)" stroke="#333B48" stroke-width="2.2"/>
        <path d="M10 20 C10 14 14 11 18 11 C22 11 26 14 26 20 Z" fill="#6FA3C7" stroke="#333B48" stroke-width="1.7"/>
        <path d="M12.5 16.5 C14 14.2 16 13.5 18 13.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="11" y="28" width="14" height="4" rx="2" fill="#D97766" stroke="#333B48" stroke-width="1.6"/>
      </svg>`;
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
  drawCustomRocket(ctx, 80, 74, 1.55, 0.75, performance.now() / 1000);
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
      btn.innerHTML = canBuy
        ? `<span>Beli · ${cost}</span>${coinSVG(13)}`
        : `<span>🔒 ${cost}</span>${coinSVG(13)}`;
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
          showToast(`🚀 Warna Roket ${item.name} berhasil dibeli & dipasang!`);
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
            showToast(`🚀 ${item.name} terpasang di roketmu!`);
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
            showToast(`🚀 ${item.name} terpasang di roketmu!`);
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

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.garasi-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.pop();
      setGarasiCategory(btn.dataset.gcat);
    });
  });
});
