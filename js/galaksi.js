'use strict';
// =========================================================================
// 13. TAB 5 — GALAKSIKU (DIORAMA + UNLOCKABLE PLANET BACKDROPS + 32 STICKERS)
// =========================================================================
const galaxyCanvas = document.getElementById('galaxy-canvas');
const gCtx = galaxyCanvas.getContext('2d');
const IMAGINATION_IDEAS = [
  'Coba buat adegan: Astronot bertemu Monster Laut di Danau Planet Biru!',
  'Coba buat adegan: Kucing Astronot menghindari Meteor saat mengejar Komet!',
  'Coba buat adegan: Rover Mars menanam Bendera Bulan bersama Robot Mini!',
  'Coba buat adegan: Naga Angkasa terbang melewati Pelangi & Planet Cincin!',
  'Coba buat adegan: Pesawat Tempur melindungi Bumi dari Batu Asteroid!'
];
let ideaIdx = 0;

const GALAXY_BGS = [
  { id: 'night',    label: 'Malam',  cost: 0,  top: '#222B3E', bottom: '#3A4B6B', star: 'rgba(255,244,210,0.75)' },
  { id: 'jungle',   label: 'Hutan',  cost: 0,  top: '#78A8C2', bottom: '#587E5E', star: 'rgba(246,230,150,0.55)', ground: '#4B7253' },
  { id: 'ocean',    label: 'Danau',  cost: 20, top: '#5D84A3', bottom: '#2B536E', star: 'rgba(220,242,255,0.45)', ground: '#376787' },
  { id: 'mars',     label: 'Mars',   cost: 25, top: '#784E4E', bottom: '#C6745D', star: 'rgba(255,235,215,0.45)', ground: '#A85745' },
  { id: 'twilight', label: 'Nebula', cost: 30, top: '#43506C', bottom: '#8E7B9C', star: 'rgba(255,248,225,0.65)' },
  { id: 'candy',    label: 'Permen', cost: 35, top: '#F4C2D0', bottom: '#E89EB4', star: 'rgba(255,250,245,0.75)', ground: '#D995A5' },
  { id: 'ice',      label: 'Salju',  cost: 40, top: '#4E7A9B', bottom: '#A8D2EB', star: 'rgba(255,255,255,0.85)', ground: '#DCEEF8' },
  { id: 'rainbow',  label: 'Istana', cost: 45, top: '#8BA9D0', bottom: '#EFEAE1', star: 'rgba(230,197,103,0.75)', ground: '#E6D6E8' },
  { id: 'paper',    label: 'Kertas', cost: 0,  top: '#F7F3EA', bottom: '#EFE9DC', star: 'rgba(111,163,199,0.32)' }
];
const BG_STARS = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 37 + 13) % 97) / 100, y: ((i * 53 + 7) % 68) / 100, r: 1.2 + (i % 3) * 0.9 }));

let galBg = 'night', galTool = 'draw', galColor = '#E6C567', activeStickerCat = 'craft';
let galStrokes = [], galStickers = [
  { uid: 1, id: 'rocket', x: 0.25, y: 0.56, size: 78 },
  { uid: 2, id: 'astronaut', x: 0.52, y: 0.52, size: 72 },
  { uid: 3, id: 'planet', x: 0.78, y: 0.28, size: 80 }
];
let nextStickerUid = 4, selectedStickerUid = null, galDrawing = false, galDraggingSticker = null, galCurrentStroke = null;

function resizeGalaxyCanvas() { if (ensureCanvasSize(galaxyCanvas, gCtx)) drawGalaxyCanvas(); }
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => resizeGalaxyCanvas()).observe(galaxyCanvas);

