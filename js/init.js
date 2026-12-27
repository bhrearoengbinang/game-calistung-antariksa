function syncVoiceModeUI() {
  const isMp3 = state.voiceMode === 'mp3';
  const bTts = document.getElementById('voice-mode-tts');
  const bMp3 = document.getElementById('voice-mode-mp3');
  if (bTts) {
    bTts.style.background = !isMp3 ? 'rgba(93, 144, 181, 0.25)' : 'transparent';
    bTts.style.color = !isMp3 ? '#294C66' : 'inherit';
  }
  if (bMp3) {
    bMp3.style.background = isMp3 ? 'rgba(126, 168, 134, 0.28)' : 'transparent';
    bMp3.style.color = isMp3 ? '#2E5438' : 'inherit';
  }
}
const btnVoiceTts = document.getElementById('voice-mode-tts');
const btnVoiceMp3 = document.getElementById('voice-mode-mp3');
if (btnVoiceTts) btnVoiceTts.addEventListener('click', () => { state.voiceMode = 'tts'; saveState(); syncVoiceModeUI(); sfx.pop(); speak('Mode suara TTS aktif'); });
if (btnVoiceMp3) btnVoiceMp3.addEventListener('click', () => { state.voiceMode = 'mp3'; saveState(); syncVoiceModeUI(); sfx.pop(); playCount(1); });

'use strict';
// =========================================================================
// 15. PARENT CORNER MODAL & CERTIFICATE (dd/mm/yyyy)
// =========================================================================
const parentModal = document.getElementById('parent-modal');
function openParentModal(focusName = false) {
  syncOpaqueModalTheme();
  document.getElementById('parent-date').textContent = formatDateDDMMYYYY();
  document.getElementById('parent-child-name').value = state.childName || '';
  document.getElementById('parent-child-age').value = state.childAge || '';
  document.getElementById('stat-read').textContent = String(state.stats.readCount);
  document.getElementById('stat-meteor').textContent = String(state.stats.meteorHits);
  document.getElementById('stat-math').textContent = String(state.stats.mathCount);
  document.getElementById('stat-badges').textContent = String(state.unlockedBadges.length);
  document.getElementById('parent-unlock-all').checked = Boolean(state.unlockAll);
  syncVoiceModeUI();
  parentModal.classList.remove('hidden');
  if (focusName) setTimeout(() => document.getElementById('parent-child-name').focus(), 60);
}
document.getElementById('btn-parent-modal').addEventListener('click', () => openParentModal(false));
document.getElementById('btn-profile-pill').addEventListener('click', () => { sfx.pop(); openParentModal(true); });
document.getElementById('parent-close').addEventListener('click', () => parentModal.classList.add('hidden'));
parentModal.addEventListener('click', e => { if (e.target === parentModal) parentModal.classList.add('hidden'); });

document.getElementById('parent-save-profile-btn').addEventListener('click', () => {
  state.childName = document.getElementById('parent-child-name').value.trim().slice(0, 24);
  const ra = document.getElementById('parent-child-age').value.trim();
  state.childAge = ra ? String(Math.max(3, Math.min(10, parseInt(ra, 10) || 5))) : '';
  saveState(); sfx.success(); parentModal.classList.add('hidden');
  showToast(state.childName ? `Halo Kapten ${state.childName}! Selamat bertualang! 🚀` : 'Profil anak diperbarui!');
  speak('Profil astronot berhasil disimpan! Ayo bertualang ke luar angkasa!');
});

document.getElementById('parent-unlock-all').addEventListener('change', e => {
  state.unlockAll = e.target.checked; saveState();
  renderPaintPalette(); renderMagicSkillBar(); renderSheetSelector(); renderStickers(); renderGalBgBar(); renderGarasi();
});

document.getElementById('parent-reset-btn').addEventListener('click', () => {
  const n = state.childName, a = state.childAge;
  state = JSON.parse(JSON.stringify(DEFAULT_STATE)); state.childName = n; state.childAge = a;
  saveState(); renderPaintPalette(); renderMagicSkillBar(); renderSheetSelector(); renderStickers(); renderGalBgBar(); updatePlanetUI(); renderGarasi(); renderAchievements();
  openParentModal(false); showToast('Progres berhasil direset (nama & usia anak tetap tersimpan).');
});

