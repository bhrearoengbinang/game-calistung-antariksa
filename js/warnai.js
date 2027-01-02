
function getPaintTank() {
  if (typeof state.paintTank !== 'number' || isNaN(state.paintTank)) state.paintTank = 100;
  return Math.max(0, Math.min(100, state.paintTank));
}
function renderPaintTankUI() {
  const pct = Math.round(getPaintTank());
  const txt = document.getElementById('paint-tank-text');
  const bar = document.getElementById('paint-tank-bar');
  const ref = document.getElementById('paint-refill-status');
  if (txt) txt.textContent = `${pct}%`;
  if (bar) {
    bar.style.width = `${pct}%`;
    bar.style.background = pct <= 0 ? '#C86455' : pct <= 25 ? '#D99B43' : 'linear-gradient(90deg, #5D90B5, #7EA886)';
  }
  const prog = Math.max(0, state.paintRefillProgress || 0);
  if (ref) {
    ref.textContent = pct <= 0
      ? `Habis! Tulis kata (+33% / kata)`
      : `Isi ulang: +33% / kata`;
  }
}
function consumePaintTank(amount) {
  if (state.unlockAll) return true;
  const cur = getPaintTank();
  if (cur <= 0) {
    sfx.softNo();
    const need = 1;
    showToast(`Tangki cat habis! Selesaikan menulis 1 kata dulu untuk mengisi ulang.`);
    speak('Tangki cat sudah habis. Ayo belajar menulis dulu untuk mengisi ulang!');
    renderPaintTankUI();
    return false;
  }
  state.paintTank = Math.max(0, cur - amount);
  saveState();
  renderPaintTankUI();
  return true;
}

'use strict';
// =========================================================================
// 10. TAB 2 — BACA & WARNAI (8 SHEETS + 4 MAGIC BRUSH SKILLS!)
// =========================================================================
const SHEET_ORDER = [
  { key: 'roket',     tier: 1, icon: 'rocket',        label: 'Roket' },
  { key: 'planet',    tier: 1, icon: 'planet',        label: 'Planet' },
  { key: 'kucing',    tier: 1, icon: 'astronaut',     label: 'Astronot' },
  { key: 'ufo',       tier: 1, icon: 'ufo',           label: 'UFO Lucu' },
  { key: 'monster',   tier: 2, icon: 'seamonster',    label: 'Monster Laut' },
  { key: 'robot',     tier: 2, icon: 'robot',         label: 'Robot Mars' },
  { key: 'naga',      tier: 2, icon: 'dragon',        label: 'Naga Bintang' },
  { key: 'kastil',    tier: 2, icon: 'rainbowplanet', label: 'Kastil Bulan' },
  { key: 'catastro',  tier: 3, icon: 'cat_astro',     label: 'Kucing Astronot' },
  { key: 'rover',     tier: 3, icon: 'rover',         label: 'Mobil Bulan' },
  { key: 'satellite', tier: 3, icon: 'satellite',     label: 'Satelit' },
  { key: 'moon',      tier: 3, icon: 'moon',          label: 'Bulan Sabit' },
  { key: 'octopus',   tier: 4, icon: 'octopus',       label: 'Gurita' },
  { key: 'telescope', tier: 4, icon: 'telescope',     label: 'Teleskop' },
  { key: 'submarine', tier: 4, icon: 'submarine',     label: 'Kapal Selam' },
  { key: 'comet',     tier: 4, icon: 'comet',         label: 'Komet Bintang' }
];