function renderGalBgBar() {
  const bar = document.getElementById('gal-bg-bar'); bar.innerHTML = '<span class="font-bold text-[var(--muted-foreground)] mr-0.5">Latar:</span>';
  GALAXY_BGS.forEach(bg => {
    const unlocked = state.unlockAll || bg.cost === 0 || (state.ownedBgs || []).includes(bg.id);
    const active = galBg === bg.id;
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'px-2 py-1 rounded-lg border border-[var(--border)] font-semibold whitespace-nowrap inline-flex items-center gap-1';
    b.style.background = active ? 'rgba(111,163,199,0.22)' : '';
    b.style.borderColor = active ? '#6FA3C7' : '';
    b.style.opacity = unlocked ? '1' : '0.72';
    b.innerHTML = unlocked ? bg.label : `<span class="inline-flex items-center gap-1 whitespace-nowrap">🔒 ${bg.label} ${coinSVG(11)}${bg.cost}</span>`;
    b.addEventListener('click', () => {
      if (!unlocked) {
        if (state.coins >= bg.cost) {
          state.coins -= bg.cost;
          state.ownedBgs = state.ownedBgs || ['night', 'jungle', 'paper'];
          if (!state.ownedBgs.includes(bg.id)) state.ownedBgs.push(bg.id);
          galBg = bg.id; saveState(); sfx.chest();
          renderGalBgBar(); drawGalaxyCanvas();
          showToast(`🌌 Latar ${bg.label} berhasil dibeli (${bg.cost} Koin)!`);
        } else {
          sfx.softNo(); showToast(`Butuh ${bg.cost} Koin untuk membeli latar ${bg.label}!`);
        }
        return;
      }
      galBg = bg.id; sfx.pop(); renderGalBgBar(); drawGalaxyCanvas();
    });
    bar.appendChild(b);
  });
}

