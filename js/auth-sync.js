import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

// Reuses the existing Firebase project & jejakdino-db with SEPARATE collections for Misi Antariksa
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDLJDq-hYqUo-voOrNgt-L2QDgeBUo99Lc',
  appId: '1:164035598966:web:4cfd57b1342cb3e5769d57',
  authDomain: 'autonomous-case-v4flp.firebaseapp.com',
  messagingSenderId: '164035598966',
  projectId: 'autonomous-case-v4flp',
  projectNumber: '164035598966',
  storageBucket: 'autonomous-case-v4flp.firebasestorage.app',
  firestoreDatabaseId: 'jejakdino-db'
};

const ALLOW_COLLECTION = 'antariksa_allowedUsers';
const USERS_COLLECTION = 'antariksa_users';

const ADMIN_EMAIL = 'bhre.wij@gmail.com';
const WA_NUMBER = '6285772777344';
const APP_PRICE_LABEL = 'Rp 49.000';
const APP_NAME = 'Misi Antariksa';

const DEVICE_ID_KEY = 'misi_antariksa_device_id_v1';
const AUTH_CACHE_KEY = 'misi_antariksa_auth_cache_v1';
const DIRTY_SYNC_KEY = 'misi_antariksa_dirty_sync_v1';
const DEMO_COUNTS_KEY = 'misi_antariksa_demo_counts_v1';
const DEMO_MAX_PER_GAME = 2;
const ACTIVE_SESSION_TTL_MS = 15 * 60 * 1000;

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app, FIREBASE_CONFIG.firestoreDatabaseId);

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null
    }
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch (_) {
    return 'dev_mem_' + Date.now().toString(36);
  }
}

function getDeviceLabel() {
  const ua = navigator.userAgent || '';
  let os = 'Perangkat';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iPhone/iPad';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'Mac';
  else if (/Linux/i.test(ua)) os = 'Linux';
  let br = 'Browser';
  if (/Edg\//i.test(ua)) br = 'Edge';
  else if (/Chrome\//i.test(ua)) br = 'Chrome';
  else if (/Safari\//i.test(ua)) br = 'Safari';
  else if (/Firefox\//i.test(ua)) br = 'Firefox';
  return `${br} · ${os}`;
}

function loadAuthCache() {
  try { return JSON.parse(localStorage.getItem(AUTH_CACHE_KEY) || 'null'); } catch (_) { return null; }
}
function saveAuthCache(obj) {
  try {
    if (!obj) localStorage.removeItem(AUTH_CACHE_KEY);
    else localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(obj));
  } catch (_) {}
}
function setDirtySync(flag) {
  try {
    if (flag) localStorage.setItem(DIRTY_SYNC_KEY, '1');
    else localStorage.removeItem(DIRTY_SYNC_KEY);
  } catch (_) {}
}
function isDirtySync() {
  try { return localStorage.getItem(DIRTY_SYNC_KEY) === '1'; } catch (_) { return false; }
}
function sanitizeForFirestore(obj) {
  return JSON.parse(JSON.stringify(obj));
}
function todayDDMMYYYY() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

const MY_DEVICE_ID = getDeviceId();
const MY_DEVICE_LABEL = getDeviceLabel();

const DEFAULT_DEMO_COUNTS = { warnai: 0, meteor: 0, hitung: 0, jelajah: 0, puzzle: 0 };
function loadDemoCounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(DEMO_COUNTS_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      return {
        warnai: Number(raw.warnai) || 0,
        meteor: Number(raw.meteor) || 0,
        hitung: Number(raw.hitung) || 0,
        jelajah: Number(raw.jelajah) || 0,
        puzzle: Number(raw.puzzle) || 0
      };
    }
  } catch (_) {}
  return { ...DEFAULT_DEMO_COUNTS };
}
function saveDemoCounts() {
  try { localStorage.setItem(DEMO_COUNTS_KEY, JSON.stringify(demoCounts)); } catch (_) {}
}

let currentUser = null;
let authResolved = false;
let accessStatus = 'checking'; // 'checking' | 'signed_out' | 'unregistered' | 'device_limit' | 'device_conflict' | 'approved' | 'demo'
let demoModeActive = false;
let isSyncingFromCloud = false;
let demoCounts = loadDemoCounts();
let allowUnsub = null;
let syncTimer = null;
let timerSyncTimer = null;
let heartbeatTimer = null;
let adminRowsCache = [];

function normalizeEmail(e) {
  return String(e || '').trim().toLowerCase();
}
function checkIsAdmin() {
  return Boolean(currentUser && currentUser.emailVerified && normalizeEmail(currentUser.email) === ADMIN_EMAIL);
}
function isApproved() {
  return accessStatus === 'approved' && !demoModeActive;
}
function isDemoMode() {
  return demoModeActive || accessStatus !== 'approved';
}
function setHidden(id, hide) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('hidden', Boolean(hide));
}