const SHEETS = {
  roket: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><circle class="color-region" data-rid="moon" cx="72" cy="84" r="34" fill="#FFFFFF"/><polygon class="color-region" data-rid="star" points="330,85 338,104 358,106 343,119 347,139 330,128 313,139 317,119 302,106 322,104" fill="#FFFFFF"/><path class="color-region" data-rid="fire" d="M174 216 Q200 282 226 216 Q210 236 200 226 Q190 236 174 216 Z" fill="#FFFFFF"/><path class="color-region" data-rid="fins" d="M158 164 L118 214 L158 210 Z M242 164 L282 214 L242 210 Z" fill="#FFFFFF"/><path class="color-region" data-rid="body" d="M158 106 C158 76 178 46 200 32 C222 46 242 76 242 106 L242 216 L158 216 Z" fill="#FFFFFF"/><path class="color-region" data-rid="nose" d="M164 92 C172 64 185 44 200 32 C215 44 228 64 236 92 Z" fill="#FFFFFF"/><rect class="color-region" data-rid="stripe" x="158" y="186" width="84" height="18" fill="#FFFFFF"/><circle class="color-region" data-rid="window" cx="200" cy="142" r="24" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#B9B2A4"><circle cx="48" cy="48" r="3"/><circle cx="348" cy="60" r="3.5"/><circle cx="72" cy="185" r="2.5"/><circle cx="330" cy="215" r="3"/><circle cx="110" cy="70" r="2"/><circle cx="295" cy="95" r="2.5"/></g><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="72" cy="84" r="34"/><polygon points="330,85 338,104 358,106 343,119 347,139 330,128 313,139 317,119 302,106 322,104"/><path d="M174 216 Q200 282 226 216 Q210 236 200 226 Q190 236 174 216 Z"/><path d="M158 164 L118 214 L158 210 Z M242 164 L282 214 L242 210 Z"/><path d="M158 106 C158 76 178 46 200 32 C222 46 242 76 242 106 L242 216 L158 216 Z"/><path d="M164 92 L236 92" fill="none"/><rect x="158" y="186" width="84" height="18"/><circle cx="200" cy="142" r="24"/></g><circle cx="63" cy="78" r="3.2" fill="#2F3746"/><circle cx="79" cy="78" r="3.2" fill="#2F3746"/><path d="M64 90 Q71 97 78 90" fill="none" stroke="#2F3746" stroke-width="2.6" stroke-linecap="round"/><circle cx="193" cy="138" r="3" fill="#2F3746"/><circle cx="207" cy="138" r="3" fill="#2F3746"/><path d="M193 148 Q200 155 207 148" fill="none" stroke="#2F3746" stroke-width="2.6" stroke-linecap="round"/></svg>`
  },
  planet: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><path class="color-region" data-rid="nebula" d="M40 245 Q65 215 100 228 Q130 205 162 232 Q185 225 196 248 Q182 272 120 270 Q52 272 40 245 Z" fill="#FFFFFF"/><circle class="color-region" data-rid="mini" cx="326" cy="76" r="28" fill="#FFFFFF"/><path class="color-region" data-rid="moon" d="M78 52 A32 32 0 1 0 105 98 A24 24 0 1 1 78 52 Z" fill="#FFFFFF"/><g transform="rotate(-15 205 152)"><path class="color-region" data-rid="ring" d="M77 152 A128 36 0 0 1 333 152 L299 152 A94 20 0 0 0 111 152 Z" fill="#FFFFFF"/></g><circle class="color-region" data-rid="planet" cx="205" cy="152" r="62" fill="#FFFFFF"/><path class="color-region" data-rid="band" d="M146 132 Q205 118 264 132 L266 154 Q205 140 144 154 Z" fill="#FFFFFF"/><g transform="rotate(-15 205 152)"><path class="color-region" data-rid="ringfront" d="M77 152 A128 36 0 0 0 333 152 L299 152 A94 20 0 0 1 111 152 Z" fill="#FFFFFF"/></g><polygon class="color-region" data-rid="star" points="324,205 332,224 352,226 337,239 341,259 324,248 307,259 311,239 296,226 316,224" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M40 245 Q65 215 100 228 Q130 205 162 232 Q185 225 196 248 Q182 272 120 270 Q52 272 40 245 Z"/><circle cx="326" cy="76" r="28"/><path d="M78 52 A32 32 0 1 0 105 98 A24 24 0 1 1 78 52 Z"/><g transform="rotate(-15 205 152)"><path d="M77 152 A128 36 0 0 1 333 152 L299 152 A94 20 0 0 0 111 152 Z" stroke="none"/><path d="M77 152 A128 36 0 0 1 333 152 M111 152 A94 20 0 0 1 299 152" fill="none"/></g><circle cx="205" cy="152" r="62"/><path d="M146 132 Q205 118 264 132 M144 154 Q205 140 266 154" fill="none"/><g transform="rotate(-15 205 152)"><path d="M77 152 A128 36 0 0 0 333 152 L299 152 A94 20 0 0 1 111 152 Z" stroke="none"/><path d="M77 152 A128 36 0 0 0 333 152 M111 152 A94 20 0 0 0 299 152" fill="none"/></g><polygon points="324,205 332,224 352,226 337,239 341,259 324,248 307,259 311,239 296,226 316,224"/></g><circle cx="188" cy="142" r="3.6" fill="#2F3746"/><circle cx="222" cy="142" r="3.6" fill="#2F3746"/><path d="M194 159 Q205 169 216 159" fill="none" stroke="#2F3746" stroke-width="3" stroke-linecap="round"/></svg>`
  },
  kucing: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><path class="color-region" data-rid="ground" d="M-4 242 Q200 205 404 242 L404 304 L-4 304 Z" fill="#FFFFFF"/><path class="color-region" data-rid="flag" d="M304 132 L366 146 L304 168 Z" fill="#FFFFFF"/><rect class="color-region" data-rid="pack" x="142" y="156" width="116" height="62" rx="16" fill="#FFFFFF"/><path class="color-region" data-rid="suit" d="M160 156 L240 156 L252 238 L216 238 L210 212 L190 212 L184 238 L148 238 Z" fill="#FFFFFF"/><rect class="color-region" data-rid="badge" x="180" y="172" width="40" height="24" rx="6" fill="#FFFFFF"/><circle class="color-region" data-rid="helmet" cx="200" cy="108" r="56" fill="#FFFFFF"/><path class="color-region" data-rid="cat" d="M168 96 L172 68 L190 84 Q200 81 210 84 L228 68 L232 96 A36 33 0 1 1 168 96 Z" fill="#FFFFFF"/><polygon class="color-region" data-rid="star" points="78,66 85,84 104,86 89,98 93,117 78,106 63,117 67,98 52,86 71,84" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M-4 242 Q200 205 404 242 L404 304 L-4 304 Z"/><line x1="304" y1="128" x2="304" y2="232" fill="none" stroke-width="4"/><path d="M304 132 L366 146 L304 168 Z"/><rect x="142" y="156" width="116" height="62" rx="16"/><path d="M160 156 L240 156 L252 238 L216 238 L210 212 L190 212 L184 238 L148 238 Z"/><rect x="180" y="172" width="40" height="24" rx="6"/><circle cx="200" cy="108" r="56"/><path d="M168 96 L172 68 L190 84 Q200 81 210 84 L228 68 L232 96 A36 33 0 1 1 168 96 Z"/><polygon points="78,66 85,84 104,86 89,98 93,117 78,106 63,117 67,98 52,86 71,84"/></g><circle cx="187" cy="108" r="3.5" fill="#2F3746"/><circle cx="213" cy="108" r="3.5" fill="#2F3746"/><polygon points="196,115 204,115 200,120" fill="#2F3746"/><path d="M192 124 Q200 130 208 124" fill="none" stroke="#2F3746" stroke-width="2.6" stroke-linecap="round"/></svg>`
  },
  ufo: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><circle class="color-region" data-rid="moon" cx="68" cy="68" r="28" fill="#FFFFFF"/><path class="color-region" data-rid="hill" d="M-4 248 Q200 218 404 248 L404 304 L-4 304 Z" fill="#FFFFFF"/><polygon class="color-region" data-rid="beam" points="164,174 236,174 282,256 118,256" fill="#FFFFFF"/><path class="color-region" data-rid="dome" d="M138 134 A62 56 0 0 1 262 134 Z" fill="#FFFFFF"/><circle class="color-region" data-rid="alien" cx="200" cy="107" r="24" fill="#FFFFFF"/><ellipse class="color-region" data-rid="saucer" cx="200" cy="150" rx="116" ry="30" fill="#FFFFFF"/><circle class="color-region" data-rid="lights" cx="132" cy="150" r="10" fill="#FFFFFF"/><circle class="color-region" data-rid="lights2" cx="200" cy="158" r="10" fill="#FFFFFF"/><circle class="color-region" data-rid="lights3" cx="268" cy="150" r="10" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="68" cy="68" r="28"/><path d="M-4 248 Q200 218 404 248 L404 304 L-4 304 Z"/><polygon points="164,174 236,174 282,256 118,256" stroke-dasharray="6 5" stroke-width="3"/><path d="M138 134 A62 56 0 0 1 262 134 Z"/><line x1="187" y1="86" x2="179" y2="71" fill="none"/><line x1="213" y1="86" x2="221" y2="71" fill="none"/><circle cx="200" cy="107" r="24"/><ellipse cx="200" cy="150" rx="116" ry="30"/><circle cx="132" cy="150" r="10"/><circle cx="200" cy="158" r="10"/><circle cx="268" cy="150" r="10"/></g><circle cx="178" cy="69" r="4" fill="#2F3746"/><circle cx="222" cy="69" r="4" fill="#2F3746"/><circle cx="192" cy="104" r="3.4" fill="#2F3746"/><circle cx="208" cy="104" r="3.4" fill="#2F3746"/><path d="M193 114 Q200 120 207 114" fill="none" stroke="#2F3746" stroke-width="2.5" stroke-linecap="round"/></svg>`
  },
  monster: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><circle class="color-region" data-rid="sun" cx="348" cy="50" r="24" fill="#FFFFFF"/><path class="color-region" data-rid="island" d="M22 194 Q78 136 140 194 Z" fill="#FFFFFF"/><path class="color-region" data-rid="lake" d="M-4 190 Q100 174 200 190 Q300 206 404 190 L404 304 L-4 304 Z" fill="#FFFFFF"/><path class="color-region" data-rid="hump1" d="M78 214 A34 32 0 0 1 146 214 Z" fill="#FFFFFF"/><path class="color-region" data-rid="hump2" d="M148 214 A38 36 0 0 1 224 214 Z" fill="#FFFFFF"/><path class="color-region" data-rid="head" d="M236 214 Q236 112 276 92 A28 24 0 1 1 304 126 Q282 146 280 214 Z" fill="#FFFFFF"/><polygon class="color-region" data-rid="fishtail" points="66,256 48,244 48,268" fill="#FFFFFF"/><ellipse class="color-region" data-rid="fish" cx="92" cy="256" rx="26" ry="14" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="348" cy="50" r="24"/><path d="M22 194 Q78 136 140 194 Z"/><path d="M-4 190 Q100 174 200 190 Q300 206 404 190 L404 304 L-4 304 Z"/><path d="M78 214 A34 32 0 0 1 146 214 Z"/><path d="M148 214 A38 36 0 0 1 224 214 Z"/><path d="M236 214 Q236 112 276 92 A28 24 0 1 1 304 126 Q282 146 280 214 Z"/><polygon points="66,256 48,244 48,268"/><ellipse cx="92" cy="256" rx="26" ry="14"/><path d="M20 228 Q70 218 120 228 M260 248 Q315 238 370 248" fill="none" stroke-width="2.5"/></g><circle cx="295" cy="100" r="3.8" fill="#2F3746"/><path d="M286 113 Q298 121 310 112" fill="none" stroke="#2F3746" stroke-width="2.6" stroke-linecap="round"/><circle cx="104" cy="253" r="2.8" fill="#2F3746"/></svg>`
  },
  robot: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><path class="color-region" data-rid="mesa" d="M20 225 L55 155 L118 155 L146 225 Z M278 225 L306 164 L366 164 L390 225 Z" fill="#FFFFFF"/><path class="color-region" data-rid="marsground" d="M-4 224 Q200 202 404 224 L404 304 L-4 304 Z" fill="#FFFFFF"/><rect class="color-region" data-rid="arms" x="108" y="156" width="38" height="18" rx="8" fill="#FFFFFF"/><rect class="color-region" data-rid="arms2" x="254" y="156" width="38" height="18" rx="8" fill="#FFFFFF"/><circle class="color-region" data-rid="w1" cx="164" cy="246" r="18" fill="#FFFFFF"/><circle class="color-region" data-rid="w2" cx="236" cy="246" r="18" fill="#FFFFFF"/><rect class="color-region" data-rid="body" x="142" y="146" width="116" height="84" rx="14" fill="#FFFFFF"/><rect class="color-region" data-rid="screen" x="166" y="166" width="68" height="36" rx="8" fill="#FFFFFF"/><circle class="color-region" data-rid="bulb" cx="200" cy="36" r="12" fill="#FFFFFF"/><rect class="color-region" data-rid="head" x="150" y="62" width="100" height="72" rx="16" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M20 225 L55 155 L118 155 L146 225 Z M278 225 L306 164 L366 164 L390 225 Z"/><path d="M-4 224 Q200 202 404 224 L404 304 L-4 304 Z"/><rect x="108" y="156" width="38" height="18" rx="8"/><rect x="254" y="156" width="38" height="18" rx="8"/><circle cx="164" cy="246" r="18"/><circle cx="236" cy="246" r="18"/><rect x="142" y="146" width="116" height="84" rx="14"/><rect x="166" y="166" width="68" height="36" rx="8"/><line x1="200" y1="48" x2="200" y2="62" fill="none"/><circle cx="200" cy="36" r="12"/><rect x="150" y="62" width="100" height="72" rx="16"/></g><circle cx="178" cy="94" r="6" fill="#2F3746"/><circle cx="222" cy="94" r="6" fill="#2F3746"/><path d="M180 116 Q200 124 220 116" fill="none" stroke="#2F3746" stroke-width="3" stroke-linecap="round"/><circle cx="164" cy="246" r="6" fill="#2F3746"/><circle cx="236" cy="246" r="6" fill="#2F3746"/></svg>`
  },
  naga: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><path class="color-region" data-rid="wingL" d="M168 156 L78 86 L94 176 L154 186 Z" fill="#FFFFFF"/><path class="color-region" data-rid="wingR" d="M232 156 L322 86 L306 176 L246 186 Z" fill="#FFFFFF"/><path class="color-region" data-rid="tail" d="M226 226 Q286 246 312 204 Q282 266 218 244 Z" fill="#FFFFFF"/><ellipse class="color-region" data-rid="body" cx="200" cy="196" rx="52" ry="60" fill="#FFFFFF"/><ellipse class="color-region" data-rid="belly" cx="200" cy="206" rx="30" ry="38" fill="#FFFFFF"/><polygon class="color-region" data-rid="horn1" points="172,78 164,46 188,72" fill="#FFFFFF"/><polygon class="color-region" data-rid="horn2" points="228,78 236,46 212,72" fill="#FFFFFF"/><circle class="color-region" data-rid="head" cx="200" cy="112" r="42" fill="#FFFFFF"/><polygon class="color-region" data-rid="star" points="76,220 83,238 102,240 87,252 91,271 76,260 61,271 65,252 50,240 69,238" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M168 156 L78 86 L94 176 L154 186 Z"/><path d="M232 156 L322 86 L306 176 L246 186 Z"/><path d="M226 226 Q286 246 312 204 Q282 266 218 244 Z"/><ellipse cx="200" cy="196" rx="52" ry="60"/><ellipse cx="200" cy="206" rx="30" ry="38"/><polygon points="172,78 164,46 188,72"/><polygon points="228,78 236,46 212,72"/><circle cx="200" cy="112" r="42"/><polygon points="76,220 83,238 102,240 87,252 91,271 76,260 61,271 65,252 50,240 69,238"/></g><circle cx="185" cy="108" r="4" fill="#2F3746"/><circle cx="215" cy="108" r="4" fill="#2F3746"/><path d="M188 126 Q200 136 212 126" fill="none" stroke="#2F3746" stroke-width="2.8" stroke-linecap="round"/></svg>`
  },
  kastil: {
    fill: `<svg id="svg-fill-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><rect class="color-region" data-rid="sky" x="0" y="0" width="400" height="300" fill="#F7F3EA"/><circle class="color-region" data-rid="planetbg" cx="348" cy="54" r="22" fill="#FFFFFF"/><path class="color-region" data-rid="moonfloor" d="M-4 242 Q200 212 404 242 L404 304 L-4 304 Z" fill="#FFFFFF"/><rect class="color-region" data-rid="towerC" x="172" y="84" width="56" height="72" fill="#FFFFFF"/><polygon class="color-region" data-rid="roofC" points="164,84 200,32 236,84" fill="#FFFFFF"/><rect class="color-region" data-rid="wall" x="122" y="138" width="156" height="106" fill="#FFFFFF"/><rect class="color-region" data-rid="towerL" x="82" y="112" width="46" height="132" fill="#FFFFFF"/><rect class="color-region" data-rid="towerR" x="272" y="112" width="46" height="132" fill="#FFFFFF"/><polygon class="color-region" data-rid="roofL" points="76,112 105,66 134,112" fill="#FFFFFF"/><polygon class="color-region" data-rid="roofR" points="266,112 295,66 324,112" fill="#FFFFFF"/><path class="color-region" data-rid="gate" d="M174 244 L174 196 A26 26 0 0 1 226 196 L226 244 Z" fill="#FFFFFF"/></svg>`,
    outline: `<svg id="svg-outline-el" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" class="w-full h-full block"><g fill="#FFFFFF" stroke="#2F3746" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="348" cy="54" rx="34" ry="8" transform="rotate(-16 348 54)"/><circle cx="348" cy="54" r="22"/><path d="M316 64 Q348 70 380 44" fill="none" stroke-width="3"/><path d="M-4 242 Q200 212 404 242 L404 304 L-4 304 Z"/><rect x="172" y="84" width="56" height="62"/><polygon points="164,84 200,32 236,84"/><circle cx="200" cy="110" r="10"/><rect x="122" y="138" width="156" height="106"/><rect x="82" y="112" width="46" height="132"/><rect x="272" y="112" width="46" height="132"/><polygon points="76,112 105,66 134,112"/><polygon points="266,112 295,66 324,112"/><circle cx="105" cy="148" r="8"/><circle cx="295" cy="148" r="8"/><path d="M174 244 L174 196 A26 26 0 0 1 226 196 L226 244 Z"/></g></svg>`
  }
};

