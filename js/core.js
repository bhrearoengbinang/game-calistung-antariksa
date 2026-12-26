'use strict';

// =========================================================================
// 1. DATE (dd/mm/yyyy), THEME & CANVAS HELPERS
// =========================================================================
function formatDateDDMMYYYY(dateObj) {
  const d = dateObj || new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function isLightMode() {
  if (document.documentElement.classList.contains('light')) return true;
  if (document.documentElement.classList.contains('dark')) return false;
  const fg = getComputedStyle(document.body).color || '';
  const m = fg.match(/\d+/g);
  if (m && m.length >= 3) return (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) < 140;
  return true;
}

function syncOpaqueModalTheme() {
  const light = isLightMode();
  ['parent-modal-card', 'chest-modal-card'].forEach(id => {
    const card = document.getElementById(id);
    if (!card) return;
    card.style.backgroundColor = light ? '#FAF8F3' : '#1E2430';
    card.style.color = light ? '#1F2937' : '#F3F4F6';
    card.style.borderColor = light ? '#D6D0C4' : '#3A4458';
  });
}

function ensureCanvasSize(canvas, ctx) {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const dpr = window.devicePixelRatio || 1;
  const tw = Math.round(r.width * dpr);
  const th = Math.round(r.height * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: r.width, h: r.height };
}

function coinSVG(size = 15, extraClass = '') {
  return `<img src="./assets/coin.png" alt="Koin" width="${size}" height="${size}" class="inline-block align-[-0.18em] shrink-0 ${extraClass}" style="width:${size}px;height:${size}px;object-fit:contain;pointer-events:none" draggable="false" />`;
}
function spaceIconIMG(name, size = 40, extraClass = '') {
  const safe = ['rocket','helmet','coin','saturn','moon','alien'].includes(name) ? name : 'rocket';
  return `<img src="./assets/${safe}.png" alt="${safe}" width="${size}" height="${size}" class="inline-block shrink-0 ${extraClass}" style="width:${size}px;height:${size}px;object-fit:contain;pointer-events:none" draggable="false" />`;
}

// =========================================================================
// 2. GAME CATALOGS (PALETTE, MAGIC SKILLS, GARAGE, PETS, ACHIEVEMENTS, STICKERS)
// =========================================================================
const PALETTE = [
  { id: 'sky',      name: 'Biru Langit',  hex: '#6FA3C7' },
  { id: 'honey',    name: 'Kuning Madu',  hex: '#E6C567' },
  { id: 'coral',    name: 'Merah Bata',   hex: '#D97766' },
  { id: 'sage',     name: 'Hijau Sage',   hex: '#7EA886' },
  { id: 'lavender', name: 'Ungu Lembut',  hex: '#9B89B3' },
  { id: 'apricot',  name: 'Oranye Senja', hex: '#E09F5A' },
  { id: 'rose',     name: 'Merah Muda',   hex: '#D995A5' },
  { id: 'cocoa',    name: 'Cokelat',      hex: '#A6846A' },
  { id: 'cream',    name: 'Krem Awan',    hex: '#EFEAE1' },
  { id: 'slate',    name: 'Biru Malam',   hex: '#4A5C7A' }
];

const COLOR_COST = 15;
const STICKER_COST = 15;

const BRUSH_SKILLS = [
  { id: 'watercolor', icon: '🖌️', name: 'Cat Air',       cost: 0,  desc: 'Cat air lembut klasik' },
  { id: 'glitter',    icon: '✨', name: 'Glitter',       cost: 25, desc: 'Menabur kilau bintang!' },
  { id: 'rainbow',    icon: '🌈', name: 'Pelangi',       cost: 45, desc: 'Warna berganti pelangi!' },
  { id: 'glow',       icon: '💫', name: 'Cahaya Nebula', cost: 70, desc: 'Goresan cahaya ajaib!' }
];

const PET_SPECIES = [
  { id: 'cat',    emoji: '🐱', name: 'Kucing Astronot' },
  { id: 'robot',  emoji: '🤖', name: 'Robot Mini' },
  { id: 'dragon', emoji: '🐉', name: 'Naga Kecil' }
];

const PET_ACCESSORIES = [
  { id: 'none',    emoji: '',   name: 'Polos',       cost: 0 },
  { id: 'cap',     emoji: '🧢', name: 'Topi',        cost: 15 },
  { id: 'glasses', emoji: '🕶️', name: 'Kacamata',    cost: 20 },
  { id: 'star',    emoji: '🌟', name: 'Bintang',     cost: 30 },
  { id: 'crown',   emoji: '👑', name: 'Mahkota',     cost: 50 },
  { id: 'helmet',  emoji: '🪖', name: 'Helm Kosmik', cost: 65 }
];

const ROCKET_BODIES = [
  { id: 'cream',    name: 'Krem',   hex: '#F5F1E8', nose: '#D97766', cost: 0 },
  { id: 'sky',      name: 'Biru',   hex: '#DCEAF4', nose: '#5D90B5', cost: 15 },
  { id: 'mint',     name: 'Mint',   hex: '#DCEFE3', nose: '#5B8C68', cost: 25 },
  { id: 'mars',     name: 'Mars',   hex: '#F4DFD8', nose: '#C96352', cost: 35 },
  { id: 'nebula',   name: 'Nebula', hex: '#E9E2F2', nose: '#8772A3', cost: 50 },
  { id: 'gold',     name: 'Emas',   hex: '#F7EBC6', nose: '#D1A447', cost: 70 },
  { id: 'obsidian', name: 'Komet',  hex: '#CFD6E0', nose: '#4A5C7A', cost: 90 }
];

const ROCKET_WINGS = [
  { id: 'classic', name: 'Sayap Biasa',   icon: '🪽', cost: 0 },
  { id: 'turbo',   name: 'Sayap Turbo',   icon: '⚡', cost: 25 },
  { id: 'star',    name: 'Sayap Bintang', icon: '🌟', cost: 45 },
  { id: 'crystal', name: 'Sayap Kristal', icon: '💎', cost: 75 }
];

const ROCKET_FLAMES = [
  { id: 'orange',  name: 'Api Oranye',  icon: '🔥', cost: 0 },
  { id: 'blue',    name: 'Api Plasma',  icon: '💠', cost: 20 },
  { id: 'rainbow', name: 'Api Pelangi', icon: '🌈', cost: 40 },
  { id: 'galaxy',  name: 'Api Galaksi', icon: '✨', cost: 65 }
];

const LEVELS = [
  { lv: 1, minStars: 0,  title: 'Kadet Bintang' },
  { lv: 2, minStars: 5,  title: 'Penjelajah Muda' },
  { lv: 3, minStars: 12, title: 'Kapten Roket' },
  { lv: 4, minStars: 22, title: 'Pahlawan Galaksi' },
  { lv: 5, minStars: 35, title: 'Legenda Antariksa' },
  { lv: 6, minStars: 50, title: 'Master Kosmos' },
  { lv: 7, minStars: 70, title: 'Raja Galaksi' }
];

const ACHIEVEMENTS = [
  { id: 'first_paint',  icon: '🎨', title: 'Pelukis Cilik',     desc: 'Selesaikan 1 gambar mewarnai',        check: s => s.completedSheets.length >= 1 },
  { id: 'four_paint',   icon: '👑', title: 'Seniman Galaksi',   desc: 'Selesaikan 4 gambar Bab 1',           check: s => ['roket','planet','kucing','ufo'].every(k => s.completedSheets.includes(k)) },
  { id: 'color_col',    icon: '🌈', title: 'Kolektor Cat Air',  desc: 'Buka 6 warna cat air',                check: s => s.unlockedColors.length >= 6 },
  { id: 'all_skills',   icon: '✨', title: 'Master Kuas Ajaib', desc: 'Beli semua 4 skill kuas',             check: s => (s.ownedBrushSkills || []).length >= 4 },
  { id: 'writer_3',     icon: '✍️', title: 'Penulis Suku Kata', desc: 'Tulis 3 kata / suku kata',            check: s => s.stats.readCount >= 3 },
  { id: 'writer_10',    icon: '📖', title: 'Jagoan Membaca',    desc: 'Tulis 10 kata / suku kata',           check: s => s.stats.readCount >= 10 },
  { id: 'meteor_5',     icon: '☄️', title: 'Penjaga Roket',     desc: 'Tangkis 5 meteor antariksa',          check: s => s.stats.meteorHits >= 5 },
  { id: 'meteor_combo', icon: '🔥', title: 'Kombo Bintang',     desc: 'Capai Combo ×5 di Tangkis Meteor',    check: s => s.stats.bestCombo >= 5 },
  { id: 'math_5',       icon: '🔢', title: 'Ahli Berhitung',    desc: 'Jawab 5 soal Hitung Roket',           check: s => s.stats.mathCount >= 5 },
  { id: 'planet_ocean', icon: '🌊', title: 'Penjelajah Danau',  desc: 'Mendarat di Planet Danau Monster',    check: s => s.maxPlanetReached >= 1 },
  { id: 'planet_war',   icon: '⚡', title: 'Pahlawan Galaksi',  desc: 'Mendarat di Zona Perang Galaksi',     check: s => s.maxPlanetReached >= 3 },
  { id: 'planet_crys',  icon: '💎', title: 'Legenda Kristal',   desc: 'Mendarat di Planet Kristal Aurora',   check: s => s.maxPlanetReached >= 4 },
  { id: 'bridge_5',     icon: '🌉', title: 'Arsitek Bintang',   desc: 'Sambung 5 Jembatan Bintang',          check: s => (s.stats.bridgeWins || 0) >= 5 },
  { id: 'scale_5',      icon: '⚖️', title: 'Penimbang Ulung',   desc: 'Benar 5× di Timbang Kargo',           check: s => (s.stats.scaleWins || 0) >= 5 },
  { id: 'puzzle_3',     icon: '🧩', title: 'Montir Roket',      desc: 'Susun 3 Puzzle Roket lengkap',        check: s => (s.stats.puzzleWins || 0) >= 3 },
  { id: 'planet_nebula',icon: '👑', title: 'Penakluk 8 Planet', desc: 'Tiba di Planet Istana Awan Pelangi',  check: s => s.maxPlanetReached >= 7 }
];

const PLANETS = [
  { id: 'jungle', icon: '🌿', short: 'Hutan', title: 'Planet 1: Hutan Belantara',
    rewardText: 'Mulai petualangan! Cat Air aktif.',
    desc: 'Hutan hijau lebat penuh kunang-kunang & burung! Isi 5 bahan bakar untuk terbang!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Hutan Belantara!' },
  { id: 'ocean', icon: '🌊', short: 'Danau', title: 'Planet 2: Danau Monster Laut',
    rewardText: 'Buka ✨ Kuas Glitter & Latar Danau!',
    desc: 'Wah, ada danau luas dan monster laut lucu melambai! Isi 5 bahan bakar lagi!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Danau Monster Laut!' },
  { id: 'mars', icon: '🔴', short: 'Mars', title: 'Planet 3: Mars Gersang',
    rewardText: 'Buka 🌈 Kuas Pelangi & Latar Mars!',
    desc: 'Planet merah berpasir dengan badai debu lembut & 2 bulan kecil!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Mars!' },
  { id: 'war', icon: '⚡', short: 'Perang', title: 'Planet 4: Perang Antar Galaksi!',
    rewardText: 'Buka 💫 Kuas Cahaya Nebula!',
    desc: 'Awas ada perang laser di langit! Cepat isi 5 bahan bakar supaya roket bisa kabur!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Perang Antar Galaksi!' },
  { id: 'crystal', icon: '💎', short: 'Kristal', title: 'Planet 5: Planet Kristal Aurora',
    rewardText: 'Hadiah Peti Harta Karun Emas!',
    desc: 'Hore! Kita selamat tiba di Planet Kristal yang indah dengan cahaya aurora!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Kristal Aurora!' },
  { id: 'candy', icon: '🍭', short: 'Permen', title: 'Planet 6: Pulau Awan Permen',
    rewardText: 'Bonus +3 Koin Bintang!',
    desc: 'Awan lembut berwarna merah muda dan gunung permen raksasa!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Pulau Awan Permen!' },
  { id: 'ice', icon: '❄️', short: 'Salju', title: 'Planet 7: Kutub Es Bintang',
    rewardText: 'Hadiah Peti Kristal Dingin!',
    desc: 'Salju berkilau dan danau es yang bisa dipantuli cahaya bintang!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Kutub Es Bintang!' },
  { id: 'rainbow', icon: '🌈', short: 'Istana', title: 'Planet 8: Istana Awan Pelangi',
    rewardText: 'Mahkota Penakluk 8 Planet!',
    desc: 'Puncak petualangan! Istana megah di atas jembatan pelangi!',
    arriveSpeech: 'Selamat, kamu berhasil mendarat di Planet Istana Awan Pelangi!' }
];

function makeStickerSVG(body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;
}
const STICKERS = [
  { id: 'rocket', cat: 'craft', label: 'RO-KET', spoken: 'Roket', svg: makeStickerSVG(`<path d="M26 48 Q32 61 38 48 Z" fill="#E09F5A" stroke="#333B48" stroke-width="2.5"/><path d="M22 36 L12 48 L22 46 Z M42 36 L52 48 L42 46 Z" fill="#D97766" stroke="#333B48" stroke-width="2.5"/><path d="M22 24 C22 14 27 8 32 5 C37 8 42 14 42 24 L42 48 L22 48 Z" fill="#F4EFE6" stroke="#333B48" stroke-width="2.5"/><path d="M24 20 C26 13 29 8 32 5 C35 8 38 13 40 20 Z" fill="#D97766" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="31" r="6" fill="#6FA3C7" stroke="#333B48" stroke-width="2.2"/>`) },
  { id: 'astronaut', cat: 'craft', label: 'AS-TRO-NOT', spoken: 'Astronot', svg: makeStickerSVG(`<rect x="17" y="34" width="30" height="17" rx="5" fill="#C7D2DE" stroke="#333B48" stroke-width="2.3"/><path d="M21 36 L43 36 L46 56 L36 56 L34 48 L30 48 L28 56 L18 56 Z" fill="#F4EFE6" stroke="#333B48" stroke-width="2.3"/><circle cx="32" cy="22" r="14" fill="#F4EFE6" stroke="#333B48" stroke-width="2.5"/><rect x="22" y="15" width="20" height="13" rx="6" fill="#5A7A99" stroke="#333B48" stroke-width="2"/><circle cx="27" cy="20" r="2" fill="#E6C567"/><rect x="27" y="40" width="10" height="5" rx="2" fill="#D97766"/>`) },
  { id: 'cat_astro', cat: 'craft', label: 'KU-CING', spoken: 'Kucing Astronot', svg: makeStickerSVG(`<path d="M21 40 L43 40 L45 57 L19 57 Z" fill="#F4EFE6" stroke="#333B48" stroke-width="2.3"/><circle cx="32" cy="26" r="16" fill="#E6F0F7" stroke="#333B48" stroke-width="2.4"/><path d="M22 22 L24 13 L30 19 L34 19 L40 13 L42 22 A11 10 0 1 1 22 22 Z" fill="#E09F5A" stroke="#333B48" stroke-width="2"/><circle cx="28" cy="26" r="1.8" fill="#333B48"/><circle cx="36" cy="26" r="1.8" fill="#333B48"/><path d="M29 31 Q32 34 35 31" fill="none" stroke="#333B48" stroke-width="1.8" stroke-linecap="round"/>`) },
  { id: 'ufo', cat: 'craft', label: 'U-FO', spoken: 'U F O', svg: makeStickerSVG(`<polygon points="22,42 42,42 50,58 14,58" fill="#E6C567" opacity="0.45"/><path d="M18 32 A14 14 0 0 1 46 32 Z" fill="#A5C9E1" stroke="#333B48" stroke-width="2.4"/><ellipse cx="32" cy="36" rx="24" ry="9" fill="#9B89B3" stroke="#333B48" stroke-width="2.5"/><circle cx="18" cy="36" r="2.8" fill="#E6C567"/><circle cx="32" cy="39" r="2.8" fill="#E6C567"/><circle cx="46" cy="36" r="2.8" fill="#E6C567"/>`) },
  { id: 'fighter', cat: 'craft', label: 'PE-SA-WAT', spoken: 'Pesawat Tempur', svg: makeStickerSVG(`<path d="M32 8 L40 28 L56 42 L39 40 L36 52 L32 47 L28 52 L25 40 L8 42 L24 28 Z" fill="#6FA3C7" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="32" cy="26" rx="4" ry="7" fill="#E6C567" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'satellite', cat: 'craft', label: 'SA-TE-LIT', spoken: 'Satelit', svg: makeStickerSVG(`<rect x="6" y="24" width="16" height="14" rx="2" fill="#6FA3C7" stroke="#333B48" stroke-width="2.2"/><rect x="42" y="24" width="16" height="14" rx="2" fill="#6FA3C7" stroke="#333B48" stroke-width="2.2"/><rect x="24" y="22" width="16" height="18" rx="3" fill="#EFEAE1" stroke="#333B48" stroke-width="2.4"/><line x1="32" y1="22" x2="32" y2="12" stroke="#333B48" stroke-width="2.4"/><circle cx="32" cy="11" r="3" fill="#D97766" stroke="#333B48" stroke-width="1.8"/><path d="M26 46 Q32 52 38 46" fill="none" stroke="#E6C567" stroke-width="2.5" stroke-linecap="round"/>`) },
  { id: 'telescope', cat: 'craft', label: 'TE-LES-KOP', spoken: 'Teleskop', svg: makeStickerSVG(`<line x1="32" y1="34" x2="20" y2="56" stroke="#333B48" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="34" x2="44" y2="56" stroke="#333B48" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="34" x2="32" y2="56" stroke="#333B48" stroke-width="3" stroke-linecap="round"/><rect x="14" y="21" width="38" height="12" rx="4" transform="rotate(-22 33 27)" fill="#E09F5A" stroke="#333B48" stroke-width="2.4"/><circle cx="49" cy="20" r="5" fill="#A5C9E1" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'rover', cat: 'craft', label: 'RO-VER', spoken: 'Rover Mars', svg: makeStickerSVG(`<rect x="16" y="28" width="32" height="16" rx="4" fill="#E6C567" stroke="#333B48" stroke-width="2.4"/><line x1="40" y1="28" x2="40" y2="16" stroke="#333B48" stroke-width="2.5"/><rect x="33" y="12" width="14" height="8" rx="2" fill="#6FA3C7" stroke="#333B48" stroke-width="2"/><circle cx="20" cy="48" r="6" fill="#4A5C7A" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="48" r="6" fill="#4A5C7A" stroke="#333B48" stroke-width="2.2"/><circle cx="44" cy="48" r="6" fill="#4A5C7A" stroke="#333B48" stroke-width="2.2"/>`) },
  { id: 'planet', cat: 'space', label: 'PLA-NET', spoken: 'Planet Cincin', svg: makeStickerSVG(`<ellipse cx="32" cy="34" rx="27" ry="8" transform="rotate(-16 32 34)" fill="none" stroke="#E6C567" stroke-width="5"/><circle cx="32" cy="32" r="15" fill="#D995A5" stroke="#333B48" stroke-width="2.5"/><path d="M8 40 Q32 49 56 26" fill="none" stroke="#E6C567" stroke-width="4.5" stroke-linecap="round"/>`) },
  { id: 'earth', cat: 'space', label: 'BU-MI', spoken: 'Bumi', svg: makeStickerSVG(`<circle cx="32" cy="32" r="21" fill="#6FA3C7" stroke="#333B48" stroke-width="2.5"/><path d="M18 24 Q25 18 32 23 Q36 29 29 35 Q21 36 18 24 Z" fill="#7EA886"/><path d="M36 33 Q45 30 48 39 Q43 48 35 45 Z" fill="#7EA886"/><path d="M37 16 Q44 16 46 22 Q40 25 37 16 Z" fill="#7EA886"/>`) },
  { id: 'mars', cat: 'space', label: 'MARS', spoken: 'Planet Mars', svg: makeStickerSVG(`<circle cx="32" cy="32" r="20" fill="#D97766" stroke="#333B48" stroke-width="2.5"/><circle cx="24" cy="25" r="4.5" fill="#B85D4E"/><circle cx="40" cy="36" r="5.5" fill="#B85D4E"/><circle cx="27" cy="41" r="3" fill="#B85D4E"/>`) },
  { id: 'moon', cat: 'space', label: 'BU-LAN', spoken: 'Bulan Sabit', svg: makeStickerSVG(`<path d="M38 11 A21 21 0 1 0 51 45 A16 16 0 1 1 38 11 Z" fill="#E6C567" stroke="#333B48" stroke-width="2.5" stroke-linejoin="round"/>`) },
  { id: 'sun', cat: 'space', label: 'MA-TA-HA-RI', spoken: 'Matahari', svg: makeStickerSVG(`<g stroke="#E09F5A" stroke-width="3.2" stroke-linecap="round"><line x1="32" y1="6" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="58"/><line x1="6" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="58" y2="32"/><line x1="13" y1="13" x2="18" y2="18"/><line x1="46" y1="46" x2="51" y2="51"/><line x1="51" y1="13" x2="46" y2="18"/><line x1="18" y1="46" x2="13" y2="51"/></g><circle cx="32" cy="32" r="15" fill="#E6C567" stroke="#333B48" stroke-width="2.4"/><circle cx="27" cy="30" r="1.8" fill="#333B48"/><circle cx="37" cy="30" r="1.8" fill="#333B48"/><path d="M27 36 Q32 40 37 36" fill="none" stroke="#333B48" stroke-width="2" stroke-linecap="round"/>`) },
  { id: 'comet', cat: 'space', label: 'KO-MET', spoken: 'Komet', svg: makeStickerSVG(`<path d="M22 40 L54 12 L42 36 L58 26 L30 48 Z" fill="#A5C9E1" opacity="0.85"/><path d="M24 42 L48 18 L34 44 Z" fill="#E6C567"/><circle cx="21" cy="43" r="11" fill="#6FA3C7" stroke="#333B48" stroke-width="2.4"/><circle cx="18" cy="40" r="3" fill="#EFEAE1"/>`) },
  { id: 'meteor', cat: 'space', label: 'ME-TE-OR', spoken: 'Meteor', svg: makeStickerSVG(`<path d="M26 38 L56 10 L44 34 L56 28 L34 48 Z" fill="#E09F5A"/><path d="M24 40 L48 18 L34 44 Z" fill="#D97766"/><path d="M13 42 L18 33 L29 34 L34 43 L28 53 L16 52 Z" fill="#8C7B6E" stroke="#333B48" stroke-width="2.4"/><circle cx="21" cy="42" r="2.5" fill="#5D5148"/>`) },
  { id: 'blackhole', cat: 'space', label: 'LU-BANG HI-TAM', spoken: 'Lubang Hitam', svg: makeStickerSVG(`<ellipse cx="32" cy="32" rx="26" ry="12" transform="rotate(-22 32 32)" fill="none" stroke="#9B89B3" stroke-width="4.5"/><ellipse cx="32" cy="32" rx="20" ry="8" transform="rotate(-22 32 32)" fill="none" stroke="#E09F5A" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#1F2430" stroke="#E6C567" stroke-width="2.2"/>`) },
  { id: 'alien', cat: 'creatures', label: 'A-LI-EN', spoken: 'Alien Ramah', svg: makeStickerSVG(`<line x1="23" y1="20" x2="18" y2="11" stroke="#333B48" stroke-width="2.4"/><circle cx="17" cy="10" r="3" fill="#7EA886" stroke="#333B48" stroke-width="1.8"/><line x1="41" y1="20" x2="46" y2="11" stroke="#333B48" stroke-width="2.4"/><circle cx="47" cy="10" r="3" fill="#7EA886" stroke="#333B48" stroke-width="1.8"/><ellipse cx="32" cy="35" rx="18" ry="16" fill="#7EA886" stroke="#333B48" stroke-width="2.5"/><circle cx="24" cy="33" r="4" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="32" cy="29" r="3.5" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="40" cy="33" r="4" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="24" cy="33" r="1.6" fill="#333B48"/><circle cx="32" cy="29" r="1.4" fill="#333B48"/><circle cx="40" cy="33" r="1.6" fill="#333B48"/><path d="M25 42 Q32 47 39 42" fill="none" stroke="#333B48" stroke-width="2.2" stroke-linecap="round"/>`) },
  { id: 'seamonster', cat: 'creatures', label: 'MON-STER', spoken: 'Monster Laut', svg: makeStickerSVG(`<path d="M10 46 Q18 32 26 44 Q34 32 42 44 Q46 22 40 16 Q35 12 30 18 Q28 24 34 26 Q38 36 46 46 L54 46 L54 54 L10 54 Z" fill="#5D928B" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><circle cx="36" cy="18" r="2.3" fill="#FFFFFF"/><circle cx="36" cy="18" r="1.2" fill="#333B48"/><path d="M8 53 Q20 48 32 53 Q44 58 56 53" fill="none" stroke="#6FA3C7" stroke-width="3.5" stroke-linecap="round"/>`) },
  { id: 'robot', cat: 'creatures', label: 'RO-BOT', spoken: 'Robot Mini', svg: makeStickerSVG(`<line x1="32" y1="15" x2="32" y2="9" stroke="#333B48" stroke-width="2.4"/><circle cx="32" cy="8" r="3" fill="#D97766" stroke="#333B48" stroke-width="1.8"/><rect x="18" y="15" width="28" height="20" rx="5" fill="#B8C4D0" stroke="#333B48" stroke-width="2.4"/><circle cx="26" cy="24" r="3" fill="#E6C567" stroke="#333B48" stroke-width="1.6"/><circle cx="38" cy="24" r="3" fill="#E6C567" stroke="#333B48" stroke-width="1.6"/><rect x="25" y="30" width="14" height="3" rx="1.5" fill="#333B48"/><rect x="21" y="38" width="22" height="18" rx="4" fill="#6FA3C7" stroke="#333B48" stroke-width="2.4"/>`) },
  { id: 'dog_astro', cat: 'creatures', label: 'AN-JING', spoken: 'Anjing Astronot', svg: makeStickerSVG(`<circle cx="32" cy="30" r="19" fill="#E6F0F7" stroke="#333B48" stroke-width="2.4"/><ellipse cx="18" cy="28" rx="5" ry="10" fill="#A6846A" stroke="#333B48" stroke-width="2"/><ellipse cx="46" cy="28" rx="5" ry="10" fill="#A6846A" stroke="#333B48" stroke-width="2"/><circle cx="32" cy="31" r="12" fill="#D4B499" stroke="#333B48" stroke-width="2"/><circle cx="28" cy="29" r="1.8" fill="#333B48"/><circle cx="36" cy="29" r="1.8" fill="#333B48"/><ellipse cx="32" cy="34" rx="3" ry="2.2" fill="#333B48"/>`) },
  { id: 'dragon', cat: 'creatures', label: 'NA-GA', spoken: 'Naga Angkasa', svg: makeStickerSVG(`<path d="M16 40 L8 24 L26 30 Z M48 40 L56 24 L38 30 Z" fill="#9B89B3" stroke="#333B48" stroke-width="2.2"/><ellipse cx="32" cy="39" rx="13" ry="14" fill="#7EA886" stroke="#333B48" stroke-width="2.4"/><circle cx="32" cy="23" r="10" fill="#7EA886" stroke="#333B48" stroke-width="2.4"/><circle cx="28" cy="21" r="1.8" fill="#333B48"/><circle cx="36" cy="21" r="1.8" fill="#333B48"/><path d="M29 27 Q32 30 35 27" fill="none" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'star_smile', cat: 'creatures', label: 'BIN-TANG', spoken: 'Bintang Tersenyum', svg: makeStickerSVG(`<polygon points="32,7 39,23 56,25 43,36 47,53 32,44 17,53 21,36 8,25 25,23" fill="#E6C567" stroke="#333B48" stroke-width="2.5" stroke-linejoin="round"/><circle cx="27" cy="31" r="2" fill="#333B48"/><circle cx="37" cy="31" r="2" fill="#333B48"/><path d="M28 37 Q32 41 36 37" fill="none" stroke="#333B48" stroke-width="2" stroke-linecap="round"/>`) },
  { id: 'jelly', cat: 'creatures', label: 'U-BUR', spoken: 'Ubur-ubur Galaksi', svg: makeStickerSVG(`<path d="M16 32 A16 16 0 0 1 48 32 Z" fill="#D995A5" stroke="#333B48" stroke-width="2.4"/><path d="M21 32 Q18 44 23 54 M28 32 Q31 45 27 56 M36 32 Q33 45 37 56 M43 32 Q46 44 41 54" fill="none" stroke="#D995A5" stroke-width="3.2" stroke-linecap="round"/><circle cx="27" cy="25" r="2" fill="#333B48"/><circle cx="37" cy="25" r="2" fill="#333B48"/>`) },
  { id: 'octopus', cat: 'creatures', label: 'GU-RI-TA', spoken: 'Gurita Planet', svg: makeStickerSVG(`<circle cx="32" cy="26" r="15" fill="#9B89B3" stroke="#333B48" stroke-width="2.4"/><path d="M18 37 Q10 46 16 53 M25 40 Q22 50 27 55 M39 40 Q42 50 37 55 M46 37 Q54 46 48 53" fill="none" stroke="#9B89B3" stroke-width="5" stroke-linecap="round"/><circle cx="26" cy="25" r="2.2" fill="#FFFFFF"/><circle cx="38" cy="25" r="2.2" fill="#FFFFFF"/><circle cx="26" cy="25" r="1.2" fill="#333B48"/><circle cx="38" cy="25" r="1.2" fill="#333B48"/>`) },
  { id: 'rainbow', cat: 'fx', label: 'PE-LA-NGI', spoken: 'Pelangi Angkasa', svg: makeStickerSVG(`<path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#D97766" stroke-width="5" stroke-linecap="round"/><path d="M16 46 A16 16 0 0 1 48 46" fill="none" stroke="#E6C567" stroke-width="5" stroke-linecap="round"/><path d="M22 46 A10 10 0 0 1 42 46" fill="none" stroke="#7EA886" stroke-width="5" stroke-linecap="round"/><path d="M27 46 A5 5 0 0 1 37 46" fill="none" stroke="#6FA3C7" stroke-width="4" stroke-linecap="round"/>`) },
  { id: 'shootingstar', cat: 'fx', label: 'BIN-TANG JA-TUH', spoken: 'Bintang Jatuh', svg: makeStickerSVG(`<path d="M10 48 Q26 42 40 24" fill="none" stroke="#E6C567" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 4"/><polygon points="44,12 47,20 56,21 49,26 51,35 44,30 37,35 39,26 32,21 41,20" fill="#E6C567" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'nebula', cat: 'fx', label: 'NE-BU-LA', spoken: 'Awan Nebula', svg: makeStickerSVG(`<path d="M12 40 Q10 28 22 26 Q28 15 41 21 Q54 20 54 34 Q56 46 42 46 L20 46 Q12 46 12 40 Z" fill="#9B89B3" opacity="0.78" stroke="#333B48" stroke-width="2.2"/><circle cx="26" cy="33" r="3" fill="#E6C567"/><circle cx="40" cy="31" r="2.2" fill="#EFEAE1"/><circle cx="34" cy="39" r="2" fill="#D995A5"/>`) },
  { id: 'asteroid', cat: 'fx', label: 'AS-TE-RO-ID', spoken: 'Batu Asteroid', svg: makeStickerSVG(`<polygon points="16,22 30,13 48,18 53,34 44,49 24,51 12,39" fill="#A6846A" stroke="#333B48" stroke-width="2.5" stroke-linejoin="round"/><circle cx="27" cy="27" r="4.5" fill="#826550"/><circle cx="40" cy="36" r="3.5" fill="#826550"/><circle cx="24" cy="40" r="2.5" fill="#826550"/>`) },
  { id: 'crystal', cat: 'fx', label: 'KRIS-TAL', spoken: 'Kristal Bintang', svg: makeStickerSVG(`<polygon points="32,8 46,24 38,54 26,54 18,24" fill="#6FA3C7" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><polygon points="32,8 39,24 32,54 25,24" fill="#A5C9E1" opacity="0.7"/><polygon points="14,32 22,26 24,54 16,54" fill="#9B89B3" stroke="#333B48" stroke-width="2"/><polygon points="50,32 42,26 40,54 48,54" fill="#9B89B3" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'flag', cat: 'fx', label: 'BEN-DE-RA', spoken: 'Bendera Bulan', svg: makeStickerSVG(`<line x1="20" y1="10" x2="20" y2="56" stroke="#333B48" stroke-width="3.5" stroke-linecap="round"/><path d="M20 12 L52 20 L20 32 Z" fill="#D97766" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><circle cx="31" cy="21" r="3" fill="#E6C567"/>`) },
  { id: 'laser', cat: 'fx', label: 'LA-SER', spoken: 'Sinar Laser', svg: makeStickerSVG(`<polygon points="36,8 18,34 31,34 26,56 48,28 35,28" fill="#E6C567" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/>`) },
  { id: 'heart', cat: 'fx', label: 'HA-TI', spoken: 'Hati Bintang', svg: makeStickerSVG(`<path d="M32 52 C14 40 10 27 16 18 C21 12 29 14 32 21 C35 14 43 12 48 18 C54 27 50 40 32 52 Z" fill="#D995A5" stroke="#333B48" stroke-width="2.5"/>`) },
  // 16 Stiker Baru (Total 48!)
  { id: 'jetpack', cat: 'craft', label: 'JET-PAK', spoken: 'Jet Pak', svg: makeStickerSVG(`<path d="M22 46 Q25 58 28 46 M36 46 Q39 58 42 46" fill="#E09F5A" stroke="#333B48" stroke-width="2"/><rect x="18" y="16" width="12" height="30" rx="6" fill="#6FA3C7" stroke="#333B48" stroke-width="2.4"/><rect x="34" y="16" width="12" height="30" rx="6" fill="#6FA3C7" stroke="#333B48" stroke-width="2.4"/><rect x="26" y="24" width="12" height="10" rx="3" fill="#E6C567" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'capsule', cat: 'craft', label: 'KAP-SUL', spoken: 'Kapsul Bulan', svg: makeStickerSVG(`<path d="M16 42 L22 20 Q32 10 42 20 L48 42 Z" fill="#EFEAE1" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><rect x="22" y="42" width="20" height="8" rx="2" fill="#A6846A" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="27" r="5" fill="#6FA3C7" stroke="#333B48" stroke-width="2"/><line x1="18" y1="50" x2="13" y2="56" stroke="#333B48" stroke-width="2.5" stroke-linecap="round"/><line x1="46" y1="50" x2="51" y2="56" stroke="#333B48" stroke-width="2.5" stroke-linecap="round"/>`) },
  { id: 'station', cat: 'craft', label: 'STA-SI-UN', spoken: 'Stasiun Angkasa', svg: makeStickerSVG(`<circle cx="32" cy="32" r="20" fill="none" stroke="#DCEAF4" stroke-width="7"/><circle cx="32" cy="32" r="20" fill="none" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="32" r="7" fill="#D97766" stroke="#333B48" stroke-width="2.2"/><line x1="12" y1="32" x2="52" y2="32" stroke="#333B48" stroke-width="2"/><line x1="32" y1="12" x2="32" y2="52" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'submarine', cat: 'craft', label: 'SE-LAM', spoken: 'Kapal Selam', svg: makeStickerSVG(`<rect x="27" y="14" width="6" height="12" rx="2" fill="#E6C567" stroke="#333B48" stroke-width="2"/><ellipse cx="32" cy="36" rx="22" ry="13" fill="#E6C567" stroke="#333B48" stroke-width="2.4"/><circle cx="24" cy="36" r="4" fill="#A5C9E1" stroke="#333B48" stroke-width="2"/><circle cx="36" cy="36" r="4" fill="#A5C9E1" stroke="#333B48" stroke-width="2"/><path d="M52 32 L58 28 L58 44 L52 40 Z" fill="#D97766" stroke="#333B48" stroke-width="2"/>`) },
  { id: 'candyplanet', cat: 'space', label: 'PER-MEN', spoken: 'Planet Permen', svg: makeStickerSVG(`<circle cx="32" cy="32" r="19" fill="#F4C2D0" stroke="#333B48" stroke-width="2.4"/><path d="M16 28 Q32 20 48 28" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/><path d="M15 37 Q32 45 49 37" fill="none" stroke="#9B89B3" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="21" r="2.5" fill="#E6C567"/><circle cx="40" cy="43" r="2.5" fill="#6FA3C7"/>`) },
  { id: 'iceplanet', cat: 'space', label: 'PLA-NET ES', spoken: 'Planet Es', svg: makeStickerSVG(`<circle cx="32" cy="32" r="19" fill="#A8D2EB" stroke="#333B48" stroke-width="2.4"/><path d="M16 26 L26 20 L34 26 L44 19 L50 26" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 40 Q32 48 48 38" fill="none" stroke="#5D90B5" stroke-width="3.5" stroke-linecap="round"/>`) },
  { id: 'goldplanet', cat: 'space', label: 'E-MAS', spoken: 'Planet Emas', svg: makeStickerSVG(`<circle cx="32" cy="32" r="19" fill="#F2C94C" stroke="#8C6214" stroke-width="2.4"/><circle cx="25" cy="26" r="4" fill="#E0A53A"/><circle cx="39" cy="37" r="5" fill="#E0A53A"/><polygon points="50,10 52,15 57,15 53,18 54,23 50,20 46,23 47,18 43,15 48,15" fill="#E6C567"/>`) },
  { id: 'rainbowplanet', cat: 'space', label: 'A-WAN', spoken: 'Pulau Awan', svg: makeStickerSVG(`<path d="M16 42 A11 11 0 0 1 26 26 A13 13 0 0 1 48 28 A10 10 0 0 1 48 44 Z" fill="#EFEAE1" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><circle cx="27" cy="34" r="2" fill="#333B48"/><circle cx="39" cy="34" r="2" fill="#333B48"/><path d="M30 39 Q33 42 36 39" fill="none" stroke="#333B48" stroke-width="1.8" stroke-linecap="round"/>`) },
  { id: 'tiger_space', cat: 'creatures', label: 'HA-RI-MAU', spoken: 'Harimau Angkasa', svg: makeStickerSVG(`<circle cx="32" cy="34" r="17" fill="#E09F5A" stroke="#333B48" stroke-width="2.4"/><path d="M18 22 L20 11 L28 19 M46 22 L44 11 L36 19" fill="#E09F5A" stroke="#333B48" stroke-width="2.2" stroke-linejoin="round"/><path d="M17 31 L23 32 M17 37 L23 36 M47 31 L41 32 M47 37 L41 36" stroke="#333B48" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="32" r="2" fill="#333B48"/><circle cx="38" cy="32" r="2" fill="#333B48"/><polygon points="32,36 29,39 35,39" fill="#333B48"/>`) },
  { id: 'penguin', cat: 'creatures', label: 'PE-NGU-IN', spoken: 'Penguin Astronot', svg: makeStickerSVG(`<ellipse cx="32" cy="36" rx="15" ry="19" fill="#333B48"/><ellipse cx="32" cy="39" rx="10" ry="13" fill="#F7F3EA"/><circle cx="27" cy="27" r="2" fill="#FFFFFF"/><circle cx="37" cy="27" r="2" fill="#FFFFFF"/><polygon points="32,30 28,34 36,34" fill="#E09F5A"/><ellipse cx="26" cy="54" rx="5" ry="2.5" fill="#E09F5A"/><ellipse cx="38" cy="54" rx="5" ry="2.5" fill="#E09F5A"/>`) },
  { id: 'flyplant', cat: 'creatures', label: 'TA-NA-MAN', spoken: 'Tanaman Terbang', svg: makeStickerSVG(`<path d="M32 54 L32 34" stroke="#5B8C68" stroke-width="4" stroke-linecap="round"/><path d="M32 45 Q18 44 16 34 Q28 34 32 45 Z M32 45 Q46 44 48 34 Q36 34 32 45 Z" fill="#7EA886" stroke="#333B48" stroke-width="2"/><circle cx="32" cy="24" r="13" fill="#D97766" stroke="#333B48" stroke-width="2.4"/><path d="M22 24 Q32 30 42 24" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="19" r="2" fill="#FFFFFF"/><circle cx="37" cy="19" r="2" fill="#FFFFFF"/>`) },
  { id: 'unicorn', cat: 'creatures', label: 'PE-GA-SUS', spoken: 'Kuda Terbang', svg: makeStickerSVG(`<polygon points="32,6 28,22 36,22" fill="#F2C94C" stroke="#8C6214" stroke-width="1.8"/><circle cx="32" cy="34" r="14" fill="#F7F3EA" stroke="#333B48" stroke-width="2.4"/><path d="M18 32 Q8 22 14 40 Z M46 32 Q56 22 50 40 Z" fill="#D995A5" stroke="#333B48" stroke-width="2" stroke-linejoin="round"/><circle cx="27" cy="32" r="2" fill="#333B48"/><circle cx="37" cy="32" r="2" fill="#333B48"/>`) },
  { id: 'aurora', cat: 'fx', label: 'AU-RO-RA', spoken: 'Cahaya Aurora', svg: makeStickerSVG(`<path d="M8 42 Q20 14 34 32 T56 22" fill="none" stroke="#7EA886" stroke-width="7" stroke-linecap="round" opacity="0.85"/><path d="M8 50 Q22 24 36 40 T56 32" fill="none" stroke="#9B89B3" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`) },
  { id: 'snowflake', cat: 'fx', label: 'SAL-JU', spoken: 'Bintang Salju', svg: makeStickerSVG(`<g stroke="#6FA3C7" stroke-width="3.5" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="56"/><line x1="11" y1="20" x2="53" y2="44"/><line x1="53" y1="20" x2="11" y2="44"/></g><circle cx="32" cy="32" r="6" fill="#DCEEF8" stroke="#6FA3C7" stroke-width="2.5"/>`) },
  { id: 'sparkle', cat: 'fx', label: 'KI-LAU', spoken: 'Kilau Bintang', svg: makeStickerSVG(`<path d="M32 8 Q34 26 52 32 Q34 38 32 56 Q30 38 12 32 Q30 26 32 8 Z" fill="#F2C94C" stroke="#8C6214" stroke-width="2.2" stroke-linejoin="round"/><circle cx="48" cy="14" r="3" fill="#A5C9E1"/>`) },
  { id: 'mushroom', cat: 'fx', label: 'JA-MUR', spoken: 'Jamur Cahaya', svg: makeStickerSVG(`<rect x="24" y="32" width="16" height="22" rx="5" fill="#EFEAE1" stroke="#333B48" stroke-width="2.4"/><path d="M10 34 A22 20 0 0 1 54 34 Z" fill="#9B89B3" stroke="#333B48" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="23" r="3.5" fill="#F2C94C"/><circle cx="38" cy="21" r="3" fill="#F2C94C"/><circle cx="31" cy="29" r="2.2" fill="#EFEAE1"/>`) }
];
const stickerImgCache = {};
STICKERS.forEach(st => {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(st.svg);
  img.onload = () => { if (activeTab === 'galaksi') drawGalaxyCanvas(); };
  stickerImgCache[st.id] = img;
});

// =========================================================================
// 3. PERSISTENT STATE (RPG PROGRESSION, COINS, CHESTS, GARAGE, BADGES)
// =========================================================================
const STORAGE_KEY = 'misi_warna_antariksa_v4_rpg';
const INITIAL_STICKERS = ['rocket','astronaut','cat_astro','ufo','planet','earth','moon','comet','meteor','alien','robot','rainbow'];
const DEFAULT_STATE = {
  childName: '',
  childAge: '',
  stars: 0,
  coins: 5, // starter coins
  chestsReady: 0,
  chestStarCounter: 0,
  voiceEnabled: true,
  voiceMode: 'tts',
  unlockAll: false,
  unlockedColors: ['sky', 'honey', 'coral'],
  unlockedStickers: INITIAL_STICKERS.slice(),
  ownedBrushSkills: ['watercolor'],
  ownedBgs: ['night', 'jungle', 'paper'],
  completedSheets: [],
  paintTank: 100,
  paintRefillProgress: 0,
  unlockedBadges: [],
  // Pet Companion & Rocket Garage
  petSpecies: 'cat',
  petAccessory: 'none',
  ownedPetAccs: ['none'],
  rocketBody: 'cream',
  ownedBodies: ['cream'],
  rocketWing: 'classic',
  ownedWings: ['classic'],
  rocketFlame: 'orange',
  ownedFlames: ['orange'],
  // Jelajah Planet progress
  exploredSteps: {},
  discoveries: {},
  // Stats & Planet Progression
  stats: { readCount: 0, mathCount: 0, meteorHits: 0, bestCombo: 0, bridgeWins: 0, scaleWins: 0, puzzleWins: 0 },
  mathFuel: 0,
  planetIdx: 0,
  maxPlanetReached: 0
};

let state = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const p = JSON.parse(raw);
    return {
      ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
      ...p,
      completedSheets: Array.isArray(p.completedSheets) ? p.completedSheets : [],
      unlockedBadges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges : [],
      ownedBrushSkills: Array.isArray(p.ownedBrushSkills) ? p.ownedBrushSkills : ['watercolor'],
      ownedBgs: Array.isArray(p.ownedBgs) ? p.ownedBgs : ['night', 'jungle', 'paper'],
      ownedPetAccs: Array.isArray(p.ownedPetAccs) ? p.ownedPetAccs : ['none'],
      ownedBodies: Array.isArray(p.ownedBodies) ? p.ownedBodies : ['cream'],
      ownedWings: Array.isArray(p.ownedWings) ? p.ownedWings : ['classic'],
      ownedFlames: Array.isArray(p.ownedFlames) ? p.ownedFlames : ['orange'],
      exploredSteps: (p.exploredSteps && typeof p.exploredSteps === 'object') ? p.exploredSteps : {},
      discoveries: (p.discoveries && typeof p.discoveries === 'object') ? p.discoveries : {},
      stats: { ...DEFAULT_STATE.stats, ...(p.stats || {}) }
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  updateHeader();
  renderPetaMisi();
}

function childCallSuffix() {
  const n = (state.childName || '').trim();
  return n ? `, ${n}` : '';
}

// Safe bounded choice generator (prevents infinite loop when ans is 1 or 10)
function pickMathChoices(ans, min = 1, max = 10, count = 4) {
  const near = [];
  for (let d = 1; d <= max - min; d++) {
    if (ans - d >= min) near.push(ans - d);
    if (ans + d <= max) near.push(ans + d);
  }
  const distractors = shuffle(near.slice(0, Math.min(near.length, 5))).slice(0, Math.max(0, count - 1));
  return shuffle([ans, ...distractors]);
}

function getCurrentLevelInfo() {
  let cur = LEVELS[0];
  let next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (state.stars >= LEVELS[i].minStars) {
      cur = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  return { cur, next };
}

function isBrushSkillUnlocked(skillId) {
  if (state.unlockAll) return true;
  if (skillId === 'watercolor') return true;
  return (state.ownedBrushSkills || ['watercolor']).includes(skillId);
}

// =========================================================================
// 4. AUDIO ENGINE (ORIGINAL BUILT-IN WEB SPEECH API + GAME SFX)
// =========================================================================
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.11, delay = 0) {
  if (!state.voiceEnabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + duration + 0.02);
}

const sfx = {
  pop()        { playTone(520, 0.09, 'sine', 0.10); playTone(680, 0.08, 'sine', 0.07, 0.04); },
  paint()      { playTone(440, 0.10, 'triangle', 0.09); playTone(587, 0.12, 'sine', 0.07, 0.05); },
  strokeDone() { playTone(587, 0.10, 'triangle', 0.10); playTone(784, 0.13, 'sine', 0.10, 0.07); },
  softNo()     { playTone(290, 0.14, 'sine', 0.08); playTone(250, 0.16, 'sine', 0.07, 0.08); },
  laser()      { playTone(880, 0.08, 'triangle', 0.09); playTone(1240, 0.10, 'sine', 0.08, 0.04); },
  chest()      {
    playTone(523, 0.12, 'triangle', 0.11, 0.00);
    playTone(659, 0.12, 'triangle', 0.11, 0.09);
    playTone(784, 0.12, 'triangle', 0.12, 0.18);
    playTone(1046, 0.30, 'sine', 0.13, 0.27);
  },
  launch()     {
    playTone(220, 0.25, 'sawtooth', 0.05, 0.0);
    playTone(330, 0.25, 'triangle', 0.08, 0.15);
    playTone(523, 0.25, 'triangle', 0.10, 0.30);
    playTone(784, 0.35, 'sine', 0.12, 0.45);
  },
  success()    {
    playTone(523.25, 0.14, 'triangle', 0.11, 0.00);
    playTone(659.25, 0.14, 'triangle', 0.11, 0.10);
    playTone(783.99, 0.18, 'triangle', 0.12, 0.20);
    playTone(1046.5, 0.28, 'sine', 0.11, 0.30);
  },
  sparkle()    { playTone(880 + Math.random() * 260, 0.05, 'sine', 0.04); }
};

const BASIC_SYLS = 'BCDGHJKLMNPRSTWY'.split('').flatMap(c => ['A', 'I', 'U', 'O'].map(v => c + v));

function playSyllable(raw) {
  speak(String(raw || '').trim().toLowerCase(), { rate: 0.85 });
}

const numAudioCache = {};
let activeNumAudio = null;

function stopNumAudio() {
  if (activeNumAudio) {
    try { activeNumAudio.pause(); activeNumAudio.currentTime = 0; } catch (_) {}
    activeNumAudio = null;
  }
}

function playCount(n) {
  if (!state.voiceEnabled) return;
  if (!(n >= 1 && n <= 10)) { speak(String(n), { rate: 1.0 }); return; }
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    stopNumAudio();
    let audio = numAudioCache[n];
    if (!audio) {
      audio = new Audio(`./audio/num/${n}.mp3`);
      audio.preload = 'auto';
      numAudioCache[n] = audio;
    }
    audio.currentTime = 0;
    activeNumAudio = audio;
    const p = audio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (_) {}
}

function speakLetterName(ch) {
  const c = String(ch || '').trim().toLowerCase();
  return c === 'l' ? 'el' : c;
}

function normalizeIndonesianSpeech(text) {
  let out = String(text || '');
  // Pronounce Indonesian "cat" (paint) as "cet", never English "cat" ("ket")!
  out = out.replace(/\bcat\b/gi, 'cet');
  return out;
}

function playMp3Sequence(files, onEnd) {
  stopNumAudio();
  const list = files.filter(Boolean);
  if (!list.length) { if (typeof onEnd === 'function') setTimeout(onEnd, 350); return; }
  let i = 0;
  function next() {
    if (i >= list.length || !state.voiceEnabled) {
      activeNumAudio = null;
      if (typeof onEnd === 'function') onEnd();
      return;
    }
    const src = list[i++];
    const audio = new Audio(src);
    activeNumAudio = audio;
    audio.onended = () => setTimeout(next, 120);
    audio.onerror = () => next();
    const p = audio.play();
    if (p && typeof p.catch === 'function') p.catch(() => next());
  }
  next();
}

const MP3_WORDS = new Set([
  'kuda','bola','buku','baju','topi','pita','dadu','batu','bumi',
  'api','sapi','roda','biru','mata','gigi','kaki','jari','tali',
  'kaca','meja','roti','susu','kopi','gula','labu','sate','cabe',
  'rusa','lele','naga','palu','paku','sapu','kayu','dasi','tisu'
]);

const MP3_PLANET_MAP = [
  ['hutan belantara', 'jungle'],
  ['danau monster', 'ocean'],
  ['planet mars', 'mars'],
  ['perang antar galaksi', 'war'],
  ['kristal aurora', 'crystal'],
  ['awan permen', 'candy'],
  ['kutub es', 'ice'],
  ['istana awan pelangi', 'rainbow']
];

function speakViaBundledMp3(text, opts = {}) {
  const lower = String(text || '').toLowerCase().trim();
  const files = [];

  // 1. Prioritaskan ucapan jawaban salah / feedback lebih dulu
  //    (mencegah "kurang tepat" ikut terbaca sebagai operator "dikurang")
  if (/kurang tepat|dihitung ulang|lihat lagi polanya|bandingkan lagi|bentuk yang lain/.test(lower)) {
    return playMp3Sequence(['./audio/fx/kurang_tepat.mp3'], opts.onEnd);
  }
  if (/tangki (cat|cet) (sudah )?habis/.test(lower)) return playMp3Sequence(['./audio/fx/tank_habis.mp3'], opts.onEnd);
  if (/benar sekali/.test(lower)) return playMp3Sequence(['./audio/fx/benar.mp3'], opts.onEnd);
  if (/semua bentuk terpasang/.test(lower)) return playMp3Sequence(['./audio/fx/keren_puzzle.mp3'], opts.onEnd);

  // 2. Cerita Galaksi (kalimat penuh maupun potongan saat tombol diganti)
  const storyKey = lower.replace(/[.!?]+$/g, '').trim();
  const MP3_STORY_MAP = {
    'astronot': 'who_astronot',
    'kucing astronot': 'who_kucing',
    'robot mini': 'who_robot',
    'alien ramah': 'who_alien',
    'naga angkasa': 'who_naga',
    'planet hutan belantara': 'where_hutan',
    'danau monster laut': 'where_danau',
    'planet mars': 'where_mars',
    'planet cincin': 'where_cincin',
    'planet kristal': 'where_kristal',
    'pulau awan permen': 'where_permen',
    'kutub es bintang': 'where_es',
    'istana awan pelangi': 'where_pelangi',
    'mengejar komet': 'do_komet',
    'mewarnai bintang': 'do_bintang',
    'kabur dari sinar laser': 'do_laser',
    'berteman dengan gurita planet': 'do_gurita'
  };
  const storyFull = storyKey.match(/^(.+?)\s+pergi ke\s+(.+?)\s+untuk\s+(.+)$/);
  if (storyFull && MP3_STORY_MAP[storyFull[1]] && MP3_STORY_MAP[storyFull[2]] && MP3_STORY_MAP[storyFull[3]]) {
    return playMp3Sequence([
      `./audio/story/${MP3_STORY_MAP[storyFull[1]]}.mp3`,
      './audio/story/pergi_ke.mp3',
      `./audio/story/${MP3_STORY_MAP[storyFull[2]]}.mp3`,
      './audio/story/untuk.mp3',
      `./audio/story/${MP3_STORY_MAP[storyFull[3]]}.mp3`
    ], opts.onEnd);
  }
  if (MP3_STORY_MAP[storyKey]) {
    return playMp3Sequence([`./audio/story/${MP3_STORY_MAP[storyKey]}.mp3`], opts.onEnd);
  }

  // 3. Ucapan mendarat di planet
  if (lower.includes('mendarat di')) {
    const match = MP3_PLANET_MAP.find(([kw]) => lower.includes(kw));
    if (match) {
      playMp3Sequence([`./audio/planet/${match[1]}.mp3`], opts.onEnd);
      return;
    }
  }

  // 3. Soal hitungan (Hitung Roket & Tangkis Meteor mode matematika)
  if (/kode peluncuran|tambah|kurang/.test(lower)) {
    const tokens = lower.match(/\b(\d{1,2}|tambah|kurang)\b/g);
    if (tokens && tokens.length > 0) {
      if (lower.includes('kode peluncuran')) files.push('./audio/op/kode.mp3');
      tokens.forEach(tok => {
        if (tok === 'tambah') files.push('./audio/op/tambah.mp3');
        else if (tok === 'kurang') files.push('./audio/op/kurang.mp3');
        else {
          const n = parseInt(tok, 10);
          if (n >= 0 && n <= 12) files.push(`./audio/num/${n}.mp3`);
        }
      });
      files.push('./audio/op/samadengan.mp3');
      playMp3Sequence(files, opts.onEnd);
      return;
    }
  }

  // 4. Kata saat Belajar Nulis & Tangkis Meteor
  const cleanWord = lower.replace(/[^a-z\s]/g, '').trim();
  if (MP3_WORDS.has(cleanWord)) {
    playMp3Sequence([`./audio/word/${cleanWord}.mp3`], opts.onEnd);
    return;
  }
  const writeMatch = lower.match(/ayo tulis kata\s+([a-z]+)/);
  if (writeMatch && MP3_WORDS.has(writeMatch[1])) {
    playMp3Sequence(['./audio/op/ayo_tulis.mp3', `./audio/word/${writeMatch[1]}.mp3`], opts.onEnd);
    return;
  }
  const greatWordMatch = lower.match(/hebat!\s*([a-z]+)/);
  if (greatWordMatch && MP3_WORDS.has(greatWordMatch[1])) {
    playMp3Sequence(['./audio/fx/hebat.mp3', `./audio/word/${greatWordMatch[1]}.mp3`], opts.onEnd);
    return;
  }
  if (/menangkis meteor/.test(lower)) return playMp3Sequence(['./audio/fx/mulai_meteor.mp3'], opts.onEnd);
  if (/suara aktif/.test(lower)) return playMp3Sequence(['./audio/fx/suara_aktif.mp3'], opts.onEnd);
  if (/lebih banyak/.test(lower)) return playMp3Sequence(['./audio/fx/tanya_banyak.mp3'], opts.onEnd);
  if (/lebih sedikit/.test(lower)) return playMp3Sequence(['./audio/fx/tanya_sedikit.mp3'], opts.onEnd);
  if (/lebih besar/.test(lower)) return playMp3Sequence(['./audio/fx/tanya_besar.mp3'], opts.onEnd);
  if (/lebih kecil/.test(lower)) return playMp3Sequence(['./audio/fx/tanya_kecil.mp3'], opts.onEnd);
  if (/rahasia sekarang/.test(lower)) return playMp3Sequence(['./audio/fx/kertas_rahasia.mp3'], opts.onEnd);
  if (/mewarnaimu sudah selesai/.test(lower)) return playMp3Sequence(['./audio/fx/gambar_selesai.mp3'], opts.onEnd);
  if (/\b(hor[eé]+|hebat|selamat|keren|yey)\b/.test(lower)) return playMp3Sequence(['./audio/fx/hebat.mp3'], opts.onEnd);

  // Fallback SFX bila ada teks dinamis di luar daftar
  sfx.pop();
  if (typeof opts.onEnd === 'function') setTimeout(opts.onEnd, 450);
}

function speak(text, opts = {}) {
  if (!state.voiceEnabled) {
    if (typeof opts.onEnd === 'function') setTimeout(opts.onEnd, 450);
    return;
  }
  if (state.voiceMode === 'mp3' || !('speechSynthesis' in window)) {
    speakViaBundledMp3(text, opts);
    return;
  }
  try {
    stopNumAudio();
    window.speechSynthesis.cancel();
    const cleaned = normalizeIndonesianSpeech(text);
    const isCelebration = Boolean(opts.excited) || /\b(hor[eé]+|hebat|selamat|keren|yey)\b/i.test(cleaned);
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = 'id-ID';
    utter.rate = typeof opts.rate === 'number' ? opts.rate : (isCelebration ? 0.96 : 0.89);
    utter.pitch = isCelebration ? 1.24 : 1.08;
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('id'));
    if (idVoice) utter.voice = idVoice;
    if (typeof opts.onEnd === 'function') {
      let called = false;
      const done = () => { if (!called) { called = true; opts.onEnd(); } };
      utter.onend = done;
      utter.onerror = done;
      setTimeout(done, 4500);
    }
    window.speechSynthesis.speak(utter);
  } catch (e) {
    if (typeof opts.onEnd === 'function') opts.onEnd();
  }
}

// =========================================================================
// 5. REWARD ENGINE (FLOATING +1/+2 POINT POPUPS + CHESTS + ACHIEVEMENTS)
// =========================================================================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast-banner');
  document.getElementById('toast-text').textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}
document.getElementById('toast-close').addEventListener('click', () => {
  document.getElementById('toast-banner').classList.add('hidden');
});

// Game-style floating point popup rising from the top-right corner of Stars / Coins / Chest!
function spawnFloatingGain(anchorId, label, color = '#B58414', delayMs = 0) {
  const run = () => {
    const anchor = typeof anchorId === 'string' ? document.getElementById(anchorId) : anchorId;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    anchor.classList.remove('anim-pop');
    void anchor.offsetWidth;
    anchor.classList.add('anim-pop');

    const pop = document.createElement('div');
    pop.className = 'float-gain-pop flex items-center gap-1';
    if (String(label).includes('🪙')) {
      pop.innerHTML = String(label).replace(/🪙/g, coinSVG(14));
    } else {
      pop.textContent = label;
    }
    pop.style.color = color;
    const left = Math.min(window.innerWidth - 76, Math.max(8, rect.right - 22));
    const top = Math.max(8, rect.top - 10);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1450);
  };
  if (delayMs > 0) setTimeout(run, delayMs);
  else run();
}

function unlockNextSticker() {
  const locked = STICKERS.filter(s => !state.unlockedStickers.includes(s.id));
  if (!locked.length) return null;
  const pick = locked[0];
  state.unlockedStickers.push(pick.id);
  renderStickers();
  return pick;
}

function checkAchievements() {
  let newlyUnlocked = [];
  ACHIEVEMENTS.forEach(a => {
    if (!state.unlockedBadges.includes(a.id) && a.check(state)) {
      state.unlockedBadges.push(a.id);
      state.coins += 2;
      newlyUnlocked.push(a);
    }
  });
  if (newlyUnlocked.length) {
    renderAchievements();
    const first = newlyUnlocked[0];
    setTimeout(() => {
      sfx.chest();
      spawnFloatingGain('hdr-coins-pill', `+${newlyUnlocked.length * 2} 🪙`, '#C26D27', 0);
      showToast(`🏅 Lencana Baru: ${first.icon} ${first.title}!`);
    }, 550);
  }
}

function awardMissionReward(reason, starsGain = 1, coinsGain = 2, bonusChest = false) {
  const prevLv = getCurrentLevelInfo().cur.lv;
  const prevSkills = BRUSH_SKILLS.filter(s => isBrushSkillUnlocked(s.id)).length;
  const prevChests = state.chestsReady || 0;

  state.stars += starsGain;
  state.coins += coinsGain;
  state.chestStarCounter = Math.max(0, Number(state.chestStarCounter) || 0) + starsGain;
  if (bonusChest) state.chestsReady += 1;
  if (state.chestStarCounter >= 3) {
    const earnedChests = Math.floor(state.chestStarCounter / 3);
    state.chestsReady += earnedChests;
    state.chestStarCounter = state.chestStarCounter % 3;
  }
  const chestsGained = Math.max(0, state.chestsReady - prevChests);

  checkAchievements();
  saveState();
  renderMagicSkillBar();
  renderGalBgBar();
  renderGarasi();

  // Floating +1 / +2 / +1 🎁 animations right above the header counters & treasure chest!
  if (starsGain > 0) spawnFloatingGain('hdr-stars-pill', `+${starsGain}`, '#B58414', 0);
  if (coinsGain > 0) spawnFloatingGain('hdr-coins-pill', `+${coinsGain}`, '#C26D27', 120);
  if (chestsGained > 0) {
    spawnFloatingGain('btn-chest-hdr', `+${chestsGained} 🎁`, '#B58414', 220);
    spawnFloatingGain('peta-open-chest-btn', `+${chestsGained} 🎁`, '#B58414', 220);
  }

  // Only show compact banner for Level Up
  const newLv = getCurrentLevelInfo().cur;
  if (newLv.lv > prevLv) {
    showToast(`🎖️ Naik ke Level ${newLv.lv}: ${newLv.title}!`);
  }
}

function openTreasureChest() {
  if (state.chestsReady <= 0) {
    sfx.softNo();
    const need = Math.max(1, 3 - state.chestStarCounter);
    showToast(`Kumpulkan ${need} ⭐ Bintang lagi untuk membuka Peti!`);
    return;
  }
  state.chestsReady -= 1;
  syncOpaqueModalTheme();
  sfx.chest();

  // All unlockables must be bought with coins, so chests always award coins!
  const coinRolls = [5, 8, 10];
  const bonusCoins = coinRolls[Math.floor(Math.random() * coinRolls.length)];
  const title = bonusCoins >= 10 ? 'Jackpot Koin!' : 'Harta Karun Koin!';
  const spokenTitle = title;
  const desc = `Kamu mendapat +${bonusCoins} Koin Bintang untuk belanja di Garasi, Warnai, atau Galaksi!`;
  state.coins += bonusCoins;

  checkAchievements();
  saveState();
  renderGarasi();
  spawnFloatingGain('hdr-coins-pill', `+${bonusCoins}`, '#C26D27', 120);
  spawnFloatingGain('peta-open-chest-btn', `+${bonusCoins} 🪙`, '#C26D27', 120);
  document.getElementById('chest-reward-icon').innerHTML = coinSVG(58);
  document.getElementById('chest-reward-title').textContent = title;
  document.getElementById('chest-reward-desc').textContent = desc;
  document.getElementById('chest-modal').classList.remove('hidden');
  speak(`Hore! ${spokenTitle}`, { excited: true });
}

document.getElementById('btn-chest-hdr').addEventListener('click', openTreasureChest);
document.getElementById('peta-open-chest-btn').addEventListener('click', openTreasureChest);
document.getElementById('chest-close-btn').addEventListener('click', () => {
  document.getElementById('chest-modal').classList.add('hidden');
});

function updateHeader() {
  const pet = PET_SPECIES.find(p => p.id === state.petSpecies) || PET_SPECIES[0];
  const lvInfo = getCurrentLevelInfo();
  document.getElementById('hdr-pet-emoji').textContent = pet.emoji;
  document.getElementById('hdr-level-badge').textContent = `Lv.${lvInfo.cur.lv}`;
  document.getElementById('hdr-stars').textContent = String(state.stars);
  document.getElementById('hdr-coins').textContent = String(state.coins);
  document.getElementById('voice-icon').textContent = state.voiceEnabled ? '🔊' : '🔇';

  const chestBtn = document.getElementById('btn-chest-hdr');
  if (state.chestsReady > 0) {
    chestBtn.classList.remove('hidden');
    chestBtn.classList.add('inline-flex');
    document.getElementById('hdr-chest-count').textContent = `${state.chestsReady} Peti!`;
  } else {
    chestBtn.classList.add('hidden');
    chestBtn.classList.remove('inline-flex');
  }

  const name = (state.childName || '').trim();
  const age = String(state.childAge || '').trim();
  const pillLabel = document.getElementById('hdr-profile-label');
  const subEl = document.getElementById('hdr-subtitle');
  if (name && age) {
    pillLabel.textContent = `${name} · ${age} thn`;
    subEl.textContent = `Kapten ${name} (${age} thn) · ${lvInfo.cur.title}`;
  } else if (name) {
    pillLabel.textContent = name;
    subEl.textContent = `Kapten ${name} · ${lvInfo.cur.title}`;
  } else {
    pillLabel.textContent = 'Isi Nama';
    subEl.textContent = `${lvInfo.cur.title} · Baca · Tulis · Hitung`;
  }
}

document.getElementById('btn-voice-toggle').addEventListener('click', () => {
  state.voiceEnabled = !state.voiceEnabled;
  saveState();
  if (state.voiceEnabled) { sfx.pop(); speak('Suara aktif! Ayo bermain!'); }
  else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
});

// =========================================================================
// 6. TAB NAVIGATION
// =========================================================================
let activeTab = 'peta';
function switchTab(tab) {
  if (activeTab === 'jelajah' && tab !== 'jelajah' && typeof stopJelajahMic === 'function') stopJelajahMic();
  activeTab = tab;
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(`tab-${tab}`).classList.remove('hidden');
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const isActive = btn.dataset.tab === tab || (tab === 'jelajah' && btn.dataset.tab === 'peta');
    btn.style.background = isActive ? 'rgba(111, 163, 199, 0.26)' : 'var(--card)';
    btn.style.borderColor = isActive ? '#5D90B5' : '';
  });
  sfx.pop();
  requestAnimationFrame(() => {
    if (tab === 'peta') renderPetaMisi();
    if (tab === 'jelajah') { if (typeof resizeJelajahCanvas === 'function') resizeJelajahCanvas(); }
    if (tab === 'baca') { resizeBacaBrushCanvas(); bacaTracer.resize(); }
    if (tab === 'meteor') { resizeMeteorCanvas(); syncMeteorOverlays(); }
    if (tab === 'hitung') { resizePlanetCanvas(); if (typeof syncMathStartUI === 'function') syncMathStartUI(); if (typeof mathStarted !== 'undefined' && mathStarted && mathProblem) speak(mathProblem.spoken, { rate: 0.86 }); }
    if (tab === 'galaksi') resizeGalaxyCanvas();
    if (tab === 'main') { if (typeof renderArcadeHub === 'function') renderArcadeHub(); }
    if (tab === 'garasi') { renderGarasi(); renderAchievements(); drawGarasiRocket(); }
  });
}
document.querySelectorAll('.nav-tab').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
document.querySelectorAll('.goto-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.goto)));

// Custom Illustrated SVG Medallions for the 5 Planets (Visual-First Map!)
const PLANET_SVGS = [
  // 0: Hutan Belantara
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="22" fill="#8CC096" stroke="#333B48" stroke-width="2.8"/><path d="M14 40 Q26 30 38 38 Q48 32 53 40 A22 22 0 0 1 14 40 Z" fill="#5B8C68"/><polygon points="24,20 18,34 30,34" fill="#467554" stroke="#333B48" stroke-width="1.8" stroke-linejoin="round"/><polygon points="40,18 33,34 47,34" fill="#467554" stroke="#333B48" stroke-width="1.8" stroke-linejoin="round"/><circle cx="24" cy="18" r="2.2" fill="#E6C567"/><circle cx="48" cy="24" r="2" fill="#E6C567"/></svg>`,
  // 1: Danau Monster Laut
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="22" fill="#77B1D4" stroke="#333B48" stroke-width="2.8"/><path d="M12 38 Q22 32 32 38 Q42 44 52 38 A22 22 0 0 1 12 38 Z" fill="#4C82A6"/><path d="M22 36 Q26 24 31 35 Q36 27 40 36" fill="#5D928B" stroke="#333B48" stroke-width="2.2" stroke-linecap="round"/><circle cx="28" cy="28" r="1.8" fill="#FFFFFF"/><circle cx="46" cy="22" r="3" fill="#EFEAE1" opacity="0.8"/></svg>`,
  // 2: Mars Gersang
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="36" rx="29" ry="9" fill="none" stroke="#E6C567" stroke-width="3.2" transform="rotate(-14 32 36)"/><circle cx="32" cy="34" r="19" fill="#D97766" stroke="#333B48" stroke-width="2.8"/><circle cx="25" cy="29" r="4" fill="#B85C4D"/><circle cx="39" cy="37" r="3.2" fill="#B85C4D"/><circle cx="34" cy="23" r="2.2" fill="#B85C4D"/></svg>`,
  // 3: Zona Perang Galaksi
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" fill="#465578" stroke="#333B48" stroke-width="2.8"/><path d="M16 26 L48 42" stroke="#E6C567" stroke-width="3.2" stroke-linecap="round"/><path d="M20 44 L44 22" stroke="#7CC4E0" stroke-width="2.6" stroke-linecap="round"/><polygon points="32,18 35,26 43,27 37,32 39,40 32,36 25,40 27,32 21,27 29,26" fill="#E6C567" stroke="#333B48" stroke-width="1.6"/></svg>`,
  // 4: Planet Kristal Aurora
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" fill="#9B89B3" stroke="#333B48" stroke-width="2.8"/><polygon points="32,12 40,28 32,46 24,28" fill="#A5C9E1" stroke="#333B48" stroke-width="2.2" stroke-linejoin="round"/><polygon points="20,26 26,34 21,46 16,36" fill="#E6C567" stroke="#333B48" stroke-width="1.8" stroke-linejoin="round"/><polygon points="44,26 48,36 43,46 38,34" fill="#7EA886" stroke="#333B48" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  // 5: Pulau Awan Permen
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" fill="#F0B6C5" stroke="#333B48" stroke-width="2.8"/><path d="M13 38 Q22 28 32 36 Q42 26 52 38 A21 21 0 0 1 13 38 Z" fill="#D995A5"/><circle cx="24" cy="24" r="4" fill="#FFFEFA" stroke="#333B48" stroke-width="2"/><circle cx="40" cy="22" r="3" fill="#E6C567"/></svg>`,
  // 6: Kutub Es Bintang
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" fill="#CFE8F5" stroke="#333B48" stroke-width="2.8"/><polygon points="20,44 30,22 38,44" fill="#99CBE8" stroke="#333B48" stroke-width="2" stroke-linejoin="round"/><polygon points="32,44 42,18 50,44" fill="#FFFEFA" stroke="#333B48" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="20" r="2.5" fill="#FFFEFA"/></svg>`,
  // 7: Istana Awan Pelangi
  `<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" fill="#EFEAE1" stroke="#333B48" stroke-width="2.8"/><path d="M16 42 A16 16 0 0 1 48 42" fill="none" stroke="#D97766" stroke-width="3.5" stroke-linecap="round"/><path d="M21 42 A11 11 0 0 1 43 42" fill="none" stroke="#E6C567" stroke-width="3.5" stroke-linecap="round"/><path d="M26 42 A6 6 0 0 1 38 42" fill="none" stroke="#6FA3C7" stroke-width="3.5" stroke-linecap="round"/><polygon points="32,12 34,17 39,18 35,21 36,26 32,23 28,26 29,21 25,18 30,17" fill="#E6C567"/></svg>`
];
const PLANET_REWARD_ICONS = ['🖌️', '✨', '🌈', '💫', '🎁', coinSVG(14), '❄️', '👑'];

function makeIconPips(filled, total, onIcon, offIcon = '○') {
  let s = '';
  for (let i = 0; i < total; i++) s += (i < filled ? onIcon : offIcon) + (i < total - 1 ? ' ' : '');
  return s;
}

function renderPetWithAccessorySVG(petId, accId, sizePx = 80) {
  const pid = (petId === 'robot' || petId === 'dragon') ? petId : 'cat';

  // Koordinat kepala & mata eksak di dalam viewBox 100x100
  let petBody = '';
  let headAnchor = { cx: 50, topY: 32, eyeY: 50, scale: 1 };

  if (pid === 'cat') {
    headAnchor = { cx: 50, topY: 30, eyeY: 52, scale: 1.0 };
    petBody = `
      <g>
        <!-- Ears -->
        <polygon points="24,42 22,16 44,32" fill="#F29F3D" stroke="#2F3746" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="76,42 78,16 56,32" fill="#F29F3D" stroke="#2F3746" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="27,36 26,22 38,31" fill="#F7C794"/>
        <polygon points="73,36 74,22 62,31" fill="#F7C794"/>
        <!-- Head -->
        <rect x="20" y="30" width="60" height="52" rx="18" fill="#F6B253" stroke="#2F3746" stroke-width="3.2"/>
        <!-- Cheeks -->
        <ellipse cx="32" cy="61" rx="6" ry="3.5" fill="#E88073" opacity="0.55"/>
        <ellipse cx="68" cy="61" rx="6" ry="3.5" fill="#E88073" opacity="0.55"/>
        <!-- Eyes -->
        <circle cx="38" cy="52" r="4.8" fill="#2F3746"/>
        <circle cx="62" cy="52" r="4.8" fill="#2F3746"/>
        <circle cx="39.5" cy="50.5" r="1.6" fill="#FFFFFF"/>
        <circle cx="63.5" cy="50.5" r="1.6" fill="#FFFFFF"/>
        <!-- Nose & Smile -->
        <polygon points="46,59 54,59 50,64" fill="#D97766"/>
        <path d="M41,66 Q45.5,71 50,65 Q54.5,71 59,66" fill="none" stroke="#2F3746" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Whiskers -->
        <line x1="14" y1="57" x2="26" y2="59" stroke="#2F3746" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="14" y1="65" x2="26" y2="63" stroke="#2F3746" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="86" y1="57" x2="74" y2="59" stroke="#2F3746" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="86" y1="65" x2="74" y2="63" stroke="#2F3746" stroke-width="2.2" stroke-linecap="round"/>
      </g>`;
  } else if (pid === 'robot') {
    headAnchor = { cx: 50, topY: 28, eyeY: 50, scale: 1.0 };
    petBody = `
      <g>
        <!-- Side Antennas -->
        <line x1="16" y1="48" x2="16" y2="28" stroke="#D97766" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="16" cy="25" r="4.5" fill="#D97766" stroke="#2F3746" stroke-width="2.2"/>
        <line x1="84" y1="48" x2="84" y2="28" stroke="#D97766" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="84" cy="25" r="4.5" fill="#D97766" stroke="#2F3746" stroke-width="2.2"/>
        <!-- Side Ears -->
        <rect x="12" y="46" width="10" height="22" rx="4" fill="#D97766" stroke="#2F3746" stroke-width="2.5"/>
        <rect x="78" y="46" width="10" height="22" rx="4" fill="#D97766" stroke="#2F3746" stroke-width="2.5"/>
        <!-- Head -->
        <rect x="22" y="28" width="56" height="54" rx="14" fill="#E6E2EC" stroke="#2F3746" stroke-width="3.2"/>
        <!-- Top light -->
        <rect x="40" y="22" width="20" height="7" rx="3.5" fill="#E6C567" stroke="#2F3746" stroke-width="2.2"/>
        <!-- Screen Visor -->
        <rect x="30" y="39" width="40" height="22" rx="8" fill="#2A3248"/>
        <!-- Eyes -->
        <rect x="36" y="44" width="7" height="12" rx="3.5" fill="#5D90B5"/>
        <rect x="57" y="44" width="7" height="12" rx="3.5" fill="#5D90B5"/>
        <circle cx="39" cy="47" r="1.6" fill="#FFFFFF"/>
        <circle cx="60" cy="47" r="1.6" fill="#FFFFFF"/>
        <!-- Mouth -->
        <rect x="42" y="68" width="16" height="6" rx="3" fill="#2A3248"/>
      </g>`;
  } else {
    // Dragon (cute front-facing green space dragon so hats & glasses sit naturally!)
    headAnchor = { cx: 50, topY: 30, eyeY: 50, scale: 1.0 };
    petBody = `
      <g>
        <!-- Little Wings / Spikes -->
        <polygon points="22,58 8,44 16,66" fill="#9B89B3" stroke="#2F3746" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="78,58 92,44 84,66" fill="#9B89B3" stroke="#2F3746" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Cute Horns -->
        <polygon points="34,34 26,16 42,28" fill="#E6C567" stroke="#2F3746" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="66,34 74,16 58,28" fill="#E6C567" stroke="#2F3746" stroke-width="2.6" stroke-linejoin="round"/>
        <!-- Head -->
        <rect x="22" y="28" width="56" height="54" rx="22" fill="#6BB08C" stroke="#2F3746" stroke-width="3.2"/>
        <!-- Belly / Snout Patch -->
        <ellipse cx="50" cy="65" rx="18" ry="12" fill="#A6D9B9"/>
        <!-- Eyes -->
        <circle cx="37" cy="49" r="5" fill="#2F3746"/>
        <circle cx="63" cy="49" r="5" fill="#2F3746"/>
        <circle cx="38.5" cy="47.5" r="1.7" fill="#FFFFFF"/>
        <circle cx="64.5" cy="47.5" r="1.7" fill="#FFFFFF"/>
        <!-- Nostrils & Happy Smile -->
        <circle cx="44" cy="61" r="2" fill="#2F3746"/>
        <circle cx="56" cy="61" r="2" fill="#2F3746"/>
        <path d="M40,68 Q50,74 60,68" fill="none" stroke="#2F3746" stroke-width="2.6" stroke-linecap="round"/>
      </g>`;
  }

  let accSvg = '';
  const cx = headAnchor.cx;
  const topY = headAnchor.topY;
  const eyeY = headAnchor.eyeY;

  if (accId === 'cap') {
    accSvg = `
      <g transform="translate(${cx}, ${topY - 2})">
        <path d="M-24,4 A24,20 0 0 1 24,4 Z" fill="#5D90B5" stroke="#2F3746" stroke-width="2.8" stroke-linejoin="round"/>
        <ellipse cx="14" cy="4" rx="18" ry="5.5" fill="#4A7A9E" stroke="#2F3746" stroke-width="2.6"/>
        <circle cx="0" cy="-16" r="3.5" fill="#E6C567" stroke="#2F3746" stroke-width="2"/>
      </g>`;
  } else if (accId === 'crown') {
    accSvg = `
      <g transform="translate(${cx}, ${topY - 2})">
        <polygon points="-20,4 -24,-18 -10,-6 0,-22 10,-6 24,-18 20,4" fill="#E6C567" stroke="#2F3746" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="0" cy="-6" r="3.2" fill="#D97766"/>
        <circle cx="-11" cy="-2" r="2.2" fill="#6FA3C7"/>
        <circle cx="11" cy="-2" r="2.2" fill="#6FA3C7"/>
      </g>`;
  } else if (accId === 'helmet') {
    accSvg = `
      <g transform="translate(${cx}, ${topY})">
        <path d="M-28,6 C-28,-22 28,-22 28,6 Z" fill="#7EA886" stroke="#2F3746" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M-30,6 Q0,11 30,6" fill="none" stroke="#2F3746" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="0" cy="-8" r="4" fill="#E6C567" stroke="#2F3746" stroke-width="2"/>
      </g>`;
  } else if (accId === 'glasses') {
    accSvg = `
      <g transform="translate(${cx}, ${eyeY})">
        <rect x="-24" y="-8" width="20" height="15" rx="6" fill="#2A3248" stroke="#2F3746" stroke-width="2.6"/>
        <rect x="4" y="-8" width="20" height="15" rx="6" fill="#2A3248" stroke="#2F3746" stroke-width="2.6"/>
        <line x1="-4" y1="-2" x2="4" y2="-2" stroke="#2F3746" stroke-width="3"/>
        <line x1="-20" y1="-4" x2="-13" y2="-4" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
        <line x1="8" y1="-4" x2="15" y2="-4" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      </g>`;
  } else if (accId === 'star') {
    accSvg = `
      <g transform="translate(82, 18)">
        <polygon points="0,-13 3.8,-4.2 13,-3.2 6,3.2 8,12 0,7.2 -8,12 -6,3.2 -13,-3.2 -3.8,-4.2" fill="#E6C567" stroke="#2F3746" stroke-width="2.2" stroke-linejoin="round"/>
      </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="display:block;overflow:visible;">${petBody}${accSvg}</svg>`;
}

function applyPetAccessoryPosition(accEl, accId, petId, scale = 'garasi') {
  // Dipertahankan kosong untuk kompatibilitas mundur — tampilan sekarang memakai renderPetWithAccessorySVG()
  if (accEl) accEl.textContent = '';
}