document.getElementById('parent-cert-btn').addEventListener('click', () => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 600; const ctx = c.getContext('2d');
  ctx.fillStyle = '#F7F3E9'; ctx.fillRect(0, 0, 900, 600);
  ctx.strokeStyle = '#6FA3C7'; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 852, 552);
  ctx.strokeStyle = '#E6C567'; ctx.lineWidth = 3; ctx.strokeRect(38, 38, 824, 524);
  ctx.fillStyle = '#2F3A4C'; ctx.textAlign = 'center';
  ctx.font = '44px system-ui, sans-serif'; ctx.fillText('🚀 ⭐ 🏅 🪐', 450, 104);
  ctx.font = 'bold 34px system-ui, sans-serif'; ctx.fillText('SERTIFIKAT KAPTEN ANTARIKSA', 450, 164);
  const childTitle = state.childName
    ? `${state.childName.toUpperCase()}${state.childAge ? ` (${state.childAge} Tahun)` : ''}`
    : `KAPTEN ASTRONOT${state.childAge ? ` (${state.childAge} Tahun)` : ''}`;
  ctx.fillStyle = '#4A7C9B'; ctx.font = 'bold 30px system-ui, sans-serif'; ctx.fillText(childTitle, 450, 220);
  const lv = getCurrentLevelInfo().cur;
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#5B677A';
  ctx.fillText(`Pangkat: Level ${lv.lv} — ${lv.title}`, 450, 266);
  ctx.fillStyle = '#2F3A4C'; ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`⭐ ${state.stars} Bintang  ·  🏅 ${state.unlockedBadges.length}/${ACHIEVEMENTS.length} Lencana`, 450, 334);
  ctx.font = '18px system-ui, sans-serif'; ctx.fillStyle = '#4A5C7A';
  ctx.fillText(`Kata Ditulis: ${state.stats.readCount}  ·  Meteor Ditangkis: ${state.stats.meteorHits}  ·  Misi Hitung: ${state.stats.mathCount}`, 450, 388);
  ctx.font = '18px system-ui, sans-serif'; ctx.fillStyle = '#6B7280';
  ctx.fillText(`Tanggal: ${formatDateDDMMYYYY()}`, 450, 476); ctx.fillText('Misi Warna Antariksa', 450, 510);
  const link = document.createElement('a');
  const slug = (state.childName || 'astronot').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `sertifikat-${slug}-${formatDateDDMMYYYY().replace(/\//g, '-')}.png`;
  link.href = c.toDataURL('image/png'); link.click(); sfx.success();
});