function drawGalaxyCanvas(targetCtx = gCtx, W = null, H = null, showSelection = true) {
  let w = W, h = H;
  if (!W || !H) { const dims = ensureCanvasSize(galaxyCanvas, gCtx); if (!dims) return; w = dims.w; h = dims.h; }
  const theme = GALAXY_BGS.find(b => b.id === galBg) || GALAXY_BGS[0];
  const grad = targetCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, theme.top); grad.addColorStop(1, theme.bottom);
  targetCtx.fillStyle = grad; targetCtx.fillRect(0, 0, w, h);
  targetCtx.fillStyle = theme.star;
  BG_STARS.forEach(s => { targetCtx.beginPath(); targetCtx.arc(s.x * w, s.y * h, s.r * (w / 520), 0, Math.PI * 2); targetCtx.fill(); });
  if (theme.ground) {
    targetCtx.fillStyle = theme.ground; targetCtx.beginPath(); targetCtx.moveTo(0, h * 0.78);
    targetCtx.quadraticCurveTo(w * 0.5, h * 0.69, w, h * 0.78); targetCtx.lineTo(w, h); targetCtx.lineTo(0, h); targetCtx.closePath(); targetCtx.fill();
  }
  // Draw freehand strokes (supporting active Magic Brush Skills too!)
  galStrokes.forEach(st => {
    if (st.pts.length < 2) return;
    targetCtx.save(); targetCtx.lineCap = 'round'; targetCtx.lineJoin = 'round';
    if (st.skill === 'rainbow') {
      targetCtx.lineWidth = st.size * w;
      for (let i = 1; i < st.pts.length; i++) {
        targetCtx.strokeStyle = RAINBOW_PASTELS[Math.floor(i / 4) % RAINBOW_PASTELS.length];
        targetCtx.beginPath(); targetCtx.moveTo(st.pts[i - 1].x * w, st.pts[i - 1].y * h); targetCtx.lineTo(st.pts[i].x * w, st.pts[i].y * h); targetCtx.stroke();
      }
    } else {
      targetCtx.lineWidth = st.size * w; targetCtx.strokeStyle = st.color;
      if (st.skill === 'glow') { targetCtx.shadowColor = st.color; targetCtx.shadowBlur = 14; }
      targetCtx.beginPath(); targetCtx.moveTo(st.pts[0].x * w, st.pts[0].y * h);
      for (let i = 1; i < st.pts.length; i++) targetCtx.lineTo(st.pts[i].x * w, st.pts[i].y * h);
      targetCtx.stroke();
      if (st.skill === 'glitter') {
        targetCtx.fillStyle = '#FFF8DC';
        for (let i = 0; i < st.pts.length; i += 5) { targetCtx.beginPath(); targetCtx.arc(st.pts[i].x * w, st.pts[i].y * h, 2.5, 0, Math.PI * 2); targetCtx.fill(); }
      }
    }
    targetCtx.restore();
  });
  galStickers.forEach(st => {
    const px = st.x * w, py = st.y * h, sz = st.size * (w / 520);
    const img = stickerImgCache[st.id];
    let dw = sz, dh = sz;
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const aspect = img.naturalWidth / img.naturalHeight;
      if (aspect >= 1) dh = sz / aspect;
      else dw = sz * aspect;
      targetCtx.drawImage(img, px - dw / 2, py - dh / 2, dw, dh);
    }
    if (showSelection && st.uid === selectedStickerUid) {
      const bw = Math.max(46, dw + 14), bh = Math.max(46, dh + 14);
      const bx = px - bw / 2, by = py - bh / 2;
      targetCtx.save();
      targetCtx.strokeStyle = '#E6C567';
      targetCtx.lineWidth = 2.4;
      targetCtx.setLineDash([5, 4]);
      targetCtx.strokeRect(bx, by, bw, bh);
      targetCtx.setLineDash([]);

      const br = Math.max(11, Math.min(15, w * 0.024));
      const drawBadge = (cx, cy, bg, sym) => {
        targetCtx.beginPath(); targetCtx.arc(cx, cy, br, 0, Math.PI * 2);
        targetCtx.fillStyle = bg; targetCtx.fill();
        targetCtx.strokeStyle = '#FFFFFF'; targetCtx.lineWidth = 2; targetCtx.stroke();
        targetCtx.fillStyle = '#FFFFFF'; targetCtx.font = `bold ${Math.round(br * 1.25)}px system-ui, sans-serif`;
        targetCtx.textAlign = 'center'; targetCtx.textBaseline = 'middle';
        targetCtx.fillText(sym, cx, cy + 0.5);
      };
      // Top-right: Delete (×)
      drawBadge(bx + bw, by, '#C96F5E', '×');
      // Bottom-left: Shrink (−)
      drawBadge(bx, by + bh, '#5D90B5', '−');
      // Bottom-right: Enlarge / Drag resize (+)
      drawBadge(bx + bw, by + bh, '#5B8C68', '+');
      targetCtx.restore();
    }
  });
}

function getStickerBoxMetrics(st, w, h) {
  const px = st.x * w, py = st.y * h, sz = st.size * (w / 520);
  const img = stickerImgCache[st.id];
  let dw = sz, dh = sz;
  if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const aspect = img.naturalWidth / img.naturalHeight;
    if (aspect >= 1) dh = sz / aspect;
    else dw = sz * aspect;
  }
  const bw = Math.max(46, dw + 14), bh = Math.max(46, dh + 14);
  const br = Math.max(11, Math.min(15, w * 0.024));
  return { px, py, bx: px - bw / 2, by: py - bh / 2, bw, bh, br };
}

function findStickerControlAt(nx, ny) {
  const st = galStickers.find(s => s.uid === selectedStickerUid);
  if (!st) return null;
  const r = galaxyCanvas.getBoundingClientRect(), w = r.width || 520, h = r.height || 390;
  const cx = nx * w, cy = ny * h;
  const m = getStickerBoxMetrics(st, w, h);
  const hitR = m.br + 10;
  if (Math.hypot(cx - (m.bx + m.bw), cy - m.by) <= hitR) return { action: 'delete', st };
  if (Math.hypot(cx - m.bx, cy - (m.by + m.bh)) <= hitR) return { action: 'shrink', st };
  if (Math.hypot(cx - (m.bx + m.bw), cy - (m.by + m.bh)) <= hitR) return { action: 'resize', st };
  return null;
}