function updateStartGateUI() {
  const authBox = document.getElementById('auth-gate-box');
  const authStatus = document.getElementById('auth-gate-status');
  const btnGoogle = document.getElementById('auth-btn-google');
  const btnDemo = document.getElementById('auth-btn-demo');
  const btnBuy = document.getElementById('auth-btn-buy');
  const btnSignOut = document.getElementById('auth-btn-signout');
  const playBtn = document.getElementById('ready-timer-start-btn');
  const startTimerBox = document.getElementById('ready-timer-remaining-wrap');
  const accountBar = document.getElementById('auth-account-bar');
  const accountEmail = document.getElementById('auth-account-email');
  const adminBtn = document.getElementById('btn-open-admin');
  const adminHeaderBtn = document.getElementById('hdr-admin-pill');
  const demoBanner = document.getElementById('demo-mode-banner');
  const parentEmail = document.getElementById('parent-auth-email');
  const parentSignOut = document.getElementById('parent-auth-signout');
  const parentSignIn = document.getElementById('parent-auth-signin');

  const email = currentUser ? normalizeEmail(currentUser.email) : '';
  const admin = checkIsAdmin();
  const approved = accessStatus === 'approved';

  if (accountEmail) accountEmail.textContent = email || '';
  if (accountBar) accountBar.style.display = currentUser ? 'flex' : 'none';
  if (adminBtn) adminBtn.classList.toggle('hidden', !admin);
  if (adminHeaderBtn) adminHeaderBtn.classList.toggle('hidden', !admin);
  if (demoBanner) demoBanner.classList.toggle('hidden', !demoModeActive);
  if (parentEmail) parentEmail.textContent = currentUser ? email : 'Belum login (Mode Demo)';
  if (parentSignOut) parentSignOut.classList.toggle('hidden', !currentUser);
  if (parentSignIn) parentSignIn.classList.toggle('hidden', Boolean(currentUser));

  if (authBox) authBox.style.display = (approved || demoModeActive) ? 'none' : 'flex';
  if (startTimerBox) startTimerBox.style.display = approved ? 'flex' : 'none';
  if (playBtn) playBtn.style.display = (approved || demoModeActive) ? 'block' : 'none';

  if (authStatus) {
    if (accessStatus === 'checking') {
      authStatus.textContent = 'Memeriksa status akun...';
      if (btnGoogle) btnGoogle.style.display = 'none';
      if (btnDemo) btnDemo.style.display = 'none';
      if (btnBuy) btnBuy.style.display = 'none';
      if (btnSignOut) btnSignOut.style.display = 'none';
    } else if (accessStatus === 'signed_out') {
      authStatus.textContent = `Login dengan Gmail orang tua yang terdaftar untuk akses penuh & sinkronisasi lintas perangkat (HP, tablet, PC).`;
      if (btnGoogle) btnGoogle.style.display = 'flex';
      if (btnDemo) btnDemo.style.display = 'block';
      if (btnBuy) btnBuy.style.display = 'block';
      if (btnSignOut) btnSignOut.style.display = 'none';
    } else if (accessStatus === 'unregistered') {
      authStatus.textContent = `Akun ${email} belum terdaftar untuk akses penuh ${APP_PRICE_LABEL}. Jika sudah bayar, kirim bukti transfer & email ini ke WhatsApp admin.`;
      if (btnGoogle) btnGoogle.style.display = 'none';
      if (btnDemo) btnDemo.style.display = 'block';
      if (btnBuy) btnBuy.style.display = 'block';
      if (btnSignOut) btnSignOut.style.display = 'block';
    } else if (accessStatus === 'device_limit') {
      authStatus.textContent = `Akun ${email} sudah terdaftar di 3 perangkat (maksimal). Hubungi admin lewat WhatsApp untuk reset perangkat.`;
      if (btnGoogle) btnGoogle.style.display = 'none';
      if (btnDemo) btnDemo.style.display = 'none';
      if (btnBuy) btnBuy.style.display = 'block';
      if (btnSignOut) btnSignOut.style.display = 'block';
    } else if (accessStatus === 'device_conflict') {
      authStatus.textContent = 'Akun sedang aktif di perangkat lain.';
      if (btnGoogle) btnGoogle.style.display = 'none';
      if (btnDemo) btnDemo.style.display = 'none';
      if (btnBuy) btnBuy.style.display = 'none';
      if (btnSignOut) btnSignOut.style.display = 'block';
    }
  }
}