const WRITE_WORDS = [
  { icon: 'v:kuda', parts: ['KU', 'DA'], spoken: 'Kuda' },
  { icon: 'v:bola', parts: ['BO', 'LA'], spoken: 'Bola' },
  { icon: 'v:buku', parts: ['BU', 'KU'], spoken: 'Buku' },
  { icon: 'v:baju', parts: ['BA', 'JU'], spoken: 'Baju' },
  { icon: 'v:topi', parts: ['TO', 'PI'], spoken: 'Topi' },
  { icon: 'v:pita', parts: ['PI', 'TA'], spoken: 'Pita' },
  { icon: 'v:dadu', parts: ['DA', 'DU'], spoken: 'Dadu' },
  { icon: 'v:batu', parts: ['BA', 'TU'], spoken: 'Batu' },
  { icon: 's:earth', parts: ['BU', 'MI'], spoken: 'Bumi' },
  { icon: 'u:flame', parts: ['A', 'PI'],  spoken: 'Api' },
  { icon: 'v:sapi', parts: ['SA', 'PI'], spoken: 'Sapi' },
  { icon: 'v:roda', parts: ['RO', 'DA'], spoken: 'Roda' },
  { icon: 'v:biru', parts: ['BI', 'RU'], spoken: 'Biru' },
  { icon: 'v:mata', parts: ['MA', 'TA'], spoken: 'Mata' },
  { icon: 'v:gigi', parts: ['GI', 'GI'], spoken: 'Gigi' },
  { icon: 'v:kaki', parts: ['KA', 'KI'], spoken: 'Kaki' },
  { icon: 'v:jari', parts: ['JA', 'RI'], spoken: 'Jari' },
  { icon: 'v:tali', parts: ['TA', 'LI'], spoken: 'Tali' },
  { icon: 'v:kaca', parts: ['KA', 'CA'], spoken: 'Kaca' },
  { icon: 'v:meja', parts: ['ME', 'JA'], spoken: 'Meja' },
  { icon: 'v:roti', parts: ['RO', 'TI'], spoken: 'Roti' },
  { icon: 'v:susu', parts: ['SU', 'SU'], spoken: 'Susu' },
  { icon: 'v:kopi', parts: ['KO', 'PI'], spoken: 'Kopi' },
  { icon: 'v:gula', parts: ['GU', 'LA'], spoken: 'Gula' },
  { icon: 'v:labu', parts: ['LA', 'BU'], spoken: 'Labu' },
  { icon: 'v:sate', parts: ['SA', 'TE'], spoken: 'Sate' },
  { icon: 'v:cabe', parts: ['CA', 'BE'], spoken: 'Cabe' },
  { icon: 'v:rusa', parts: ['RU', 'SA'], spoken: 'Rusa' },
  { icon: 'v:lele', parts: ['LE', 'LE'], spoken: 'Lele' },
  { icon: 's:dragon', parts: ['NA', 'GA'], spoken: 'Naga' },
  { icon: 'v:palu', parts: ['PA', 'LU'], spoken: 'Palu' },
  { icon: 'v:paku', parts: ['PA', 'KU'], spoken: 'Paku' },
  { icon: 'v:sapu', parts: ['SA', 'PU'], spoken: 'Sapu' },
  { icon: 'v:kayu', parts: ['KA', 'YU'], spoken: 'Kayu' },
  { icon: 'v:dasi', parts: ['DA', 'SI'], spoken: 'Dasi' },
  { icon: 'v:tisu', parts: ['TI', 'SU'], spoken: 'Tisu' }
];
const RAINBOW_PASTELS = ['#D97766', '#E09F5A', '#E6C567', '#7EA886', '#6FA3C7', '#9B89B3', '#D995A5'];

let currentSheetKey = 'roket', selectedPaintColor = PALETTE[0].hex, bacaTool = 'brush', activeBrushSkill = 'watercolor', bacaBrushSize = 0.044;
let sheetFills = {}, sheetBrushStrokes = {};
SHEET_ORDER.forEach(s => { sheetFills[s.key] = {}; sheetBrushStrokes[s.key] = []; });