function findStickerAt(nx, ny) {
  const r = galaxyCanvas.getBoundingClientRect(), w = r.width || 520, h = r.height || 390;
  for (let i = galStickers.length - 1; i >= 0; i--) {
    const st = galStickers[i];
    if (Math.hypot((st.x - nx) * w, (st.y - ny) * h) <= (st.size * (w / 520)) * 0.56) return st;
  }
  return null;
}

function updateSelectedStickerUI() {
  const bar = document.getElementById('selected-sticker-bar');
  if (bar) bar.classList.add('hidden');
}

const galPtrs = new Map();
let galPinchState = null;
let galResizingState = null;

galaxyCanvas.addEventListener('pointerdown', e => {
  ensureCanvasSize(galaxyCanvas, gCtx); try { galaxyCanvas.setPointerCapture(e.pointerId); } catch (_) {}
  galPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

  // 2-finger pinch-to-zoom on smartphone/tablet for selected sticker
  if (galPtrs.size === 2 && selectedStickerUid !== null) {
    const st = galStickers.find(s => s.uid === selectedStickerUid);
    if (st) {
      const [p1, p2] = Array.from(galPtrs.values());
      galPinchState = { uid: st.uid, dist: Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y)), startSize: st.size };
      galDraggingSticker = null; galResizingState = null; galDrawing = false;
      return;
    }
  }

  const pt = getNormPt(galaxyCanvas, e);
  // Check direct on-object handles first regardless of tool!
  const ctrl = findStickerControlAt(pt.x, pt.y);
  if (ctrl) {
    if (ctrl.action === 'delete') {
      galStickers = galStickers.filter(s => s.uid !== ctrl.st.uid);
      selectedStickerUid = null; updateSelectedStickerUI(); drawGalaxyCanvas(); sfx.pop(); return;
    }
    if (ctrl.action === 'shrink') {
      ctrl.st.size = Math.max(36, ctrl.st.size - 16);
      drawGalaxyCanvas(); sfx.pop(); return;
    }
    if (ctrl.action === 'resize') {
      const r = galaxyCanvas.getBoundingClientRect(), w = r.width || 520, h = r.height || 390;
      const dist = Math.max(12, Math.hypot((pt.x - ctrl.st.x) * w, (pt.y - ctrl.st.y) * h));
      galResizingState = { uid: ctrl.st.uid, startDist: dist, startSize: ctrl.st.size, moved: false };
      return;
    }
  }

  const hit = findStickerAt(pt.x, pt.y);
  if (galTool === 'move') {
    if (hit) {
      selectedStickerUid = hit.uid; galDraggingSticker = hit;
      const m = STICKERS.find(x => x.id === hit.id); sfx.pop(); if (m) speak(m.spoken);
      updateSelectedStickerUI(); drawGalaxyCanvas(); return;
    }
    selectedStickerUid = null; updateSelectedStickerUI(); drawGalaxyCanvas(); return;
  }
  if (galTool === 'erase') {
    if (hit) { galStickers = galStickers.filter(s => s.uid !== hit.uid); if (selectedStickerUid === hit.uid) selectedStickerUid = null; updateSelectedStickerUI(); sfx.pop(); drawGalaxyCanvas(); return; }
    galStrokes = galStrokes.filter(st => !st.pts.some(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 0.05)); drawGalaxyCanvas(); return;
  }
  selectedStickerUid = null; updateSelectedStickerUI(); galDrawing = true;
  galCurrentStroke = { color: galColor, size: 0.018, skill: activeBrushSkill, pts: [pt, pt] };
  galStrokes.push(galCurrentStroke); drawGalaxyCanvas();
});