function showDeviceConflictModal(label) {
  const el = document.getElementById('device-conflict-label');
  if (el) el.textContent = label || 'perangkat lain';
  setHidden('device-conflict-modal', false);
  if (typeof playTimerState !== 'undefined' && playTimerState.running) {
    playTimerState.running = false;
    if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
  }
}
function hideDeviceConflictModal() {
  setHidden('device-conflict-modal', true);
}

function openBuyWhatsApp() {
  const email = currentUser ? normalizeEmail(currentUser.email) : '';
  const msg = email
    ? `Halo admin, saya ingin membeli / mengaktifkan akses penuh ${APP_NAME} (${APP_PRICE_LABEL}). Email Gmail saya: ${email}`
    : `Halo admin, saya ingin membeli akses penuh ${APP_NAME} (${APP_PRICE_LABEL}).`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function openDemoLimitModal(reasonText) {
  const desc = document.getElementById('demo-limit-desc');
  if (desc && reasonText) desc.textContent = reasonText;
  setHidden('demo-limit-modal', false);
}

function isDemoGameExhausted(gameKey) {
  return (Number(demoCounts[gameKey]) || 0) >= DEMO_MAX_PER_GAME;
}

function showDemoExhausted(gameKey) {
  const labelMap = {
    warnai: 'Warnai Galaksi',
    meteor: 'Tangkis Meteor',
    hitung: 'Hitung Roket',
    jelajah: 'Jelajah Planet (Kartu Baca)',
    puzzle: 'Puzzle Roket'
  };
  openDemoLimitModal(`Batas Mode Demo untuk ${labelMap[gameKey] || 'permainan ini'} (${DEMO_MAX_PER_GAME} kali) sudah habis di perangkat ini. Beli akses penuh sekali bayar ${APP_PRICE_LABEL} untuk bermain tanpa batas & simpan progress di semua perangkat!`);
}

function checkDemoLimit(gameKey) {
  if (!isDemoMode()) return false;
  demoCounts[gameKey] = (Number(demoCounts[gameKey]) || 0) + 1;
  saveDemoCounts();
  if (demoCounts[gameKey] >= DEMO_MAX_PER_GAME) {
    showDemoExhausted(gameKey);
    return true;
  }
  return false;
}

function applyFreshDefaultState() {
  if (typeof DEFAULT_STATE === 'undefined') return;
  isSyncingFromCloud = true;
  state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  isSyncingFromCloud = false;
  refreshAppViews();
}

function applyCloudDoc(data) {
  if (!data) return;
  isSyncingFromCloud = true;
  try {
    if (data.gameState && typeof data.gameState === 'object') {
      const cloudPin = /^\d{6}$/.test(String(data.gameState.parentPin || '')) ? String(data.gameState.parentPin) : '';
      state = {
        ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
        ...data.gameState,
        parentPin: cloudPin,
        stats: { ...DEFAULT_STATE.stats, ...(data.gameState.stats || {}) },
        exploredSteps: { ...(data.gameState.exploredSteps || {}) },
        discoveries: { ...(data.gameState.discoveries || {}) }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    if (data.timerState && typeof data.timerState === 'object' && typeof playTimerState !== 'undefined') {
      playTimerState.remainingSec = typeof data.timerState.remainingSec === 'number' ? data.timerState.remainingSec : 600;
      playTimerState.cooldownEndAt = Number(data.timerState.cooldownEndAt) || 0;
      playTimerState.lastTickAt = Number(data.timerState.lastTickAt) || Date.now();
      if (typeof savePlayTimer === 'function') savePlayTimer(true);
    }
  } catch (_) {}
  isSyncingFromCloud = false;
  refreshAppViews();
}

function refreshAppViews() {
  if (typeof updateHeader === 'function') updateHeader();
  if (typeof renderPetaMisi === 'function') renderPetaMisi();
  if (typeof renderStickers === 'function') renderStickers();
  if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
}

async function pushToCloudNow() {
  if (!currentUser || !isApproved() || isSyncingFromCloud) return;
  if (!navigator.onLine) {
    setDirtySync(true);
    return;
  }
  const path = `${USERS_COLLECTION}/${currentUser.uid}`;
  try {
    const payload = {
      uid: currentUser.uid,
      email: normalizeEmail(currentUser.email),
      gameState: sanitizeForFirestore(state),
      timerState: sanitizeForFirestore(typeof playTimerState !== 'undefined' ? {
        remainingSec: Number(playTimerState.remainingSec) || 600,
        cooldownEndAt: Number(playTimerState.cooldownEndAt) || 0,
        lastTickAt: Number(playTimerState.lastTickAt) || Date.now()
      } : { remainingSec: 600, cooldownEndAt: 0, lastTickAt: Date.now() }),
      activeDeviceId: MY_DEVICE_ID,
      updatedAt: Date.now()
    };
    await setDoc(doc(db, USERS_COLLECTION, currentUser.uid), payload);
    setDirtySync(false);
  } catch (err) {
    setDirtySync(true);
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

function scheduleSync() {
  if (!currentUser || !isApproved() || isSyncingFromCloud) return;
  setDirtySync(true);
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { pushToCloudNow(); }, 900);
}
function scheduleTimerSync() {
  if (!currentUser || !isApproved() || isSyncingFromCloud) return;
  setDirtySync(true);
  clearTimeout(timerSyncTimer);
  timerSyncTimer = setTimeout(() => { pushToCloudNow(); }, 1500);
}

function startHeartbeat() {
  stopHeartbeat();
  heartbeatTimer = setInterval(async () => {
    if (!currentUser || !isApproved() || !navigator.onLine) return;
    const email = normalizeEmail(currentUser.email);
    try {
      await updateDoc(doc(db, ALLOW_COLLECTION, email), {
        activeSessionAt: Date.now(),
        updatedAt: Date.now()
      });
    } catch (_) {}
  }, 60 * 1000);
}
function stopHeartbeat() {
  if (heartbeatTimer) { clearInterval(heartbeatTimer); heartbeatTimer = null; }
}
function cleanupAllowListener() {
  if (allowUnsub) { try { allowUnsub(); } catch (_) {} allowUnsub = null; }
  stopHeartbeat();
}

async function loadAndBindUserCloud(user) {
  const path = `${USERS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, USERS_COLLECTION, user.uid));
    if (snap.exists()) {
      const cloudData = snap.data();
      const cloudPin = /^\d{6}$/.test(String(cloudData?.gameState?.parentPin || '')) ? String(cloudData.gameState.parentPin) : '';
      if (isDirtySync() && loadAuthCache()?.uid === user.uid) {
        // Always inherit valid 6-digit PIN from cloud if this device doesn't have one yet
        if (cloudPin && !/^\d{6}$/.test(String(state.parentPin || ''))) {
          state.parentPin = cloudPin;
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
        }
        await pushToCloudNow();
      } else {
        applyCloudDoc(cloudData);
      }
    } else {
      // Fresh start for newly activated buyer Gmail
      applyFreshDefaultState();
      await pushToCloudNow();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

async function claimActiveDevice(email, existingData, forceTakeOver = false) {
  const path = `${ALLOW_COLLECTION}/${email}`;
  const devices = Array.isArray(existingData.deviceIds) ? existingData.deviceIds.slice() : [];
  if (!devices.includes(MY_DEVICE_ID)) {
    if (devices.length >= 3) {
      accessStatus = 'device_limit';
      updateStartGateUI();
      return false;
    }
    devices.push(MY_DEVICE_ID);
  }
  const otherActive = existingData.activeDeviceId && existingData.activeDeviceId !== MY_DEVICE_ID;
  const recent = existingData.activeSessionAt && (Date.now() - Number(existingData.activeSessionAt)) < ACTIVE_SESSION_TTL_MS;
  if (otherActive && recent && !forceTakeOver) {
    accessStatus = 'device_conflict';
    updateStartGateUI();
    showDeviceConflictModal(existingData.activeDeviceLabel || 'perangkat lain');
    return false;
  }
  try {
    await updateDoc(doc(db, ALLOW_COLLECTION, email), {
      deviceIds: devices,
      activeDeviceId: MY_DEVICE_ID,
      activeDeviceLabel: MY_DEVICE_LABEL,
      activeSessionAt: Date.now(),
      updatedAt: Date.now()
    });
    hideDeviceConflictModal();
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
    return false;
  }
}

function attachAllowListener(email) {
  cleanupAllowListener();
  allowUnsub = onSnapshot(
    doc(db, ALLOW_COLLECTION, email),
    snap => {
      if (!snap.exists()) {
        if (!checkIsAdmin()) {
          accessStatus = 'unregistered';
          saveAuthCache(null);
          updateStartGateUI();
        }
        return;
      }
      const data = snap.data();
      if (!data.active && !checkIsAdmin()) {
        accessStatus = 'unregistered';
        saveAuthCache(null);
        updateStartGateUI();
        return;
      }
      if (data.activeDeviceId && data.activeDeviceId !== MY_DEVICE_ID && accessStatus === 'approved') {
        const recent = data.activeSessionAt && (Date.now() - Number(data.activeSessionAt)) < ACTIVE_SESSION_TTL_MS;
        if (recent) {
          accessStatus = 'device_conflict';
          updateStartGateUI();
          showDeviceConflictModal(data.activeDeviceLabel || 'perangkat lain');
        }
      }
    },
    err => handleFirestoreError(err, OperationType.GET, `${ALLOW_COLLECTION}/${email}`)
  );
}

async function verifyAndActivateUser(user) {
  cleanupAllowListener();
  currentUser = user;
  demoModeActive = false;

  if (!user) {
    accessStatus = 'signed_out';
    saveAuthCache(null);
    updateStartGateUI();
    return;
  }

  const email = normalizeEmail(user.email);
  const admin = checkIsAdmin();

  if (!navigator.onLine) {
    const cache = loadAuthCache();
    if (cache && cache.uid === user.uid && cache.approved) {
      accessStatus = 'approved';
      updateStartGateUI();
      if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
      return;
    }
    accessStatus = 'signed_out';
    updateStartGateUI();
    if (typeof showToast === 'function') showToast('Perlu koneksi internet untuk login pertama kali.');
    return;
  }

  accessStatus = 'checking';
  updateStartGateUI();

  try {
    const allowRef = doc(db, ALLOW_COLLECTION, email);
    const snap = await getDoc(allowRef);
    let data = snap.exists() ? snap.data() : null;

    if (!data && admin) {
      data = {
        email,
        active: true,
        name: 'Admin Misi Antariksa',
        whatsapp: '085772777344',
        paidDate: todayDDMMYYYY(),
        note: 'Akun admin',
        deviceIds: [MY_DEVICE_ID],
        activeDeviceId: MY_DEVICE_ID,
        activeDeviceLabel: MY_DEVICE_LABEL,
        activeSessionAt: Date.now(),
        updatedAt: Date.now()
      };
      await setDoc(allowRef, data);
    }

    if (!data || (!data.active && !admin)) {
      accessStatus = 'unregistered';
      saveAuthCache(null);
      updateStartGateUI();
      return;
    }

    const claimed = await claimActiveDevice(email, data, false);
    if (!claimed) return;

    accessStatus = 'approved';
    saveAuthCache({ uid: user.uid, email, approved: true, cachedAt: Date.now() });
    await loadAndBindUserCloud(user);
    attachAllowListener(email);
    startHeartbeat();
    updateStartGateUI();
    if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${ALLOW_COLLECTION}/${email}`);
    accessStatus = 'unregistered';
    updateStartGateUI();
  }
}

async function takeOverDevice() {
  if (!currentUser) return;
  const email = normalizeEmail(currentUser.email);
  try {
    const snap = await getDoc(doc(db, ALLOW_COLLECTION, email));
    if (!snap.exists()) return;
    const claimed = await claimActiveDevice(email, snap.data(), true);
    if (claimed) {
      accessStatus = 'approved';
      saveAuthCache({ uid: currentUser.uid, email, approved: true, cachedAt: Date.now() });
      await loadAndBindUserCloud(currentUser);
      attachAllowListener(email);
      startHeartbeat();
      updateStartGateUI();
      if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
      if (typeof showToast === 'function') showToast('Sesi dipindahkan ke perangkat ini!');
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${ALLOW_COLLECTION}/${email}`);
  }
}

async function signInGoogle() {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = err && err.code ? err.code : '';
    if (['auth/popup-blocked', 'auth/unauthorized-domain', 'auth/cancelled-popup-request'].includes(code)) {
      if (typeof showToast === 'function') showToast('Popup login diblokir atau domain belum diizinkan di Firebase Auth.');
    } else if (code !== 'auth/popup-closed-by-user') {
      if (typeof showToast === 'function') showToast(`Gagal login Google: ${code || err.message}`);
    }
  }
}

async function signOutUser() {
  cleanupAllowListener();
  saveAuthCache(null);
  setDirtySync(false);
  demoModeActive = false;
  try { await signOut(auth); } catch (_) {}
  accessStatus = 'signed_out';
  currentUser = null;
  hideDeviceConflictModal();
  if (typeof playTimerState !== 'undefined') playTimerState.running = false;
  updateStartGateUI();
  if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
}

function enterDemoMode() {
  demoModeActive = true;
  demoCounts = loadDemoCounts();
  // Lock Demo Mode to Planet 1 (Hutan Belantara)
  if (typeof state !== 'undefined') {
    state.planetIdx = 0;
    state.maxPlanetReached = 0;
    state.unlockAll = false;
  }
  updateStartGateUI();
  const readyModal = document.getElementById('ready-timer-modal');
  if (readyModal) readyModal.classList.add('hidden');
  if (typeof playTimerState !== 'undefined') {
    playTimerState.running = true;
    playTimerState.lastTickAt = Date.now();
  }
  if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
  if (typeof renderPetaMisi === 'function') renderPetaMisi();
  const allExhausted = Object.keys(DEFAULT_DEMO_COUNTS).every(k => isDemoGameExhausted(k));
  if (allExhausted) {
    openDemoLimitModal(`Semua kuota Mode Demo (${DEMO_MAX_PER_GAME} kali per game) sudah habis di perangkat ini. Beli akses penuh sekali bayar ${APP_PRICE_LABEL} untuk bermain tanpa batas & simpan progress di semua perangkat!`);
  } else if (typeof showToast === 'function') {
    showToast(`Mode Demo aktif: Planet Hutan & maks ${DEMO_MAX_PER_GAME}× per game.`);
  }
}

// =========================================================================
// SECRET ADMIN PANEL (ONLY FOR bhre.wij@gmail.com)
// =========================================================================
function renderAdminList(filterText = '') {
  const listEl = document.getElementById('admin-users-list');
  const countEl = document.getElementById('admin-users-count');
  if (!listEl) return;
  const q = String(filterText || '').trim().toLowerCase();
  const rows = adminRowsCache
    .filter(r => !q || (r.email || '').includes(q) || (r.name || '').toLowerCase().includes(q) || (r.whatsapp || '').includes(q))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (countEl) countEl.textContent = `${rows.length} / ${adminRowsCache.length} akun`;
  if (!rows.length) {
    listEl.innerHTML = '<div class="text-xs text-[var(--muted-foreground)] text-center py-3">Belum ada akun yang cocok.</div>';
    return;
  }

  listEl.innerHTML = '';
  rows.forEach(r => {
    const devCount = Array.isArray(r.deviceIds) ? r.deviceIds.length : 0;
    const card = document.createElement('div');
    card.className = 'border rounded-xl p-2.5 space-y-1.5';
    card.style.borderColor = '#CFD7E2';
    card.style.background = r.active ? '#FAF8F3' : 'rgba(201,116,94,0.10)';
    card.innerHTML = `
      <div style="min-width:0">
        <div class="text-xs font-bold" style="word-break:break-all;color:#243044">${r.email}</div>
        <div class="text-[11px]" style="color:#566375">${r.name || '-'} · WA: ${r.whatsapp || '-'} · Bayar: ${r.paidDate || '-'}</div>
        ${r.note ? `<div class="text-[11px]" style="color:#566375">${r.note}</div>` : ''}
        <div class="text-[11px] font-bold" style="color:${r.active ? '#3F6F4E' : '#9E4E3A'}">${r.active ? 'Aktif' : 'Nonaktif'} · Perangkat: ${devCount}/3</div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button type="button" data-act="toggle" class="border rounded-xl px-2.5 py-1 text-[11px] font-bold bg-white" style="border-color:#CFD7E2">${r.active ? 'Nonaktifkan' : 'Aktifkan'}</button>
        <button type="button" data-act="resetdev" class="border rounded-xl px-2.5 py-1 text-[11px] font-bold bg-white" style="border-color:#CFD7E2">Reset Perangkat</button>
        ${r.email !== ADMIN_EMAIL ? '<button type="button" data-act="delete" class="border rounded-xl px-2.5 py-1 text-[11px] font-bold" style="border-color:#D9A79B;color:#9E4E3A;background:rgba(201,116,94,0.12)">Hapus</button>' : ''}
      </div>
    `;
    card.querySelector('[data-act="toggle"]').addEventListener('click', () => adminToggleUser(r));
    card.querySelector('[data-act="resetdev"]').addEventListener('click', () => adminResetDevices(r.email));
    const delBtn = card.querySelector('[data-act="delete"]');
    if (delBtn) delBtn.addEventListener('click', () => adminDeleteUser(r.email));
    listEl.appendChild(card);
  });
}

async function loadAdminUsers() {
  if (!checkIsAdmin()) return;
  const listEl = document.getElementById('admin-users-list');
  if (listEl) listEl.innerHTML = '<div class="text-xs text-center py-3" style="color:#566375">Memuat daftar pembeli...</div>';
  try {
    const snap = await getDocs(collection(db, ALLOW_COLLECTION));
    adminRowsCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const searchEl = document.getElementById('admin-search-input');
    renderAdminList(searchEl ? searchEl.value : '');
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, ALLOW_COLLECTION);
    if (listEl) listEl.innerHTML = '<div class="text-xs" style="color:#9E4E3A">Gagal memuat daftar. Pastikan firestore.rules sudah dipublikasikan.</div>';
  }
}

async function adminAddOrUpdateUser(e) {
  if (e) e.preventDefault();
  if (!checkIsAdmin()) return;
  const emailEl = document.getElementById('admin-add-email');
  const nameEl = document.getElementById('admin-add-name');
  const waEl = document.getElementById('admin-add-wa');
  const dateEl = document.getElementById('admin-add-date');
  const noteEl = document.getElementById('admin-add-note');
  const email = normalizeEmail(emailEl ? emailEl.value : '');
  if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
    if (typeof showToast === 'function') showToast('Format email Gmail tidak valid.');
    return;
  }
  const existing = adminRowsCache.find(r => r.email === email);
  const payload = {
    email,
    active: true,
    name: String((nameEl && nameEl.value) || '').trim().slice(0, 100),
    whatsapp: String((waEl && waEl.value) || '').trim().slice(0, 30),
    paidDate: String((dateEl && dateEl.value) || todayDDMMYYYY()).trim().slice(0, 20),
    note: String((noteEl && noteEl.value) || '').trim().slice(0, 300),
    deviceIds: existing && Array.isArray(existing.deviceIds) ? existing.deviceIds.slice(0, 3) : [],
    activeDeviceId: existing ? (existing.activeDeviceId || '') : '',
    activeDeviceLabel: existing ? (existing.activeDeviceLabel || '') : '',
    activeSessionAt: existing ? (Number(existing.activeSessionAt) || 0) : 0,
    updatedAt: Date.now()
  };
  try {
    await setDoc(doc(db, ALLOW_COLLECTION, email), payload);
    if (emailEl) emailEl.value = '';
    if (nameEl) nameEl.value = '';
    if (waEl) waEl.value = '';
    if (noteEl) noteEl.value = '';
    if (dateEl) dateEl.value = todayDDMMYYYY();
    if (typeof showToast === 'function') showToast(`Akun ${email} diaktifkan untuk ${APP_NAME}!`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${ALLOW_COLLECTION}/${email}`);
    if (typeof showToast === 'function') showToast('Gagal menyimpan akun pembeli.');
  }
}

async function adminToggleUser(row) {
  if (!checkIsAdmin()) return;
  try {
    await updateDoc(doc(db, ALLOW_COLLECTION, row.email), { active: !row.active, updatedAt: Date.now() });
    if (typeof showToast === 'function') showToast(`${row.email} ${!row.active ? 'diaktifkan' : 'dinonaktifkan'}.`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${ALLOW_COLLECTION}/${row.email}`);
  }
}

async function adminResetDevices(email) {
  if (!checkIsAdmin()) return;
  try {
    await updateDoc(doc(db, ALLOW_COLLECTION, email), {
      deviceIds: [], activeDeviceId: '', activeDeviceLabel: '', activeSessionAt: 0, updatedAt: Date.now()
    });
    if (typeof showToast === 'function') showToast(`Daftar perangkat ${email} direset (0/3).`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${ALLOW_COLLECTION}/${email}`);
  }
}

async function adminDeleteUser(email) {
  if (!checkIsAdmin() || email === ADMIN_EMAIL) return;
  if (!window.confirm(`Hapus ${email} dari daftar pembeli ${APP_NAME}?`)) return;
  try {
    await deleteDoc(doc(db, ALLOW_COLLECTION, email));
    if (typeof showToast === 'function') showToast(`${email} dihapus dari allowlist.`);
    await loadAdminUsers();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${ALLOW_COLLECTION}/${email}`);
  }
}

function openAdminModal() {
  if (!checkIsAdmin()) return;
  const dateEl = document.getElementById('admin-add-date');
  if (dateEl && !dateEl.value) dateEl.value = todayDDMMYYYY();
  const pm = document.getElementById('parent-modal');
  if (pm) pm.classList.add('hidden');
  setHidden('admin-panel-modal', false);
  loadAdminUsers();
}

window.AuthSync = {
  isReady: () => authResolved,
  isDemoMode,
  isApproved,
  isAdmin: checkIsAdmin,
  checkDemoLimit,
  isDemoGameExhausted,
  showDemoExhausted,
  openDemoLimitModal,
  openBuyWhatsApp,
  scheduleSync,
  scheduleTimerSync,
  pushNow: pushToCloudNow,
  signInGoogle,
  signOutUser,
  enterDemoMode,
  takeOverDevice,
  openAdminModal,
  getEmail: () => (currentUser ? normalizeEmail(currentUser.email) : '')
};

function bindAuthUI() {
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
  on('auth-btn-google', 'click', signInGoogle);
  on('auth-btn-demo', 'click', enterDemoMode);
  on('auth-btn-buy', 'click', openBuyWhatsApp);
  on('auth-btn-signout', 'click', signOutUser);
  on('auth-account-signout', 'click', signOutUser);
  on('parent-auth-signout', 'click', signOutUser);
  on('parent-auth-signin', 'click', signInGoogle);
  on('demo-banner-login', 'click', () => {
    demoModeActive = false;
    updateStartGateUI();
    if (typeof renderPlayTimerUI === 'function') renderPlayTimerUI();
    const sm = document.getElementById('ready-timer-modal');
    if (sm) sm.classList.remove('hidden');
  });
  on('demo-banner-buy', 'click', openBuyWhatsApp);
  on('demo-limit-buy', 'click', openBuyWhatsApp);
  on('demo-limit-login', 'click', () => {
    setHidden('demo-limit-modal', true);
    demoModeActive = false;
    updateStartGateUI();
    const sm = document.getElementById('ready-timer-modal');
    if (sm) sm.classList.remove('hidden');
    signInGoogle();
  });
  on('demo-limit-close', 'click', () => setHidden('demo-limit-modal', true));
  on('device-takeover-btn', 'click', takeOverDevice);
  on('device-conflict-signout', 'click', signOutUser);
  on('btn-open-admin', 'click', openAdminModal);
  on('hdr-admin-pill', 'click', openAdminModal);
  on('admin-close', 'click', () => setHidden('admin-panel-modal', true));
  on('admin-add-form', 'submit', adminAddOrUpdateUser);
  on('admin-search-input', 'input', e => renderAdminList(e.target.value));
  on('admin-refresh-btn', 'click', loadAdminUsers);

  window.addEventListener('online', () => {
    if (currentUser && isApproved() && isDirtySync()) pushToCloudNow();
    if (currentUser && !isApproved()) verifyAndActivateUser(currentUser);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindAuthUI);
} else {
  bindAuthUI();
}

onAuthStateChanged(auth, user => {
  authResolved = true;
  verifyAndActivateUser(user);
});