const TIER_KEYS = {
  1: ['roket', 'planet', 'kucing', 'ufo'],
  2: ['monster', 'robot', 'naga', 'kastil'],
  3: ['catastro', 'rover', 'satellite', 'moon'],
  4: ['octopus', 'telescope', 'submarine', 'comet']
};
function isTier2SheetsUnlocked() {
  return state.unlockAll || TIER_KEYS[1].every(k => state.completedSheets.includes(k));
}
function isTier3SheetsUnlocked() {
  return state.unlockAll || TIER_KEYS[2].every(k => state.completedSheets.includes(k));
}
function isTier4SheetsUnlocked() {
  return state.unlockAll || TIER_KEYS[3].every(k => state.completedSheets.includes(k));
}
function isSheetTierUnlocked(tier) {
  if (tier <= 1) return true;
  if (tier === 2) return isTier2SheetsUnlocked();
  if (tier === 3) return isTier3SheetsUnlocked();
  if (tier === 4) return isTier4SheetsUnlocked();
  return false;
}

function renderMagicSkillBar() {
  const bar = document.getElementById('magic-skill-bar');
  bar.innerHTML = '';
  BRUSH_SKILLS.forEach(sk => {
    const unlocked = isBrushSkillUnlocked(sk.id);
    const active = unlocked && activeBrushSkill === sk.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-1.5 py-1.5 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center leading-tight transition';
    btn.style.borderColor = active ? '#6FA3C7' : 'var(--border)';
    btn.style.background = active ? 'rgba(111, 163, 199, 0.24)' : '';
    btn.style.opacity = unlocked ? '1' : '0.78';
    const _skIc = sk.icon || 'u:sparkle';
    const _skHtml = _skIc.startsWith('s:') ? stickerIcon(_skIc.slice(2), 14)
      : _skIc.startsWith('u:') ? uiIcon(_skIc.slice(2), 14)
      : uiIcon(sk.iconId || 'sparkle', 14);
    btn.innerHTML = unlocked
      ? `<span class="inline-flex items-center gap-1">${_skHtml}<span>${sk.name}</span></span>`
      : `<span class="inline-flex items-center gap-1">${uiIcon('lock', 12)}<span>${sk.name}</span></span><span class="text-[10px] font-extrabold inline-flex items-center gap-0.5">${sk.cost} ${coinSVG(11)}</span>`;
    btn.addEventListener('click', () => {
      if (!unlocked) {
        if (state.coins >= sk.cost) {
          state.coins -= sk.cost;
          state.ownedBrushSkills = state.ownedBrushSkills || ['watercolor'];
          if (!state.ownedBrushSkills.includes(sk.id)) state.ownedBrushSkills.push(sk.id);
          activeBrushSkill = sk.id;
          checkAchievements(); saveState(); sfx.chest();
          renderMagicSkillBar(); syncBrushPreview(); setBacaTool('brush');
          showToast(`Kuas ${sk.name} berhasil dibeli (${sk.cost} Koin)!`);
        } else {
          sfx.softNo();
          showToast(`Butuh ${sk.cost} Koin untuk membeli skill ${sk.name}!`);
        }
        return;
      }
      activeBrushSkill = sk.id;
      setBacaTool('brush');
      sfx.pop();
      renderMagicSkillBar();
      syncBrushPreview();
    });
    bar.appendChild(btn);
  });
}

function renderSheetSelector() {
  const grid = document.getElementById('sheet-selector-grid');
  grid.innerHTML = '';
  const t1Done = TIER_KEYS[1].filter(k => state.completedSheets.includes(k)).length;
  const t2Done = TIER_KEYS[2].filter(k => state.completedSheets.includes(k)).length;
  const t3Done = TIER_KEYS[3].filter(k => state.completedSheets.includes(k)).length;
  const statusEl = document.getElementById('sheet-unlock-status');
  if (statusEl) {
    if (isTier4SheetsUnlocked()) {
      statusEl.textContent = 'Semua 16 kertas mewarnai terbuka!';
    } else if (isTier3SheetsUnlocked()) {
      statusEl.textContent = `Bab 3: ${t3Done}/4 selesai — buka gambar 13–16!`;
    } else if (isTier2SheetsUnlocked()) {
      statusEl.textContent = `Bab 2: ${t2Done}/4 selesai — buka gambar 9–12!`;
    } else {
      statusEl.textContent = `Bab 1: ${t1Done}/4 selesai — buka gambar 5–8!`;
    }
  }

  SHEET_ORDER.forEach(item => {
    const locked = !isSheetTierUnlocked(item.tier);
    const done = state.completedSheets.includes(item.key);
    const active = item.key === currentSheetKey;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-2 py-1.5 rounded-xl border border-[var(--border)] text-[11px] font-bold flex items-center justify-center gap-1 transition truncate';
    btn.style.background = active ? 'rgba(111, 163, 199, 0.24)' : done ? 'rgba(126, 168, 134, 0.16)' : '';
    btn.style.borderColor = active ? '#6FA3C7' : done ? '#7EA886' : '';
    btn.style.opacity = locked ? '0.52' : '1';
    btn.innerHTML = locked
      ? `${uiIcon('lock', 13)}<span class="truncate">${item.label}</span>`
      : `${stickerIcon(item.icon, 16)}<span class="truncate">${item.label}</span>${done ? uiIcon('check', 12) : ''}`;
    btn.addEventListener('click', () => {
      if (locked) {
        sfx.softNo();
        const prevTier = item.tier - 1;
        const prevDone = TIER_KEYS[prevTier].filter(k => state.completedSheets.includes(k)).length;
        showToast(`Selesaikan ${4 - prevDone} gambar Bab ${prevTier} lagi lalu tekan "Selesai Warnai" untuk membuka ${item.label}!`);
        return;
      }
      sfx.pop(); renderSheet(item.key);
    });
    grid.appendChild(btn);
  });
  const finBtn = document.getElementById('baca-finish-sheet-btn');
  const curDone = state.completedSheets.includes(currentSheetKey);
  finBtn.innerHTML = `<span class="inline-flex items-center gap-1.5 justify-center">${uiIcon('check', 15)}<span>${curDone ? 'Gambar Ini Sudah Selesai!' : 'Selesai Warnai Gambar Ini!'}</span></span>`;
  finBtn.style.background = curDone ? 'rgba(126, 168, 134, 0.26)' : 'rgba(230, 197, 103, 0.28)';
}

function isColorUnlocked(id) { return state.unlockAll || state.unlockedColors.includes(id); }
function pickNextLockedColor() { const c = PALETTE.find(x => !isColorUnlocked(x.id)); return c ? c.id : null; }
let targetUnlockColorId = null;

function renderPaintPalette() {
  const wrap = document.getElementById('paint-palette');
  wrap.innerHTML = '';
  PALETTE.forEach(col => {
    const unlocked = isColorUnlocked(col.id), sel = unlocked && selectedPaintColor === col.hex;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = unlocked ? col.name : `Terkunci: ${col.name}`;
    btn.className = 'relative h-10 sm:h-9 rounded-xl border-2 transition flex items-center justify-center';
    btn.style.background = col.hex;
    btn.style.borderColor = sel ? 'var(--foreground)' : 'rgba(59,66,82,0.22)';
    btn.style.transform = sel ? 'scale(1.08)' : '';
    btn.style.opacity = unlocked ? '1' : '0.45';
    if (!unlocked) btn.innerHTML = `<span class="inline-flex items-center justify-center bg-white/85 rounded-full p-0.5">${uiIcon('lock', 12)}</span>`;
    else if (sel) btn.innerHTML = '<span class="text-xs bg-white/85 text-stone-800 rounded-full px-1 font-bold leading-tight">✓</span>';
    btn.addEventListener('click', () => {
      if (unlocked) {
        selectedPaintColor = col.hex;
        if (bacaTool === 'eraser') setBacaTool('brush');
        sfx.pop(); renderPaintPalette(); syncBrushPreview();
      } else if (state.coins >= COLOR_COST) {
        state.coins -= COLOR_COST;
        if (!state.unlockedColors.includes(col.id)) state.unlockedColors.push(col.id);
        selectedPaintColor = col.hex;
        if (bacaTool === 'eraser') setBacaTool('brush');
        checkAchievements(); saveState(); sfx.chest();
        renderPaintPalette(); syncBrushPreview();
        showToast(`Warna ${col.name} berhasil dibeli (${COLOR_COST} Koin)!`);
      } else {
        targetUnlockColorId = col.id; updateBacaTargetBanner(); sfx.softNo();
        showToast(`Butuh ${COLOR_COST} Koin untuk membeli warna ${col.name}!`);
      }
    });
    wrap.appendChild(btn);
  });
  updateBacaTargetBanner();
}

function updateBacaTargetBanner() {
  if (!targetUnlockColorId || isColorUnlocked(targetUnlockColorId)) targetUnlockColorId = pickNextLockedColor();
  const sw = document.getElementById('baca-reward-swatch'), tx = document.getElementById('baca-reward-text');
  if (targetUnlockColorId) {
    const col = PALETTE.find(c => c.id === targetUnlockColorId);
    sw.style.background = col.hex; tx.innerHTML = `Tulis kata untuk +3 Koin<br/>Cat ${col.name} = ${COLOR_COST} Koin`;
  } else {
    sw.style.background = '#E6C567'; tx.textContent = 'Semua cat terbuka! Tulis untuk bintang & koin!';
  }
}