galaxyCanvas.addEventListener('pointermove', e => {
  if (galPtrs.has(e.pointerId)) galPtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (galPinchState && galPtrs.size >= 2) {
    const st = galStickers.find(s => s.uid === galPinchState.uid);
    if (st) {
      const [p1, p2] = Array.from(galPtrs.values());
      const dist = Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      st.size = Math.max(36, Math.min(200, galPinchState.startSize * (dist / galPinchState.dist)));
      drawGalaxyCanvas();
    }
    return;
  }
  const pt = getNormPt(galaxyCanvas, e);
  if (galResizingState) {
    const st = galStickers.find(s => s.uid === galResizingState.uid);
    if (st) {
      const r = galaxyCanvas.getBoundingClientRect(), w = r.width || 520, h = r.height || 390;
      const dist = Math.max(12, Math.hypot((pt.x - st.x) * w, (pt.y - st.y) * h));
      if (Math.abs(dist - galResizingState.startDist) > 4) galResizingState.moved = true;
      st.size = Math.max(36, Math.min(200, galResizingState.startSize * (dist / galResizingState.startDist)));
      drawGalaxyCanvas();
    }
    return;
  }
  if (galDraggingSticker) { galDraggingSticker.x = pt.x; galDraggingSticker.y = pt.y; drawGalaxyCanvas(); return; }
  if (galTool === 'erase' && e.buttons > 0) { galStrokes = galStrokes.filter(st => !st.pts.some(p => Math.hypot(p.x - pt.x, p.y - pt.y) < 0.045)); drawGalaxyCanvas(); return; }
  if (!galDrawing || !galCurrentStroke) return;
  galCurrentStroke.pts.push(pt); drawGalaxyCanvas();
});

function _endGalPointer(e) {
  if (e) galPtrs.delete(e.pointerId);
  if (galResizingState) {
    if (!galResizingState.moved) {
      const st = galStickers.find(s => s.uid === galResizingState.uid);
      if (st) { st.size = Math.min(200, st.size + 16); sfx.pop(); drawGalaxyCanvas(); }
    }
    galResizingState = null;
  }
  if (galPtrs.size < 2) galPinchState = null;
  galDrawing = false; galCurrentStroke = null; galDraggingSticker = null;
}
galaxyCanvas.addEventListener('pointerup', _endGalPointer);
galaxyCanvas.addEventListener('pointercancel', _endGalPointer);

// Mouse wheel zoom on PC for selected sticker
galaxyCanvas.addEventListener('wheel', e => {
  const st = galStickers.find(s => s.uid === selectedStickerUid);
  if (!st) return;
  e.preventDefault();
  const delta = e.deltaY < 0 ? 10 : -10;
  st.size = Math.max(36, Math.min(200, st.size + delta));
  drawGalaxyCanvas();
}, { passive: false });

