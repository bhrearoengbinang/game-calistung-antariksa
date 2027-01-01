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
const parentPinModal = document.getElementById('parent-pin-modal');
let _pinBuffer = '';
let _pinOnSuccess = null;

function getTimerDurationSec() {
  const mins = Math.max(1, Math.min(120, Number(state.playDurationMin) || 10));
  return Math.round(mins * 60);
}
function getCooldownMs() {
  const hrs = (typeof state.cooldownHours === 'number' && !isNaN(state.cooldownHours))
    ? Math.max(0, Math.min(24, state.cooldownHours))
    : 3;
  return Math.round(hrs * 60 * 60 * 1000);
}

function updatePinDotsUI() {
  const dots = document.querySelectorAll('#pin-dots .pin-dot');
  dots.forEach((d, i) => {
    d.style.background = i < _pinBuffer.length ? '#5D90B5' : 'transparent';
  });
}

function requestParentPin(onSuccess) {
  const savedPin = String(state.parentPin || '').trim();
  if (!/^\d{6}$/.test(savedPin)) {
    if (savedPin) { state.parentPin = ''; saveState(); }
    if (typeof onSuccess === 'function') onSuccess();
    return;
  }
  _pinBuffer = '';
  _pinOnSuccess = onSuccess;
  updatePinDotsUI();
  const errEl = document.getElementById('pin-modal-error');
  if (errEl) errEl.textContent = '';
  if (parentPinModal) parentPinModal.classList.remove('hidden');
}

function requestParentModal(focusName = false) {
  requestParentPin(() => openParentModal(focusName));
}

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
  const minsEl = document.getElementById('parent-play-mins');
  const hrsEl = document.getElementById('parent-cooldown-hrs');
  const pinStatusEl = document.getElementById('parent-pin-status');
  const pinInputEl = document.getElementById('parent-pin-input');
  if (minsEl) minsEl.value = String(Math.max(1, Math.min(120, Number(state.playDurationMin) || 10)));
  if (hrsEl) hrsEl.value = String((typeof state.cooldownHours === 'number' && !isNaN(state.cooldownHours)) ? state.cooldownHours : 3);
  if (pinStatusEl) pinStatusEl.textContent = /^\d{6}$/.test(String(state.parentPin || '')) ? 'Aktif (••••••)' : 'Belum diatur';
  if (pinInputEl) pinInputEl.value = '';
  syncVoiceModeUI();
  parentModal.classList.remove('hidden');
  if (focusName) setTimeout(() => document.getElementById('parent-child-name').focus(), 60);
}
document.getElementById('btn-parent-modal').addEventListener('click', () => requestParentModal(false));

// PIN Keypad + PC Keyboard Listeners (6 Digit)
if (parentPinModal) {
  const closePin = () => parentPinModal.classList.add('hidden');
  const closeBtn = document.getElementById('pin-modal-close');
  if (closeBtn) closeBtn.addEventListener('click', closePin);
  parentPinModal.addEventListener('click', e => { if (e.target === parentPinModal) closePin(); });

  function appendPinDigit(digit) {
    if (_pinBuffer.length >= 6) return;
    _pinBuffer += digit;
    sfx.pop();
    updatePinDotsUI();
    if (_pinBuffer.length === 6) {
      if (_pinBuffer === String(state.parentPin)) {
        sfx.success();
        closePin();
        const cb = _pinOnSuccess;
        _pinOnSuccess = null;
        if (typeof cb === 'function') cb();
      } else {
        sfx.softNo();
        const errEl = document.getElementById('pin-modal-error');
        if (errEl) errEl.textContent = 'PIN salah, coba lagi.';
        _pinBuffer = '';
        setTimeout(updatePinDotsUI, 260);
      }
    }
  }

  document.querySelectorAll('#parent-pin-modal .pin-key').forEach(btn => {
    btn.addEventListener('click', () => appendPinDigit(btn.dataset.pin));
  });
  const clrBtn = document.getElementById('pin-key-clear');
  const bckBtn = document.getElementById('pin-key-back');
  if (clrBtn) clrBtn.addEventListener('click', () => { _pinBuffer = ''; sfx.pop(); updatePinDotsUI(); });
  if (bckBtn) bckBtn.addEventListener('click', () => { _pinBuffer = _pinBuffer.slice(0, -1); sfx.pop(); updatePinDotsUI(); });

  window.addEventListener('keydown', e => {
    if (parentPinModal.classList.contains('hidden')) return;
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      appendPinDigit(e.key);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      _pinBuffer = _pinBuffer.slice(0, -1);
      sfx.pop();
      updatePinDotsUI();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePin();
    }
  });
}