const COLORING_SHEET_IMG = {
  roket:     './assets/coloring/col_rocket.png',
  planet:    './assets/coloring/col_planet.png',
  kucing:    './assets/coloring/col_astronaut.png',
  ufo:       './assets/coloring/col_ufo.png',
  monster:   './assets/coloring/col_seamonster.png',
  robot:     './assets/coloring/col_robot.png',
  naga:      './assets/coloring/col_dragon.png',
  kastil:    './assets/coloring/col_castle.png',
  catastro:  './assets/coloring/col_catastro.png',
  rover:     './assets/coloring/col_rover.png',
  satellite: './assets/coloring/col_satellite.png',
  moon:      './assets/coloring/col_moon.png',
  octopus:   './assets/coloring/col_octopus.png',
  telescope: './assets/coloring/col_telescope.png',
  submarine: './assets/coloring/col_submarine.png',
  comet:     './assets/coloring/col_comet.png'
};

const _colBarrierCache = {};
const _colImgCache = {};
const _sheetFillCanvasData = {};
const FILL_W = 960, FILL_H = 720;

function _hexToRgba(hex) {
  const h = (hex || '#5D90B5').replace('#', '');
  const v = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(v, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

function _loadColOutline(key, cb) {
  const src = COLORING_SHEET_IMG[key];
  if (!src) return;
  if (_colBarrierCache[key] && _colImgCache[key]) {
    cb(_colImgCache[key], _colBarrierCache[key]);
    return;
  }
  const img = new Image();
  img.onload = () => {
    const off = document.createElement('canvas');
    off.width = FILL_W; off.height = FILL_H;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    // Compute exact aspect-ratio preserving fit with 28px padding (ZERO stretching!)
    const pad = 28;
    const scale = Math.min((FILL_W - pad * 2) / img.naturalWidth, (FILL_H - pad * 2) / img.naturalHeight);
    const dw = Math.round(img.naturalWidth * scale);
    const dh = Math.round(img.naturalHeight * scale);
    const dx = Math.round((FILL_W - dw) / 2);
    const dy = Math.round((FILL_H - dh) / 2);
    ctx.drawImage(img, dx, dy, dw, dh);
    const d = ctx.getImageData(0, 0, FILL_W, FILL_H).data;
    const barrier = new Uint8Array(FILL_W * FILL_H);
    for (let i = 0; i < FILL_W * FILL_H; i++) {
      // Any pixel belonging to the dark ink outline seals the region cleanly
      if (d[i * 4 + 3] >= 95) barrier[i] = 1;
    }
    _colImgCache[key] = off;
    _colBarrierCache[key] = barrier;
    cb(off, barrier);
  };
  img.src = src;
}

function _floodFillCanvas(canvas, barrier, startX, startY, hexColor) {
  if (startX < 0 || startY < 0 || startX >= FILL_W || startY >= FILL_H) return false;
  const startIdx = startY * FILL_W + startX;
  if (barrier[startIdx]) return false;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, FILL_W, FILL_H);
  const data = imgData.data;
  const [nr, ng, nb, na] = _hexToRgba(hexColor);

  const visited = new Uint8Array(FILL_W * FILL_H);
  const queue = new Int32Array(FILL_W * FILL_H);
  let head = 0, tail = 0;
  queue[tail++] = startIdx;
  visited[startIdx] = 1;

  while (head < tail) {
    const idx = queue[head++];
    const p = idx * 4;
    data[p] = nr; data[p + 1] = ng; data[p + 2] = nb; data[p + 3] = na;

    const x = idx % FILL_W;
    const y = (idx - x) / FILL_W;

    if (x > 0) {
      const ni = idx - 1;
      if (!visited[ni]) {
        if (!barrier[ni]) { visited[ni] = 1; queue[tail++] = ni; }
        else { const np = ni * 4; data[np] = nr; data[np + 1] = ng; data[np + 2] = nb; data[np + 3] = na; visited[ni] = 1; }
      }
    }
    if (x < FILL_W - 1) {
      const ni = idx + 1;
      if (!visited[ni]) {
        if (!barrier[ni]) { visited[ni] = 1; queue[tail++] = ni; }
        else { const np = ni * 4; data[np] = nr; data[np + 1] = ng; data[np + 2] = nb; data[np + 3] = na; visited[ni] = 1; }
      }
    }
    if (y > 0) {
      const ni = idx - FILL_W;
      if (!visited[ni]) {
        if (!barrier[ni]) { visited[ni] = 1; queue[tail++] = ni; }
        else { const np = ni * 4; data[np] = nr; data[np + 1] = ng; data[np + 2] = nb; data[np + 3] = na; visited[ni] = 1; }
      }
    }
    if (y < FILL_H - 1) {
      const ni = idx + FILL_W;
      if (!visited[ni]) {
        if (!barrier[ni]) { visited[ni] = 1; queue[tail++] = ni; }
        else { const np = ni * 4; data[np] = nr; data[np + 1] = ng; data[np + 2] = nb; data[np + 3] = na; visited[ni] = 1; }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return true;
}

function renderSheet(key) {
  currentSheetKey = key;
  const fillEl = document.getElementById('svg-fill-container');
  const outEl = document.getElementById('svg-outline-container');

  if (COLORING_SHEET_IMG[key]) {
    fillEl.innerHTML = `<canvas id="baca-fill-canvas" width="${FILL_W}" height="${FILL_H}" class="w-full h-full cursor-pointer" style="display:block"></canvas>`;
    outEl.innerHTML = `<canvas id="baca-outline-canvas" width="${FILL_W}" height="${FILL_H}" class="w-full h-full pointer-events-none" style="display:block"></canvas>`;
    const fCanvas = document.getElementById('baca-fill-canvas');
    const oCanvas = document.getElementById('baca-outline-canvas');
    const fCtx = fCanvas.getContext('2d', { willReadFrequently: true });
    if (_sheetFillCanvasData[key]) {
      fCtx.putImageData(_sheetFillCanvasData[key], 0, 0);
    }
    _loadColOutline(key, (outlineOff, barrier) => {
      if (currentSheetKey !== key) return;
      const oCtx = oCanvas.getContext('2d');
      oCtx.clearRect(0, 0, FILL_W, FILL_H);
      oCtx.drawImage(outlineOff, 0, 0);

      fCanvas.onclick = e => {
        if (bacaTool !== 'fill') return;
        const rect = fCanvas.getBoundingClientRect();
        const px = Math.floor(((e.clientX - rect.left) / rect.width) * FILL_W);
        const py = Math.floor(((e.clientY - rect.top) / rect.height) * FILL_H);
        if (barrier[py * FILL_W + px]) return;
        if (!consumePaintTank(5.1)) return;
        const ok = _floodFillCanvas(fCanvas, barrier, px, py, selectedPaintColor);
        if (ok) {
          _sheetFillCanvasData[key] = fCtx.getImageData(0, 0, FILL_W, FILL_H);
          const countKey = `r_${Math.floor(px / 8)}_${Math.floor(py / 8)}`;
          sheetFills[key][countKey] = selectedPaintColor;
          sfx.paint(); updateColoredCount();
        }
      };
    });
  } else {
    fillEl.innerHTML = SHEETS[key].fill;
    outEl.innerHTML = SHEETS[key].outline;
    const fills = sheetFills[key];
    fillEl.querySelectorAll('.color-region').forEach(el => {
      const rid = el.dataset.rid;
      if (fills[rid]) el.setAttribute('fill', fills[rid]);
      el.addEventListener('click', () => {
        if (bacaTool !== 'fill') return;
        if (!consumePaintTank(5.1)) return;
        el.setAttribute('fill', selectedPaintColor);
        fills[rid] = selectedPaintColor;
        sfx.paint(); updateColoredCount();
      });
    });
  }
  renderSheetSelector(); updateColoredCount(); redrawBacaBrush();
}

function updateColoredCount() {
  const f = Object.keys(sheetFills[currentSheetKey]).length;
  const b = sheetBrushStrokes[currentSheetKey].filter(s => !s.erase).length;
  document.getElementById('baca-colored-count').textContent = (f + b) ? `${f} isi · ${b} goresan` : 'Siap diwarnai';
}

function setBacaTool(tool) {
  bacaTool = tool;
  ['brush','fill','eraser'].forEach(t => {
    const b = document.getElementById(`baca-mode-${t}`);
    b.style.background = tool === t ? 'rgba(111, 163, 199, 0.24)' : '';
    b.style.borderColor = tool === t ? '#6FA3C7' : '';
  });
  document.getElementById('baca-brush-canvas').style.pointerEvents = (tool === 'brush' || tool === 'eraser') ? 'auto' : 'none';
  document.getElementById('baca-brush-options').style.opacity = tool === 'fill' ? '0.45' : '1';
}

// Magic Brush Renderer (Supports Watercolor, Glitter Stars, Rainbow Cycle, and Nebula Glow!)
function drawMagicStrokes(ctx, w, h, strokes) {
  ctx.clearRect(0, 0, w, h);
  strokes.forEach(st => {
    if (st.pts.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st.erase) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1; ctx.lineWidth = st.size * w * 1.15; ctx.strokeStyle = '#000';
      ctx.beginPath(); ctx.moveTo(st.pts[0].x * w, st.pts[0].y * h);
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x * w, st.pts[i].y * h);
      ctx.stroke();
    } else if (st.skill === 'rainbow') {
      ctx.globalAlpha = 0.62; ctx.lineWidth = st.size * w;
      for (let i = 1; i < st.pts.length; i++) {
        const col = RAINBOW_PASTELS[Math.floor(i / 4) % RAINBOW_PASTELS.length];
        ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = Math.max(3, w * 0.01);
        ctx.beginPath();
        ctx.moveTo(st.pts[i - 1].x * w, st.pts[i - 1].y * h);
        ctx.lineTo(st.pts[i].x * w, st.pts[i].y * h);
        ctx.stroke();
      }
    } else {
      ctx.globalAlpha = st.skill === 'glow' ? 0.72 : 0.56;
      ctx.lineWidth = st.size * w;
      ctx.strokeStyle = st.color;
      ctx.shadowColor = st.color;
      ctx.shadowBlur = st.skill === 'glow' ? Math.max(12, w * 0.032) : Math.max(4, w * 0.012);
      ctx.beginPath(); ctx.moveTo(st.pts[0].x * w, st.pts[0].y * h);
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x * w, st.pts[i].y * h);
      ctx.stroke();

      if (st.skill === 'glitter') {
        ctx.shadowBlur = 0; ctx.globalAlpha = 0.92;
        for (let i = 0; i < st.pts.length; i += 4) {
          const p = st.pts[i];
          const ox = ((i * 17) % 11 - 5) * (w * 0.003);
          const oy = ((i * 29) % 11 - 5) * (w * 0.003);
          const px = p.x * w + ox, py = p.y * h + oy, r = Math.max(2.5, w * 0.008);
          ctx.fillStyle = i % 8 === 0 ? '#E6C567' : '#FFF8E0';
          ctx.beginPath();
          ctx.moveTo(px, py - r); ctx.lineTo(px + r * 0.35, py - r * 0.35);
          ctx.lineTo(px + r, py); ctx.lineTo(px + r * 0.35, py + r * 0.35);
          ctx.lineTo(px, py + r); ctx.lineTo(px - r * 0.35, py + r * 0.35);
          ctx.lineTo(px - r, py); ctx.lineTo(px - r * 0.35, py - r * 0.35);
          ctx.closePath(); ctx.fill();
        }
      }
    }
    ctx.restore();
  });
}

const bacaCanvas = document.getElementById('baca-brush-canvas');
const bacaCtx = bacaCanvas.getContext('2d');
let bacaDrawing = false, bacaCurrentStroke = null;

function resizeBacaBrushCanvas() { if (ensureCanvasSize(bacaCanvas, bacaCtx)) redrawBacaBrush(); }
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => resizeBacaBrushCanvas()).observe(bacaCanvas);