function setGalTool(t) {
  galTool = t;
  ['draw','move','erase'].forEach(k => { const el = document.getElementById(`gal-tool-${k}`); el.style.background = t === k ? 'rgba(111,163,199,0.24)' : ''; el.style.borderColor = t === k ? '#6FA3C7' : ''; });
}
function renderGalColors() {
  const w = document.getElementById('gal-colors'); w.innerHTML = '';
  ['#E6C567','#EFEAE1','#D97766','#6FA3C7','#7EA886','#D995A5','#9B89B3'].forEach(hex => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'w-6 h-6 rounded-full border-2 transition';
    b.style.background = hex; b.style.borderColor = galColor === hex ? 'var(--foreground)' : 'rgba(59,66,82,0.22)';
    b.addEventListener('click', () => { galColor = hex; setGalTool('draw'); sfx.pop(); renderGalColors(); }); w.appendChild(b);
  });
}
function renderStickers() {
  document.querySelectorAll('.scat-btn').forEach(b => {
    const a = b.dataset.scat === activeStickerCat;
    b.style.background = a ? 'rgba(155,137,179,0.24)' : ''; b.style.borderColor = a ? '#9B89B3' : '';
  });
  const grid = document.getElementById('sticker-grid'); grid.innerHTML = '';
  STICKERS.filter(s => s.cat === activeStickerCat).forEach(st => {
    const unlocked = state.unlockAll || state.unlockedStickers.includes(st.id);
    const btn = document.createElement('button'); btn.type = 'button';
    btn.className = 'rounded-2xl border border-[var(--border)] p-1.5 flex flex-col items-center justify-center gap-1 transition hover:opacity-90 active:scale-95';
    btn.style.opacity = unlocked ? '1' : '0.6';
    btn.innerHTML = unlocked
      ? `<div class="w-10 h-10">${st.svg}</div><span class="text-[10px] font-bold tracking-tight leading-tight text-center">${st.label}</span>`
      : `<div class="w-9 h-9 flex items-center justify-center text-lg opacity-75">🔒</div><span class="text-[10px] font-bold leading-tight text-center text-[var(--foreground)]">${st.label}</span><span class="inline-flex items-center gap-0.5 whitespace-nowrap text-[10px] font-extrabold text-[var(--muted-foreground)] mt-0.5 px-1.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--card)]">${coinSVG(11)}<span>${STICKER_COST}</span></span>`;
    btn.addEventListener('click', () => {
      if (!unlocked) {
        if (state.coins >= STICKER_COST) {
          state.coins -= STICKER_COST; state.unlockedStickers.push(st.id); saveState(); renderStickers();
          sfx.chest(); showToast(`Stiker ${st.label} terbuka dengan ${STICKER_COST} Koin!`); speak(`Hore! Stiker ${st.spoken} terbuka!`);
        } else {
          sfx.softNo(); showToast(`Kumpulkan ${STICKER_COST} Koin (atau buka Peti Harta Karun) untuk membuka ${st.label}!`);
        }
        return;
      }
      const placed = { uid: nextStickerUid++, id: st.id, x: 0.24 + Math.random() * 0.52, y: 0.24 + Math.random() * 0.50, size: 78 };
      galStickers.push(placed); selectedStickerUid = placed.uid; setGalTool('move');
      updateSelectedStickerUI(); drawGalaxyCanvas(); sfx.pop(); speak(st.spoken);
    });
    grid.appendChild(btn);
  });
}
document.querySelectorAll('.scat-btn').forEach(b => b.addEventListener('click', () => { activeStickerCat = b.dataset.scat; sfx.pop(); renderStickers(); }));
document.getElementById('gal-idea-btn').addEventListener('click', () => { const idea = IMAGINATION_IDEAS[ideaIdx++ % IMAGINATION_IDEAS.length]; document.getElementById('gal-idea-text').textContent = idea; sfx.pop(); speak(idea); });
document.getElementById('gal-tool-draw').addEventListener('click', () => { sfx.pop(); setGalTool('draw'); });
document.getElementById('gal-tool-move').addEventListener('click', () => { sfx.pop(); setGalTool('move'); });
document.getElementById('gal-tool-erase').addEventListener('click', () => { sfx.pop(); setGalTool('erase'); });
document.getElementById('gal-undo-btn').addEventListener('click', () => { if (galStrokes.length) galStrokes.pop(); else if (galStickers.length) galStickers.pop(); sfx.pop(); drawGalaxyCanvas(); });
document.getElementById('gal-clear-btn').addEventListener('click', () => { galStrokes = []; galStickers = []; selectedStickerUid = null; updateSelectedStickerUI(); sfx.pop(); drawGalaxyCanvas(); });
['sel-sticker-smaller', 'sel-sticker-bigger', 'sel-sticker-delete'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
});
document.getElementById('gal-save-btn').addEventListener('click', () => {
  const out = document.createElement('canvas'); out.width = 960; out.height = 720; const octx = out.getContext('2d');
  drawGalaxyCanvas(octx, 960, 720, false);
  octx.fillStyle = 'rgba(24,30,42,0.78)'; octx.fillRect(0, 660, 960, 60);
  octx.fillStyle = '#F7F3EA'; octx.font = 'bold 22px system-ui, sans-serif'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
  octx.fillText(getStorySpoken(), 480, 690);
  const a = document.createElement('a'); a.download = `galaksi-imajinasiku-${formatDateDDMMYYYY().replace(/\//g, '-')}.png`; a.href = out.toDataURL('image/png'); a.click();
  sfx.success(); showToast('Karya Galaksiku berhasil disimpan! 🌌');
});