// Parent Schedule & PIN Save Listeners
const saveSchedBtn = document.getElementById('parent-save-schedule-btn');
if (saveSchedBtn) {
  saveSchedBtn.addEventListener('click', () => {
    const minsRaw = parseInt(document.getElementById('parent-play-mins').value, 10);
    const hrsRaw = parseFloat(document.getElementById('parent-cooldown-hrs').value);
    state.playDurationMin = Math.max(1, Math.min(120, isNaN(minsRaw) ? 10 : minsRaw));
    state.cooldownHours = Math.max(0, Math.min(24, isNaN(hrsRaw) ? 3 : hrsRaw));
    if (playTimerState.remainingSec > getTimerDurationSec()) {
      playTimerState.remainingSec = getTimerDurationSec();
    }
    if (state.cooldownHours === 0 && playTimerState.cooldownEndAt > 0) {
      playTimerState.cooldownEndAt = 0;
      playTimerState.remainingSec = getTimerDurationSec();
      playTimerState.alerted = false;
    }
    saveState();
    savePlayTimer();
    if (window.AuthSync && typeof window.AuthSync.pushNow === 'function') window.AuthSync.pushNow();
    renderPlayTimerUI();
    sfx.success();
    showToast(`Jadwal disimpan: ${state.playDurationMin} menit main, refresh tiap ${state.cooldownHours} jam.`);
  });
}
const refillTimerBtn = document.getElementById('parent-refill-timer-btn');
if (refillTimerBtn) {
  refillTimerBtn.addEventListener('click', () => {
    playTimerState.remainingSec = getTimerDurationSec();
    playTimerState.cooldownEndAt = 0;
    playTimerState.alerted = false;
    savePlayTimer();
    renderPlayTimerUI();
    sfx.success();
    showToast(`Timer diisi ulang ke ${state.playDurationMin || 10} menit!`);
  });
}
const savePinBtn = document.getElementById('parent-save-pin-btn');
if (savePinBtn) {
  savePinBtn.addEventListener('click', () => {
    const val = (document.getElementById('parent-pin-input').value || '').trim();
    if (!/^\d{6}$/.test(val)) {
      sfx.softNo();
      showToast('PIN harus tepat 6 angka (contoh: 123456).');
      return;
    }
    state.parentPin = val;
    saveState();
    if (window.AuthSync && typeof window.AuthSync.pushNow === 'function') window.AuthSync.pushNow();
    document.getElementById('parent-pin-input').value = '';
    const st = document.getElementById('parent-pin-status');
    if (st) st.textContent = 'Aktif (••••••)';
    sfx.success();
    showToast('PIN 6 digit tersimpan & disinkronkan ke akun!');
  });
}
const childProfileModal = document.getElementById('child-profile-modal');
const timerScheduleModal = document.getElementById('timer-schedule-modal');