function redrawBacaBrush() {
  const dims = ensureCanvasSize(bacaCanvas, bacaCtx);
  if (dims) drawMagicStrokes(bacaCtx, dims.w, dims.h, sheetBrushStrokes[currentSheetKey] || []);
}
function getNormPt(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
}

bacaCanvas.addEventListener('pointerdown', e => {
  if (bacaTool !== 'brush' && bacaTool !== 'eraser') return;
  if (bacaTool === 'brush' && !state.unlockAll && getPaintTank() <= 0) {
    consumePaintTank(1);
    return;
  }
  ensureCanvasSize(bacaCanvas, bacaCtx);
  try { bacaCanvas.setPointerCapture(e.pointerId); } catch (_) {}
  bacaDrawing = true;
  const pt = getNormPt(bacaCanvas, e);
  bacaCurrentStroke = { color: selectedPaintColor, size: bacaBrushSize, skill: activeBrushSkill, erase: bacaTool === 'eraser', pts: [pt, pt] };
  sheetBrushStrokes[currentSheetKey].push(bacaCurrentStroke);
  redrawBacaBrush(); updateColoredCount();
});
bacaCanvas.addEventListener('pointermove', e => {
  if (!bacaDrawing || !bacaCurrentStroke) return;
  const pt = getNormPt(bacaCanvas, e);
  const last = bacaCurrentStroke.pts[bacaCurrentStroke.pts.length - 1];
  const dist = last ? Math.hypot(pt.x - last.x, pt.y - last.y) : 0;
  if (bacaTool === 'brush' && dist > 0.002) {
    if (!state.unlockAll) {
      const cur = getPaintTank();
      if (cur <= 0) {
        bacaDrawing = false;
        bacaCurrentStroke = null;
        sfx.softNo();
        const need = 1;
        showToast(`Tangki cat habis! Selesaikan menulis 1 kata dulu untuk mengisi ulang.`);
        speak('Tangki cat sudah habis. Ayo belajar menulis dulu untuk mengisi ulang!');
        renderPaintTankUI();
        return;
      }
      // Kurangi cat secara realtime sebanding dengan panjang geseran kuas
      state.paintTank = Math.max(0, cur - dist * 10.625);
      renderPaintTankUI();
    }
  }
  bacaCurrentStroke.pts.push(pt);
  redrawBacaBrush();
});
bacaCanvas.addEventListener('pointerup', () => { if (bacaDrawing) { bacaDrawing = false; bacaCurrentStroke = null; saveState(); } });
bacaCanvas.addEventListener('pointercancel', () => { bacaDrawing = false; bacaCurrentStroke = null; });

function syncBrushPreview() {
  const slider = document.getElementById('baca-brush-slider'), dot = document.getElementById('baca-brush-dot');
  if (!slider || !dot) return;
  const val = parseInt(slider.value, 10) || 44;
  bacaBrushSize = val / 1000;
  const px = Math.max(5, Math.min(24, Math.round(5 + ((val - 12) / 78) * 18)));
  dot.style.width = `${px}px`; dot.style.height = `${px}px`;
  dot.style.background = bacaTool === 'eraser' ? '#9CA3AF'
    : activeBrushSkill === 'rainbow' ? 'linear-gradient(135deg,#D97766,#E6C567,#7EA886,#6FA3C7)' : selectedPaintColor;
}

document.getElementById('baca-mode-brush').addEventListener('click', () => { sfx.pop(); setBacaTool('brush'); syncBrushPreview(); });
document.getElementById('baca-mode-fill').addEventListener('click', () => { sfx.pop(); setBacaTool('fill'); syncBrushPreview(); });
document.getElementById('baca-mode-eraser').addEventListener('click', () => { sfx.pop(); setBacaTool('eraser'); syncBrushPreview(); });
document.getElementById('baca-brush-slider').addEventListener('input', () => { syncBrushPreview(); if (bacaTool === 'fill') setBacaTool('brush'); });
document.getElementById('baca-clear-btn').addEventListener('click', () => {
  sheetFills[currentSheetKey] = {}; sheetBrushStrokes[currentSheetKey] = [];
  delete _sheetFillCanvasData[currentSheetKey];
  renderSheet(currentSheetKey); sfx.pop();
});

document.getElementById('baca-finish-sheet-btn').addEventListener('click', () => {
  const f = Object.keys(sheetFills[currentSheetKey]).length;
  const b = sheetBrushStrokes[currentSheetKey].filter(s => !s.erase).length;
  if (f + b < 2) {
    sfx.softNo(); showToast('Warnai gambarnya dulu beberapa bagian ya sebelum ditandai selesai!');
    speak('Ayo warnai gambarnya dulu sedikit ya!'); return;
  }
  const wasT2 = isTier2SheetsUnlocked();
  const wasT3 = isTier3SheetsUnlocked();
  const wasT4 = isTier4SheetsUnlocked();
  const firstTime = !state.completedSheets.includes(currentSheetKey);
  if (firstTime) state.completedSheets.push(currentSheetKey);
  renderSheetSelector();
  const unlockedNewTier =
    (!wasT2 && isTier2SheetsUnlocked()) ? 'Bab 2 (gambar 5–8)' :
    (!wasT3 && isTier3SheetsUnlocked()) ? 'Bab 3 (gambar 9–12)' :
    (!wasT4 && isTier4SheetsUnlocked()) ? 'Bab 4 (gambar 13–16)' : '';
  sfx.success();
  if (unlockedNewTier) {
    awardMissionReward(`4 gambar selesai! ${unlockedNewTier} sekarang TERBUKA!`, 2, 4, true);
    speak('Hore! Empat gambar mewarnai rahasia sekarang sudah terbuka!');
  } else if (firstTime) {
    const meta = SHEET_ORDER.find(s => s.key === currentSheetKey);
    awardMissionReward(`Gambar ${meta ? meta.label : ''} selesai diwarnai!`, 1, 2);
    speak('Keren sekali! Gambar mewarnaimu sudah selesai!');
  } else {
    showToast('Gambar ini sudah selesai diwarnai! Kamu boleh pilih gambar lain atau simpan hasilnya.');
  }
});