// =========================================================================
// 16. PWA SERVICE WORKER, INSTALL PROMPT & INIT
// =========================================================================
let deferredInstallPrompt = null;
const installBtn = document.getElementById('btn-install-pwa');
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredInstallPrompt = e;
  if (installBtn) { installBtn.classList.remove('hidden'); installBtn.classList.add('inline-flex'); }
});
if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const ch = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden'); installBtn.classList.remove('inline-flex');
    if (ch && ch.outcome === 'accepted') { sfx.success(); showToast('Misi Warna Antariksa sedang dipasang! 🚀'); }
  });
}
window.addEventListener('appinstalled', () => { if (installBtn) installBtn.classList.add('hidden'); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}

window.addEventListener('themechange', () => { syncOpaqueModalTheme(); bacaTracer.draw(); drawGalaxyCanvas(); redrawBacaBrush(); });
window.addEventListener('resize', () => {
  if (activeTab === 'baca') { resizeBacaBrushCanvas(); bacaTracer.resize(); }
  if (activeTab === 'meteor') resizeMeteorCanvas();
  if (activeTab === 'hitung') resizePlanetCanvas();
  if (activeTab === 'galaksi') resizeGalaxyCanvas();
});

// Boot everything cleanly!
syncOpaqueModalTheme();
syncVoiceModeUI();
updateHeader();
renderPetaMisi();
renderPaintPalette();
renderMagicSkillBar();
renderSheet('roket');
setBacaTool('brush');
syncBrushPreview();
setReadCase('upper');
setBacaWriteInputMode('hand');
setReadMode('word');
setMeteorMode('syl');
setMathMode('jarimatika');
if (typeof renderPaintTankUI === 'function') renderPaintTankUI();
updatePlanetUI();
renderGalBgBar();
renderGalColors();
renderStickers();
setGalTool('draw');
renderStory();
renderGarasi();
renderAchievements();
if (typeof renderArcadeHub === 'function') renderArcadeHub();
switchTab('peta');

// =========================================================================
// PLAYTIME TIMER (Persisted in localStorage, controllable in Pojok Orang Tua)
// =========================================================================
const TIMER_KEY = 'antariksa_play_timer_v1';
let playTimerState = { limitMins: 0, endAt: 0, alerted: false };
try {
  const saved = JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
  if (saved && typeof saved === 'object') playTimerState = { ...playTimerState, ...saved };
} catch (_) {}

function savePlayTimer() {
  try { localStorage.setItem(TIMER_KEY, JSON.stringify(playTimerState)); } catch (_) {}
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function setPlayTimerMinutes(mins) {
  const m = Number(mins) || 0;
  playTimerState.limitMins = m;
  playTimerState.alerted = false;
  playTimerState.endAt = m > 0 ? Date.now() + m * 60000 : 0;
  savePlayTimer();
  const modal = document.getElementById('break-timer-modal');
  if (modal) modal.classList.add('hidden');
  tickPlayTimer();
}

function tickPlayTimer() {
  const pill = document.getElementById('hdr-timer-pill');
  const txt = document.getElementById('hdr-timer-text');
  const statusEl = document.getElementById('parent-timer-status');
  const modal = document.getElementById('break-timer-modal');

  document.querySelectorAll('.timer-preset-btn').forEach(btn => {
    const active = Number(btn.dataset.tmins) === Number(playTimerState.limitMins);
    btn.style.background = active ? 'rgba(93, 144, 181, 0.24)' : 'transparent';
    btn.style.borderColor = active ? '#5D90B5' : '';
  });

  if (!playTimerState.limitMins || !playTimerState.endAt) {
    if (pill) { pill.classList.remove('hidden'); pill.style.background = 'rgba(111, 163, 199, 0.16)'; }
    if (txt) txt.textContent = 'Timer';
    if (statusEl) statusEl.textContent = 'Mati';
    return;
  }

  const remainSec = (playTimerState.endAt - Date.now()) / 1000;
  if (remainSec > 0) {
    const label = fmtMMSS(remainSec);
    if (pill) {
      pill.classList.remove('hidden');
      pill.style.background = remainSec <= 60 ? 'rgba(201, 111, 94, 0.25)' : 'rgba(111, 163, 199, 0.20)';
    }
    if (txt) txt.textContent = label;
    if (statusEl) statusEl.textContent = `Sisa ${label}`;
  } else {
    if (pill) { pill.classList.remove('hidden'); pill.style.background = 'rgba(201, 111, 94, 0.30)'; }
    if (txt) txt.textContent = '00:00';
    if (statusEl) statusEl.textContent = 'Waktu habis!';
    if (!playTimerState.alerted) {
      playTimerState.alerted = true;
      savePlayTimer();
      if (typeof sfx !== 'undefined' && sfx.success) sfx.success();
      if (typeof speak === 'function') speak('Waktunya istirahat dulu ya, Astronot hebat!');
    }
    if (modal) modal.classList.remove('hidden');
  }
}

document.querySelectorAll('.timer-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    setPlayTimerMinutes(Number(btn.dataset.tmins));
    if (typeof sfx !== 'undefined' && sfx.pop) sfx.pop();
  });
});
const hdrTimerPill = document.getElementById('hdr-timer-pill');
if (hdrTimerPill) hdrTimerPill.addEventListener('click', () => openParentModal(false));
const breakAdd10 = document.getElementById('break-add-10-btn');
if (breakAdd10) breakAdd10.addEventListener('click', () => { setPlayTimerMinutes(10); if (typeof sfx !== 'undefined' && sfx.pop) sfx.pop(); });
const breakTurnOff = document.getElementById('break-turnoff-btn');
if (breakTurnOff) breakTurnOff.addEventListener('click', () => { setPlayTimerMinutes(0); if (typeof sfx !== 'undefined' && sfx.pop) sfx.pop(); });

tickPlayTimer();
setInterval(tickPlayTimer, 1000);