function openChildProfileModal() {
  const nm = (state.childName || '').trim() || 'Astronot Kecil';
  const ag = (state.childAge || '').trim();
  const tEl = document.getElementById('child-profile-modal-title');
  const sEl = document.getElementById('child-profile-modal-sub');
  if (tEl) tEl.textContent = `Profil ${nm}`;
  if (sEl) sEl.textContent = ag ? `Usia ${ag} tahun · Ringkasan aktivitas belajar` : 'Ringkasan aktivitas belajar';
  const rEl = document.getElementById('stat-read');
  const mEl = document.getElementById('stat-meteor');
  const maEl = document.getElementById('stat-math');
  const bEl = document.getElementById('stat-badges');
  if (rEl) rEl.textContent = String(state.stats.readCount);
  if (mEl) mEl.textContent = String(state.stats.meteorHits);
  if (maEl) maEl.textContent = String(state.stats.mathCount);
  if (bEl) bEl.textContent = String(state.unlockedBadges.length);
  if (childProfileModal) childProfileModal.classList.remove('hidden');
}

function openTimerScheduleModal() {
  const minsEl = document.getElementById('parent-play-mins');
  const hrsEl = document.getElementById('parent-cooldown-hrs');
  if (minsEl) minsEl.value = String(Math.max(1, Math.min(120, Number(state.playDurationMin) || 10)));
  if (hrsEl) hrsEl.value = String((typeof state.cooldownHours === 'number' && !isNaN(state.cooldownHours)) ? state.cooldownHours : 3);
  if (timerScheduleModal) timerScheduleModal.classList.remove('hidden');
}

document.getElementById('btn-profile-pill').addEventListener('click', () => { sfx.pop(); openChildProfileModal(); });
const cpClose = document.getElementById('child-profile-close');
if (cpClose && childProfileModal) {
  cpClose.addEventListener('click', () => childProfileModal.classList.add('hidden'));
  childProfileModal.addEventListener('click', e => { if (e.target === childProfileModal) childProfileModal.classList.add('hidden'); });
}
const tsClose = document.getElementById('timer-schedule-close');
if (tsClose && timerScheduleModal) {
  tsClose.addEventListener('click', () => timerScheduleModal.classList.add('hidden'));
  timerScheduleModal.addEventListener('click', e => { if (e.target === timerScheduleModal) timerScheduleModal.classList.add('hidden'); });
}
document.getElementById('parent-close').addEventListener('click', () => parentModal.classList.add('hidden'));
parentModal.addEventListener('click', e => { if (e.target === parentModal) parentModal.classList.add('hidden'); });

document.getElementById('parent-save-profile-btn').addEventListener('click', () => {
  state.childName = document.getElementById('parent-child-name').value.trim().slice(0, 24);
  const ra = document.getElementById('parent-child-age').value.trim();
  state.childAge = ra ? String(Math.max(3, Math.min(10, parseInt(ra, 10) || 5))) : '';
  saveState(); sfx.success(); parentModal.classList.add('hidden');
  showToast(state.childName ? `Halo Kapten ${state.childName}! Selamat bertualang!` : 'Profil anak diperbarui!');
  speak('Profil astronot berhasil disimpan! Ayo bertualang ke luar angkasa!');
});

document.getElementById('parent-unlock-all').addEventListener('change', e => {
  state.unlockAll = e.target.checked; saveState();
  renderPaintPalette(); renderMagicSkillBar(); renderSheetSelector(); renderStickers(); renderGalBgBar(); renderGarasi();
});