document.getElementById('baca-save-art').addEventListener('click', () => {
  const fCanvas = document.getElementById('baca-fill-canvas');
  const oCanvas = document.getElementById('baca-outline-canvas');
  if (fCanvas && oCanvas) {
    const out = document.createElement('canvas'); out.width = FILL_W; out.height = FILL_H;
    const octx = out.getContext('2d');
    octx.fillStyle = '#F7F3EA'; octx.fillRect(0, 0, FILL_W, FILL_H);
    octx.drawImage(fCanvas, 0, 0);
    const bc = document.createElement('canvas'); bc.width = FILL_W; bc.height = FILL_H;
    drawMagicStrokes(bc.getContext('2d'), FILL_W, FILL_H, sheetBrushStrokes[currentSheetKey] || []);
    octx.save(); octx.globalCompositeOperation = 'multiply';
    octx.drawImage(bc, 0, 0);
    octx.drawImage(oCanvas, 0, 0);
    octx.restore();
    const a = document.createElement('a'); a.download = `antariksa-${currentSheetKey}.png`; a.href = out.toDataURL('image/png'); a.click();
    sfx.success(); showToast('Gambar cat air tersimpan!');
    return;
  }
  const fillEl = document.getElementById('svg-fill-el'), outEl = document.getElementById('svg-outline-el');
  if (!fillEl || !outEl) return;
  const ser = new XMLSerializer();
  const loadSvg = el => new Promise(res => {
    const u = URL.createObjectURL(new Blob([ser.serializeToString(el)], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image(); img.onload = () => { URL.revokeObjectURL(u); res(img); }; img.src = u;
  });
  Promise.all([loadSvg(fillEl), loadSvg(outEl)]).then(([imgF, imgO]) => {
    const out = document.createElement('canvas'); out.width = 800; out.height = 600;
    const octx = out.getContext('2d'); octx.drawImage(imgF, 0, 0, 800, 600);
    const bc = document.createElement('canvas'); bc.width = 800; bc.height = 600;
    drawMagicStrokes(bc.getContext('2d'), 800, 600, sheetBrushStrokes[currentSheetKey] || []);
    octx.save(); octx.globalCompositeOperation = 'multiply'; octx.drawImage(bc, 0, 0); octx.drawImage(imgO, 0, 0, 800, 600); octx.restore();
    const a = document.createElement('a'); a.download = `cat-air-${currentSheetKey}-${formatDateDDMMYYYY().replace(/\//g, '-')}.png`;
    a.href = out.toDataURL('image/png'); a.click(); sfx.success(); showToast('Gambar cat airmu berhasil disimpan!');
  });
});

// Write Syllables Mission
let readMode = 'word', readCase = 'upper', bacaWriteInputMode = 'hand', currentReadMission = null, currentLetterIdx = 0, readWordCounter = 0;
const applyReadCase = s => readCase === 'lower' ? s.toLowerCase() : s.toUpperCase();

const bacaTracer = createSequentialTracer(document.getElementById('baca-write-canvas'), {
  defaultColor: '#6FA3C7',
  onProgress(info) {
    if (!currentReadMission) return;
    const ch = currentReadMission.letters[currentLetterIdx] || '';
    const showG = document.getElementById('baca-show-guide').checked;
    document.getElementById('baca-trace-hint').textContent = showG
      ? `Tulis huruf ${ch} (garis ${Math.min(info.activeStroke, info.totalStrokes)} dari ${info.totalStrokes})`
      : `Tulis huruf ${ch} sendiri lalu ketuk Periksa!`;
  },
  onComplete() { advanceWrittenLetter(); }
});

function setReadCase(cm) {
  readCase = cm;
  document.getElementById('read-case-upper').style.background = cm === 'upper' ? 'rgba(155, 137, 179, 0.24)' : '';
  document.getElementById('read-case-lower').style.background = cm === 'lower' ? 'rgba(155, 137, 179, 0.24)' : '';
  buildAZKeyboard();
  if (currentReadMission) {
    currentReadMission.parts = currentReadMission.parts.map(applyReadCase);
    currentReadMission.letters = currentReadMission.parts.join('').split('');
    document.getElementById('read-word-preview').textContent = currentReadMission.parts.join(' — ');
    renderWriteLetterSlots(); loadCurrentMissionLetter();
  }
}
let readStarted = false;
function syncBacaStartUI() {
  document.getElementById('baca-start-overlay').classList.toggle('hidden', readStarted);
  document.getElementById('baca-write-body').classList.toggle('hidden', !readStarted);
}
function setReadMode(m) {
  readMode = m;
  document.getElementById('read-level-word').style.background = m === 'word' ? 'rgba(111, 163, 199, 0.24)' : '';
  document.getElementById('read-level-syl').style.background = m === 'syl' ? 'rgba(111, 163, 199, 0.24)' : '';
  syncBacaStartUI();
  if (readStarted) loadWriteSyllableMission(true);
}
function setBacaWriteInputMode(m) {
  bacaWriteInputMode = m;
  document.getElementById('baca-write-hand').style.background = m === 'hand' ? 'rgba(111, 163, 199, 0.24)' : '';
  document.getElementById('baca-write-type').style.background = m === 'type' ? 'rgba(111, 163, 199, 0.24)' : '';
  document.getElementById('baca-hand-panel').classList.toggle('hidden', m !== 'hand');
  document.getElementById('baca-guide-toggle-wrap').classList.toggle('hidden', m !== 'hand');
  document.getElementById('baca-type-panel').classList.toggle('hidden', m !== 'type');
  if (m === 'hand') requestAnimationFrame(() => bacaTracer.resize());
}
let readWordQueue = [], lastReadWord = '';
function pickNextWriteWord() {
  if (!readWordQueue.length) {
    readWordQueue = WRITE_WORDS.slice();
    for (let i = readWordQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [readWordQueue[i], readWordQueue[j]] = [readWordQueue[j], readWordQueue[i]];
    }
    if (readWordQueue.length > 1 && readWordQueue[0].spoken === lastReadWord) {
      readWordQueue.push(readWordQueue.shift());
    }
  }
  const w = readWordQueue.shift();
  lastReadWord = w.spoken;
  return w;
}
let bacaLetterTimer = null, bacaSpeakTimer = null, bacaNextTimer = null;
function clearBacaTimers() {
  if (bacaLetterTimer) { clearTimeout(bacaLetterTimer); bacaLetterTimer = null; }
  if (bacaSpeakTimer)  { clearTimeout(bacaSpeakTimer);  bacaSpeakTimer = null; }
  if (bacaNextTimer)   { clearTimeout(bacaNextTimer);   bacaNextTimer = null; }
}
function loadWriteSyllableMission(shouldSpeak = false) {
  clearBacaTimers();
  currentLetterIdx = 0;
  if (readMode === 'word') {
    const w = pickNextWriteWord();
    const parts = w.parts.map(applyReadCase);
    currentReadMission = { icon: w.icon, parts, letters: parts.join('').split(''), spoken: w.spoken, sylKey: null };
    document.getElementById('read-instruction').textContent = 'Ayo tulis 2 suku kata ini:';
  } else {
    const syl = applyReadCase(BASIC_SYLS[Math.floor(Math.random() * BASIC_SYLS.length)]);
    currentReadMission = { icon: 'u:star', parts: [syl], letters: syl.split(''), spoken: syl.toLowerCase(), sylKey: syl.toLowerCase() };
    document.getElementById('read-instruction').textContent = 'Ayo tulis suku kata ini:';
  }
  const _re = document.getElementById('read-emoji');
  const _ic = currentReadMission.icon || 'v:kuda';
  if (_ic.startsWith('v:')) _re.innerHTML = vocabIcon(_ic.slice(2), 48);
  else if (_ic.startsWith('s:')) _re.innerHTML = stickerIcon(_ic.slice(2), 48);
  else if (_ic.startsWith('u:')) _re.innerHTML = uiIcon(_ic.slice(2), 48);
  else _re.innerHTML = vocabIcon('kuda', 48);
  document.getElementById('read-word-preview').textContent = currentReadMission.parts.join(' — ');
  document.getElementById('read-feedback').textContent = 'Tulis huruf yang ditandai di kotak bawah ya!';
  renderWriteLetterSlots(); loadCurrentMissionLetter();
  // Never speak bare syllables via Web Speech API (avoids awkward acronym/English readings).
  if (shouldSpeak && !currentReadMission.sylKey) {
    speak(`Ayo tulis kata ${currentReadMission.spoken}`);
  }
}
function renderWriteLetterSlots() {
  const wrap = document.getElementById('read-letter-slots'); wrap.innerHTML = ''; let gi = 0;
  currentReadMission.parts.forEach((part, pi) => {
    if (pi > 0) { const d = document.createElement('span'); d.textContent = '—'; d.className = 'font-bold text-[var(--muted-foreground)] px-0.5'; wrap.appendChild(d); }
    part.split('').forEach(ch => {
      const idx = gi++, box = document.createElement('div');
      box.className = 'w-10 h-11 rounded-xl border-2 flex items-center justify-center text-lg font-extrabold transition';
      if (idx < currentLetterIdx) { box.textContent = ch; box.style.borderColor = '#7EA886'; box.style.background = 'rgba(126,168,134,0.24)'; }
      else if (idx === currentLetterIdx) { box.textContent = bacaWriteInputMode === 'hand' ? ch : '?'; box.style.borderColor = '#E6C567'; box.style.background = 'rgba(230,197,103,0.24)'; }
      else { box.textContent = '·'; box.style.borderStyle = 'dashed'; box.style.borderColor = 'var(--border)'; }
      wrap.appendChild(box);
    });
  });
}
function loadCurrentMissionLetter() {
  const ch = currentReadMission.letters[currentLetterIdx];
  if (!ch) return;
  bacaTracer.setColor(selectedPaintColor, false); bacaTracer.setChar(ch); renderWriteLetterSlots();
}
function advanceWrittenLetter() {
  const fin = currentReadMission.letters[currentLetterIdx];
  sfx.strokeDone(); currentLetterIdx++; renderWriteLetterSlots();
  if (currentReadMission.parts.length === 2 && currentLetterIdx === currentReadMission.parts[0].length) {
    const p1 = currentReadMission.parts[0];
    document.getElementById('read-feedback').textContent = `Hebat! Suku kata "${p1}" selesai! Sekarang tulis "${currentReadMission.parts[1]}"!`;
  } else if (currentLetterIdx < currentReadMission.letters.length) {
    document.getElementById('read-feedback').textContent = `Bagus! Huruf ${fin} benar. Lanjut huruf ${currentReadMission.letters[currentLetterIdx]}!`;
  }
  if (currentLetterIdx >= currentReadMission.letters.length) completeWriteSyllableMission();
  else { clearBacaTimers(); bacaLetterTimer = setTimeout(() => { bacaLetterTimer = null; if (activeTab === 'baca') loadCurrentMissionLetter(); }, 250); }
}
function completeWriteSyllableMission() {
  sfx.success(); state.stats.readCount += 1;
  state.paintRefillProgress = (state.paintRefillProgress || 0) + 1;
  let tankRefilled = false;
  const prevTank = getPaintTank();
  if (state.paintRefillProgress >= 1) {
    const nextTank = prevTank + 33;
    state.paintTank = nextTank >= 99 ? 100 : Math.min(100, nextTank);
    state.paintRefillProgress = 0;
    tankRefilled = state.paintTank > prevTank;
  }
  renderPaintTankUI();
  const curTankPct = Math.round(getPaintTank());
  const lbl = currentReadMission.parts.join('-');
  document.getElementById('read-feedback').textContent = tankRefilled
    ? (curTankPct >= 100
      ? `Tangki Cat PENUH 100%! "${lbl}" benar! (+3 Koin)`
      : `Tangki Cat +33% (${curTankPct}%)! "${lbl}" benar! (+3 Koin)`)
    : `Hebat! "${lbl}" benar! (+3 Koin)`;
  awardMissionReward(`Berhasil menulis ${lbl}!`, 1, 3);
  const doneWord = currentReadMission.spoken;
  const doneSyl = currentReadMission.sylKey;
  clearBacaTimers();
  bacaSpeakTimer = setTimeout(() => {
    bacaSpeakTimer = null;
    if (activeTab === 'baca') speak('Hebat!', { excited: true });
  }, 250);
  bacaNextTimer = setTimeout(() => {
    bacaNextTimer = null;
    if (activeTab === 'baca') loadWriteSyllableMission(true);
  }, 1850);
}
function buildAZKeyboard() {
  const wrap = document.getElementById('baca-az-keyboard'); wrap.innerHTML = '';
  (readCase === 'lower' ? 'abcdefghijklmnopqrstuvwxyz' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').split('').forEach(l => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm font-extrabold hover:opacity-85 active:scale-95 transition';
    b.textContent = l; b.addEventListener('click', () => handleTypedLetter(l, b)); wrap.appendChild(b);
  });
}
function handleTypedLetter(l, btnEl = null) {
  if (!currentReadMission || currentLetterIdx >= currentReadMission.letters.length) return;
  const need = currentReadMission.letters[currentLetterIdx];
  if (l.toLowerCase() === need.toLowerCase()) advanceWrittenLetter();
  else {
    sfx.softNo();
    if (btnEl) { btnEl.classList.add('anim-wobble'); setTimeout(() => btnEl.classList.remove('anim-wobble'), 360); }
    document.getElementById('read-feedback').textContent = `Itu huruf ${l}. Coba ketik huruf ${need} ya!`;
    speak(`Itu huruf ${speakLetterName(l)}. Coba cari huruf ${speakLetterName(need)}`);
  }
}
window.addEventListener('keydown', e => {
  if (activeTab !== 'baca' || bacaWriteInputMode !== 'type') return;
  if (document.activeElement && ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[a-zA-Z]$/.test(e.key)) handleTypedLetter(applyReadCase(e.key));
});
document.getElementById('read-case-upper').addEventListener('click', () => { sfx.pop(); setReadCase('upper'); });
document.getElementById('read-case-lower').addEventListener('click', () => { sfx.pop(); setReadCase('lower'); });
document.getElementById('read-level-word').addEventListener('click', () => { sfx.pop(); setReadMode('word'); });
document.getElementById('read-level-syl').addEventListener('click', () => { sfx.pop(); setReadMode('syl'); });
document.getElementById('baca-write-hand').addEventListener('click', () => { sfx.pop(); setBacaWriteInputMode('hand'); renderWriteLetterSlots(); });
document.getElementById('baca-write-type').addEventListener('click', () => { sfx.pop(); setBacaWriteInputMode('type'); renderWriteLetterSlots(); });
document.getElementById('baca-show-guide').addEventListener('change', e => {
  bacaTracer.setShowGuide(e.target.checked);
  document.getElementById('baca-freehand-done').classList.toggle('hidden', e.target.checked);
});
document.getElementById('baca-freehand-done').addEventListener('click', () => {
  if (!currentReadMission || currentLetterIdx >= currentReadMission.letters.length) return;
  const tc = currentReadMission.letters[currentLetterIdx];
  const res = validateFreehandLetter(tc, bacaTracer.getUserStrokes());
  const btn = document.getElementById('baca-freehand-done'), fb = document.getElementById('read-feedback');
  if (res.ok) { advanceWrittenLetter(); return; }
  sfx.softNo(); btn.classList.add('anim-wobble'); setTimeout(() => btn.classList.remove('anim-wobble'), 380);
  bacaTracer.flashGhostHint(2400);
  if (res.reason === 'empty') {
    fb.textContent = `Kotaknya masih kosong! Ayo tulis huruf "${tc}" dulu ya.`;
    speak(`Kotaknya masih kosong! Ayo tulis huruf ${speakLetterName(tc)} dulu ya!`);
  } else if (res.confusedWith) {
    fb.textContent = `Hmm, itu lebih mirip huruf "${res.confusedWith}"! Coba ketuk ↺ Hapus lalu tulis huruf "${tc}" seperti garis merah ya.`;
    speak(`Ups, itu lebih mirip huruf ${speakLetterName(res.confusedWith)}. Coba hapus lalu tulis huruf ${speakLetterName(tc)} ya!`);
  } else {
    fb.textContent = `Bentuk huruf "${tc}" belum pas nih. Lihat contoh garis merahnya, lalu ketuk ↺ Hapus dan coba lagi ya!`;
    speak(`Bentuk huruf ${speakLetterName(tc)} belum pas. Coba hapus dan tulis lagi pelan-pelan ya!`);
  }
});
document.getElementById('baca-start-btn').addEventListener('click', () => {
  sfx.pop();
  readStarted = true;
  syncBacaStartUI();
  loadWriteSyllableMission(true);
  if (bacaWriteInputMode === 'hand') requestAnimationFrame(() => bacaTracer.resize());
});
document.getElementById('baca-trace-demo').addEventListener('click', () => { sfx.pop(); bacaTracer.playDemo(); });
document.getElementById('baca-trace-clear').addEventListener('click', () => { sfx.pop(); bacaTracer.clear(); });
document.getElementById('read-next-btn').addEventListener('click', () => { sfx.pop(); loadWriteSyllableMission(true); });
document.getElementById('read-speak-btn').addEventListener('click', () => {
  if (!currentReadMission || currentReadMission.sylKey) { sfx.pop(); return; }
  speak(currentReadMission.spoken);
});