const STORY_WHO = [{ label: '🧑‍🚀 As-tro-not', plain: 'Astronot' }, { label: '🐱 Ku-cing As-tro-not', plain: 'Kucing Astronot' }, { label: '🤖 Ro-bot Mi-ni', plain: 'Robot Mini' }, { label: '👾 A-li-en Ra-mah', plain: 'Alien Ramah' }, { label: '🐉 Na-ga Ang-ka-sa', plain: 'Naga Angkasa' }];
const STORY_WHERE = [{ label: '🌿 Hu-tan Be-lan-ta-ra', plain: 'Planet Hutan Belantara' }, { label: '🌊 Da-nau Mon-ster', plain: 'Danau Monster Laut' }, { label: '🔴 Pla-net Mars', plain: 'Planet Mars' }, { label: '🪐 Pla-net Cin-cin', plain: 'Planet Cincin' }, { label: '💎 Pla-net Kris-tal', plain: 'Planet Kristal' }, { label: '🍭 Pu-lau Per-men', plain: 'Pulau Awan Permen' }, { label: '❄️ Ku-tub Es', plain: 'Kutub Es Bintang' }, { label: '🌈 Is-ta-na Pe-la-ngi', plain: 'Istana Awan Pelangi' }];
const STORY_DO = [{ label: '☄️ me-nge-jar ko-met', plain: 'mengejar komet' }, { label: '🎨 me-war-nai bin-tang', plain: 'mewarnai bintang' }, { label: '🚀 ka-bur da-ri la-ser', plain: 'kabur dari sinar laser' }, { label: '🐙 ber-te-man gu-ri-ta', plain: 'berteman dengan gurita planet' }];
let storyIdx = { who: 0, where: 0, do: 0 };
const getStorySpoken = () => `${STORY_WHO[storyIdx.who].plain} pergi ke ${STORY_WHERE[storyIdx.where].plain} untuk ${STORY_DO[storyIdx.do].plain}.`;
function renderStory() {
  document.getElementById('story-who-val').textContent = STORY_WHO[storyIdx.who].label;
  document.getElementById('story-where-val').textContent = STORY_WHERE[storyIdx.where].label;
  document.getElementById('story-do-val').textContent = STORY_DO[storyIdx.do].label;
  document.getElementById('story-preview').textContent = `"${STORY_WHO[storyIdx.who].plain} pergi ke ${STORY_WHERE[storyIdx.where].plain} untuk ${STORY_DO[storyIdx.do].plain}!"`;
}
document.getElementById('story-part-who').addEventListener('click', () => { storyIdx.who = (storyIdx.who + 1) % STORY_WHO.length; renderStory(); sfx.pop(); speak(STORY_WHO[storyIdx.who].plain); });
document.getElementById('story-part-where').addEventListener('click', () => { storyIdx.where = (storyIdx.where + 1) % STORY_WHERE.length; renderStory(); sfx.pop(); speak(STORY_WHERE[storyIdx.where].plain); });
document.getElementById('story-part-do').addEventListener('click', () => { storyIdx.do = (storyIdx.do + 1) % STORY_DO.length; renderStory(); sfx.pop(); speak(STORY_DO[storyIdx.do].plain); });
document.getElementById('story-speak-btn').addEventListener('click', () => { sfx.pop(); speak(getStorySpoken()); });