document.getElementById('parent-reset-btn').addEventListener('click', () => {
  if (!window.confirm('Yakin ingin mereset semua progres permainan? Nama & usia anak tetap tersimpan.')) return;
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
  ctx.font = 'bold 26px Fredoka, system-ui, sans-serif'; ctx.fillStyle = '#B58414'; ctx.fillText('MISI ANTARIKSA', 450, 102);
  ctx.font = 'bold 34px system-ui, sans-serif'; ctx.fillText('SERTIFIKAT KAPTEN ANTARIKSA', 450, 164);
  const childTitle = state.childName
    ? `${state.childName.toUpperCase()}${state.childAge ? ` (${state.childAge} Tahun)` : ''}`
    : `KAPTEN ASTRONOT${state.childAge ? ` (${state.childAge} Tahun)` : ''}`;
  ctx.fillStyle = '#4A7C9B'; ctx.font = 'bold 30px system-ui, sans-serif'; ctx.fillText(childTitle, 450, 220);
  const lv = getCurrentLevelInfo().cur;
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#5B677A';
  ctx.fillText(`Pangkat: Level ${lv.lv} — ${lv.title}`, 450, 266);
  ctx.fillStyle = '#2F3A4C'; ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`${state.stars} Bintang  ·  ${state.unlockedBadges.length}/${ACHIEVEMENTS.length} Lencana`, 450, 334);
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
    if (ch && ch.outcome === 'accepted') { sfx.success(); showToast('Misi Warna Antariksa sedang dipasang!'); }
  });
}
window.addEventListener('appinstalled', () => { if (installBtn) installBtn.classList.add('hidden'); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}

window.addEventListener('themechange', () => { syncOpaqueModalTheme(); bacaTracer.draw(); drawGalaxyCanvas(); redrawBacaBrush(); });
window.addEventListener('resize', () => {
  if (activeTab === 'baca') { resizeBacaBrushCanvas(); bacaTracer.resize(); }
  if (activeTab === 'jelajah' && typeof resizeJelajahCanvas === 'function') resizeJelajahCanvas();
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
setGalTool('move');
renderStory();
renderGarasi();
renderAchievements();
if (typeof renderArcadeHub === 'function') renderArcadeHub();
switchTab('peta');

// =========================================================================
// FIXED 10-MINUTE PLAYTIME TIMER + 3-HOUR AUTOMATIC COOLDOWN + SECRET PARENT
// =========================================================================
const TIMER_KEY = 'antariksa_play_timer_10m_v3';
// Dynamic per-account schedule helpers (getTimerDurationSec & getCooldownMs)
let playTimerState = { running: false, remainingSec: getTimerDurationSec(), cooldownEndAt: 0, alerted: false };
try {
  const saved = JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    playTimerState.alerted = !!saved.alerted;
    playTimerState.cooldownEndAt = Number(saved.cooldownEndAt) || 0;
    playTimerState.remainingSec = typeof saved.remainingSec === 'number'
      ? Math.max(0, Math.min(120 * 60, saved.remainingSec))
      : getTimerDurationSec();
    // If 3-hour cooldown has already expired while app was closed, refill cleanly to 10:00
    if (playTimerState.cooldownEndAt && Date.now() >= playTimerState.cooldownEndAt) {
      playTimerState.cooldownEndAt = 0;
      playTimerState.remainingSec = getTimerDurationSec();
      playTimerState.alerted = false;
    }
    // Always pause on fresh open so the "Siap Bermain?" modal appears cleanly!
    playTimerState.running = false;
  }
} catch (_) {}

function savePlayTimer(skipSync = false) {
  try { localStorage.setItem(TIMER_KEY, JSON.stringify(playTimerState)); } catch (_) {}
  if (!skipSync && window.AuthSync && typeof window.AuthSync.scheduleTimerSync === 'function') {
    window.AuthSync.scheduleTimerSync();
  }
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function fmtHHMMSS(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function setPageLocked(locked) {
  const nav = document.querySelector('nav[aria-label="Pilih Permainan"]');
  if (nav) nav.classList.toggle('timer-locked', locked);
  document.querySelectorAll('.tab-panel').forEach(sec => sec.classList.toggle('timer-locked', locked));
  ['btn-back-home', 'btn-profile-pill'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('timer-locked', locked);
    el.disabled = locked;
  });
}

function startPlayTimer(announce = true) {
  if (window.AuthSync && !window.AuthSync.isApproved() && !window.AuthSync.isDemoMode()) return;
  if (playTimerState.remainingSec <= 0) return;
  playTimerState.running = true;
  playTimerState.cooldownEndAt = 0;
  playTimerState.alerted = false;
  savePlayTimer();
  const readyModal = document.getElementById('ready-timer-modal');
  const breakModal = document.getElementById('break-timer-modal');
  const secretPanel = document.getElementById('break-parent-secret');
  if (readyModal) readyModal.classList.add('hidden');
  if (breakModal) breakModal.classList.add('hidden');
  if (secretPanel) secretPanel.style.display = 'none';
  renderPlayTimerUI();
  if (typeof sfx !== 'undefined' && sfx.pop) sfx.pop();
  if (announce && typeof speak === 'function') {
    speak('Waktu bermain dan belajarmu sudah dimulai.', { forceTTS: true });
  }
}

function grantExtraMinutes(mins) {
  const addSec = Math.max(1, Number(mins) || 5) * 60;
  playTimerState.remainingSec = addSec;
  playTimerState.cooldownEndAt = 0;
  playTimerState.alerted = false;
  playTimerState.running = true;
  savePlayTimer();
  const secretPanel = document.getElementById('break-parent-secret');
  if (secretPanel) secretPanel.style.display = 'none';
  const breakModal = document.getElementById('break-timer-modal');
  if (breakModal) breakModal.classList.add('hidden');
  renderPlayTimerUI();
  if (typeof sfx !== 'undefined' && sfx.pop) sfx.pop();
  if (typeof speak === 'function') {
    speak('Waktu bermain dan belajarmu sudah dimulai.', { forceTTS: true });
  }
}

function renderPlayTimerUI() {
  const pill = document.getElementById('hdr-timer-pill');
  const txt = document.getElementById('hdr-timer-text');
  const statusEl = document.getElementById('parent-timer-status');
  const readyModal = document.getElementById('ready-timer-modal');
  const readyDisplay = document.getElementById('ready-timer-display');
  const breakModal = document.getElementById('break-timer-modal');
  const cdDisplay = document.getElementById('break-cooldown-display');

  // Auto-refill when 3-hour cooldown completes
  if (playTimerState.cooldownEndAt && Date.now() >= playTimerState.cooldownEndAt) {
    playTimerState.cooldownEndAt = 0;
    playTimerState.remainingSec = getTimerDurationSec();
    playTimerState.running = false;
    playTimerState.alerted = false;
    savePlayTimer();
  }

  const remainSec = Math.max(0, playTimerState.remainingSec);

  if (remainSec <= 0 || playTimerState.cooldownEndAt > 0) {
    if (!playTimerState.cooldownEndAt) {
      const cdMs = getCooldownMs();
      if (cdMs <= 0) { playTimerState.remainingSec = getTimerDurationSec(); playTimerState.cooldownEndAt = 0; playTimerState.alerted = false; savePlayTimer(); renderPlayTimerUI(); return; }
      playTimerState.cooldownEndAt = Date.now() + cdMs;
      savePlayTimer();
    }
    const cdSec = Math.max(0, (playTimerState.cooldownEndAt - Date.now()) / 1000);
    const cdLabel = fmtHHMMSS(cdSec);
    setPageLocked(true);
    if (readyModal) readyModal.classList.add('hidden');
    if (cdDisplay) cdDisplay.textContent = cdLabel;
    if (pill) {
      pill.classList.remove('hidden', 'timer-start-glow');
      pill.style.background = 'rgba(201, 111, 94, 0.25)';
    }
    if (txt) txt.textContent = cdLabel;
    if (statusEl) statusEl.textContent = `Jeda ${cdLabel}`;
    if (!playTimerState.alerted) {
      playTimerState.alerted = true;
      savePlayTimer();
      if (typeof stopAllActiveGames === 'function') stopAllActiveGames();
      if (typeof sfx !== 'undefined' && sfx.success) sfx.success();
      if (typeof speak === 'function') speak('Waktu habis, istirahat dulu ya!');
    }
    if (breakModal) breakModal.classList.remove('hidden');
    return;
  }

  const label = fmtMMSS(remainSec);
  if (!playTimerState.running) {
    setPageLocked(true);
    if (breakModal) breakModal.classList.add('hidden');
    if (readyDisplay) readyDisplay.textContent = label;
    if (readyModal) readyModal.classList.remove('hidden');
    if (pill) {
      pill.classList.remove('hidden', 'timer-start-glow');
      pill.style.background = 'rgba(111, 163, 199, 0.16)';
    }
    if (txt) txt.textContent = label;
    if (statusEl) statusEl.textContent = `Jeda (${label})`;
    return;
  }

  setPageLocked(false);
  if (readyModal) readyModal.classList.add('hidden');
  if (breakModal) breakModal.classList.add('hidden');
  if (pill) {
    pill.classList.remove('hidden', 'timer-start-glow');
    pill.style.background = remainSec <= 60 ? 'rgba(201, 111, 94, 0.25)' : 'rgba(111, 163, 199, 0.20)';
  }
  if (txt) txt.textContent = label;
  if (statusEl) statusEl.textContent = `Sisa ${label}`;
}

function tickPlayTimer() {
  // Always refresh cooldown clock while break modal is open
  if (playTimerState.cooldownEndAt > 0) {
    renderPlayTimerUI();
    return;
  }
  // Pause play countdown completely whenever app is minimized or in background
  if (playTimerState.running && playTimerState.remainingSec > 0 && document.visibilityState === 'visible') {
    playTimerState.remainingSec = Math.max(0, playTimerState.remainingSec - 1);
    savePlayTimer();
    renderPlayTimerUI();
  }
}

document.addEventListener('visibilitychange', () => { savePlayTimer(); renderPlayTimerUI(); });
window.addEventListener('pagehide', savePlayTimer);
window.addEventListener('beforeunload', savePlayTimer);

const readyStartBtn = document.getElementById('ready-timer-start-btn');
if (readyStartBtn) {
  readyStartBtn.addEventListener('click', () => startPlayTimer(true));
}
const hdrTimerPill = document.getElementById('hdr-timer-pill');
if (hdrTimerPill) {
  hdrTimerPill.addEventListener('click', () => {
    if (!playTimerState.running && playTimerState.remainingSec > 0 && !playTimerState.cooldownEndAt) {
      const readyModal = document.getElementById('ready-timer-modal');
      if (readyModal) readyModal.classList.remove('hidden');
    } else if (!playTimerState.cooldownEndAt) {
      requestParentPin(() => openTimerScheduleModal());
    }
  });
}

// Secret parent unlock on Break overlay: tap the moon 10x
function showSecretParentPanel() {
  const secretPanel = document.getElementById('break-parent-secret');
  if (secretPanel) {
    secretPanel.style.display = 'flex';
    if (typeof sfx !== 'undefined' && sfx.pop) sfx.pop();
  }
}
let _moonTaps = 0, _moonTapReset = null;
const breakMoonEl = document.getElementById('break-secret-moon');
if (breakMoonEl) {
  breakMoonEl.style.cursor = 'pointer';
  breakMoonEl.addEventListener('click', (e) => {
    e.preventDefault();
    _moonTaps += 1;
    clearTimeout(_moonTapReset);
    _moonTapReset = setTimeout(() => { _moonTaps = 0; }, 2200);
    // Subtle tactile bounce so parent knows each tap registered
    breakMoonEl.style.transition = 'transform 0.1s ease';
    breakMoonEl.style.transform = 'scale(0.90)';
    setTimeout(() => { breakMoonEl.style.transform = 'scale(1)'; }, 95);
    if (_moonTaps >= 10) {
      _moonTaps = 0;
      clearTimeout(_moonTapReset);
      requestParentPin(() => showSecretParentPanel());
    }
  });
}
document.querySelectorAll('.secret-add-btn').forEach(btn => {
  btn.addEventListener('click', () => grantExtraMinutes(Number(btn.dataset.addmins)));
});
const breakParentCancel = document.getElementById('break-parent-cancel');
if (breakParentCancel) {
  breakParentCancel.addEventListener('click', () => {
    const secretPanel = document.getElementById('break-parent-secret');
    if (secretPanel) secretPanel.style.display = 'none';
  });
}

renderPlayTimerUI();
setInterval(tickPlayTimer, 1000);
