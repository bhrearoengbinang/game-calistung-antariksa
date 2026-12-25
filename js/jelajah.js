'use strict';
// =========================================================================
// 16. JELAJAH PLANET (10 LANGKAH + KARTU BACA SUARA + ALBUM PENEMUAN)
// =========================================================================
const JELAJAH_MAX_STEPS = 10;
const JELAJAH_ENCOUNTER_STEPS = { 2: 0, 4: 1, 5: 2, 7: 3, 9: 4, 10: 5 };

const JELAJAH_CONSONANTS = [
  { c: 'b', bg: '#DCEAF4', words: ['ba ju', 'bo la', 'bu ku', 'ba tu', 'bi ru'] },
  { c: 'c', bg: '#F4DFD8', words: ['ca be', 'ci ci', 'cu ci', 'co ba', 'ca ri'] },
  { c: 'd', bg: '#DCEFE3', words: ['da si', 'da du', 'de wi', 'do a', 'du ri'] },
  { c: 'f', bg: '#E9E2F2', words: ['fo to', 'fa ni', 'fi la', 'fo ri', 'fa ti'] },
  { c: 'g', bg: '#F7EBC6', words: ['gi gi', 'gu la', 'gu ri', 'ga ya', 'ge ma'] },
  { c: 'h', bg: '#DCEAF4', words: ['ha ti', 'hi ju', 'hu lu', 'he ro', 'ha ri'] },
  { c: 'j', bg: '#F4DFD8', words: ['ja ri', 'ja mu', 'ju di', 'je mu', 'jo ni'] },
  { c: 'k', bg: '#DCEFE3', words: ['ku da', 'ka ki', 'ka ca', 'ko pi', 'ka yu'] },
  { c: 'l', bg: '#F7EBC6', words: ['la da', 'le le', 'lu cu', 'lo bi', 'la bu'] },
  { c: 'm', bg: '#E9E2F2', words: ['ma du', 'me ja', 'ma ta', 'mi lo', 'be mo'] },
  { c: 'n', bg: '#DCEAF4', words: ['na ga', 'na si', 'ni na', 'no ta', 'nu ri'] },
  { c: 'p', bg: '#F4DFD8', words: ['pi ta', 'pa lu', 'pa ku', 'po la', 'pi pi'] },
  { c: 'r', bg: '#DCEFE3', words: ['ro ti', 'ro da', 'ru sa', 'ra ja', 'ri ma'] },
  { c: 's', bg: '#F7EBC6', words: ['sa pi', 'sa te', 'su su', 'sa pu', 'so to'] },
  { c: 't', bg: '#DCEAF4', words: ['to pi', 'ta li', 'ti su', 'ta hu', 'tu gu'] },
  { c: 'v', bg: '#E9E2F2', words: ['va sa', 'vi la', 'vo la', 'va ri', 've na'] },
  { c: 'w', bg: '#F4DFD8', words: ['sa wi', 'we li', 'ku wu', 'wa ge', 'wo na'] },
  { c: 'y', bg: '#DCEFE3', words: ['yu ni', 'yo ga', 'ya ti', 'yo yo', 'ya ma'] },
  { c: 'z', bg: '#F7EBC6', words: ['zi ni', 'zo na', 'za ki', 'zi ra', 'ze bra'] }
];

function discSVG(bg, inner) {
  return `<svg viewBox="0 0 64 64" width="44" height="44" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="${bg}" stroke="#333B48" stroke-width="2.5"/>${inner}</svg>`;
}

const PLANET_DISCOVERIES = {
  jungle: [
    { id: 'j_tiger',   name: 'Harimau Angkasa',    svg: discSVG('#F7EBC6', '<circle cx="32" cy="34" r="15" fill="#E09F5A" stroke="#333B48" stroke-width="2.2"/><path d="M20 22 L22 13 L28 20 M44 22 L42 13 L36 20" fill="#E09F5A" stroke="#333B48" stroke-width="2"/><path d="M18 32 L24 33 M46 32 L40 33" stroke="#333B48" stroke-width="2.2" stroke-linecap="round"/><circle cx="27" cy="33" r="2" fill="#333B48"/><circle cx="37" cy="33" r="2" fill="#333B48"/>') },
    { id: 'j_plant',   name: 'Tanaman Karnivora',  svg: discSVG('#DCEFE3', '<line x1="32" y1="50" x2="32" y2="33" stroke="#5B8C68" stroke-width="4"/><circle cx="32" cy="24" r="12" fill="#D97766" stroke="#333B48" stroke-width="2.2"/><path d="M23 24 Q32 30 41 24" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/><circle cx="27" cy="19" r="1.8" fill="#FFFFFF"/><circle cx="37" cy="19" r="1.8" fill="#FFFFFF"/>') },
    { id: 'j_firefly', name: 'Kunang Raksasa',     svg: discSVG('#DCEAF4', '<ellipse cx="22" cy="26" rx="9" ry="5" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><ellipse cx="42" cy="26" rx="9" ry="5" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="32" cy="35" r="10" fill="#F2C94C" stroke="#8C6214" stroke-width="2"/><circle cx="29" cy="33" r="1.6" fill="#333B48"/><circle cx="35" cy="33" r="1.6" fill="#333B48"/>') },
    { id: 'j_mush',    name: 'Jamur Bercahaya',    svg: discSVG('#E9E2F2', '<rect x="26" y="34" width="12" height="16" rx="4" fill="#EFEAE1" stroke="#333B48" stroke-width="2"/><path d="M14 35 A18 16 0 0 1 50 35 Z" fill="#9B89B3" stroke="#333B48" stroke-width="2.2"/><circle cx="26" cy="26" r="3" fill="#F2C94C"/><circle cx="38" cy="24" r="2.5" fill="#F2C94C"/>') },
    { id: 'j_tree',    name: 'Pohon Kristal',      svg: discSVG('#DCEFE3', '<rect x="28" y="35" width="8" height="16" rx="2" fill="#A6846A" stroke="#333B48" stroke-width="2"/><polygon points="32,12 46,35 18,35" fill="#6FA3C7" stroke="#333B48" stroke-width="2.2" stroke-linejoin="round"/>') },
    { id: 'j_bird',    name: 'Burung Api Mini',    svg: discSVG('#F4DFD8', '<circle cx="32" cy="33" r="13" fill="#D97766" stroke="#333B48" stroke-width="2.2"/><polygon points="44,31 53,34 44,37" fill="#F2C94C" stroke="#8C6214" stroke-width="1.5"/><path d="M19 32 Q12 24 18 20 Q23 26 26 30" fill="#E6C567" stroke="#333B48" stroke-width="1.6"/><circle cx="36" cy="30" r="1.8" fill="#333B48"/>') }
  ],
  ocean: [
    { id: 'o_monster', name: 'Monster Laut Ramah', svg: discSVG('#DCEAF4', '<path d="M14 42 Q22 28 30 40 Q38 22 44 20 Q48 26 42 32 Q46 42 52 44 L14 44 Z" fill="#5D928B" stroke="#333B48" stroke-width="2.2"/><circle cx="40" cy="24" r="2" fill="#FFFFFF"/><circle cx="40" cy="24" r="1" fill="#333B48"/>') },
    { id: 'o_octo',    name: 'Gurita Pelangi',     svg: discSVG('#E9E2F2', '<circle cx="32" cy="27" r="12" fill="#9B89B3" stroke="#333B48" stroke-width="2.2"/><path d="M22 36 Q16 46 22 50 M28 38 Q26 48 30 51 M36 38 Q38 48 34 51 M42 36 Q48 46 42 50" stroke="#9B89B3" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="26" r="1.8" fill="#FFFFFF"/><circle cx="36" cy="26" r="1.8" fill="#FFFFFF"/>') },
    { id: 'o_jelly',   name: 'Ubur-Ubur Lampu',    svg: discSVG('#F4DFD8', '<path d="M18 33 A14 13 0 0 1 46 33 Z" fill="#D995A5" stroke="#333B48" stroke-width="2.2"/><path d="M23 34 Q21 44 25 50 M32 34 Q30 44 34 50 M41 34 Q43 44 39 50" stroke="#D995A5" stroke-width="3" stroke-linecap="round"/>') },
    { id: 'o_sub',     name: 'Kapal Selam Mini',   svg: discSVG('#F7EBC6', '<rect x="28" y="16" width="6" height="10" fill="#E6C567" stroke="#333B48" stroke-width="1.8"/><ellipse cx="32" cy="36" rx="18" ry="11" fill="#E6C567" stroke="#333B48" stroke-width="2.2"/><circle cx="26" cy="36" r="3.5" fill="#A5C9E1" stroke="#333B48" stroke-width="1.8"/><circle cx="38" cy="36" r="3.5" fill="#A5C9E1" stroke="#333B48" stroke-width="1.8"/>') },
    { id: 'o_pearl',   name: 'Mutiara Bintang',    svg: discSVG('#DCEAF4', '<path d="M14 38 A18 14 0 0 1 50 38 Z" fill="#D995A5" stroke="#333B48" stroke-width="2"/><circle cx="32" cy="34" r="9" fill="#FFFEFA" stroke="#333B48" stroke-width="2"/>') },
    { id: 'o_fish',    name: 'Ikan Terbang',       svg: discSVG('#DCEFE3', '<ellipse cx="30" cy="33" rx="14" ry="9" fill="#6FA3C7" stroke="#333B48" stroke-width="2"/><polygon points="43,33 53,25 53,41" fill="#E6C567" stroke="#333B48" stroke-width="1.8"/><circle cx="23" cy="31" r="2" fill="#333B48"/>') }
  ],
  mars: [
    { id: 'm_rover',  name: 'Rover Mars Tua',      svg: discSVG('#F4DFD8', '<rect x="18" y="29" width="28" height="13" rx="4" fill="#E6C567" stroke="#333B48" stroke-width="2"/><circle cx="22" cy="45" r="5" fill="#4A5C7A"/><circle cx="32" cy="45" r="5" fill="#4A5C7A"/><circle cx="42" cy="45" r="5" fill="#4A5C7A"/><rect x="36" y="17" width="10" height="7" rx="2" fill="#6FA3C7" stroke="#333B48" stroke-width="1.8"/>') },
    { id: 'm_dust',   name: 'Badai Debu Mini',     svg: discSVG('#F7EBC6', '<path d="M16 24 H46 M20 32 H44 M24 40 H40 M28 48 H36" stroke="#C96F5E" stroke-width="4" stroke-linecap="round"/>') },
    { id: 'm_magnet', name: 'Batu Magnet Merah',   svg: discSVG('#F4DFD8', '<polygon points="20,22 36,14 48,26 42,46 22,48 14,34" fill="#C96352" stroke="#333B48" stroke-width="2.2"/><circle cx="31" cy="32" r="4" fill="#E6C567"/>') },
    { id: 'm_crater', name: 'Kawah Emas',          svg: discSVG('#F7EBC6', '<ellipse cx="32" cy="35" rx="20" ry="12" fill="#D49A7A" stroke="#333B48" stroke-width="2.2"/><ellipse cx="32" cy="34" rx="11" ry="6" fill="#F2C94C" stroke="#8C6214" stroke-width="1.8"/>') },
    { id: 'm_lizard', name: 'Kadal Pasir Kosmik',  svg: discSVG('#DCEFE3', '<ellipse cx="32" cy="34" rx="15" ry="9" fill="#7EA886" stroke="#333B48" stroke-width="2"/><circle cx="44" cy="30" r="6" fill="#7EA886" stroke="#333B48" stroke-width="2"/><circle cx="46" cy="29" r="1.5" fill="#333B48"/>') },
    { id: 'm_flag',   name: 'Bendera Misterius',   svg: discSVG('#DCEAF4', '<line x1="22" y1="14" x2="22" y2="50" stroke="#333B48" stroke-width="3"/><path d="M22 15 L48 22 L22 30 Z" fill="#D97766" stroke="#333B48" stroke-width="2"/>') }
  ],
  war: [
    { id: 'w_robot',  name: 'Robot Penjaga',       svg: discSVG('#DCEAF4', '<rect x="20" y="18" width="24" height="18" rx="4" fill="#B8C4D0" stroke="#333B48" stroke-width="2.2"/><circle cx="27" cy="27" r="2.6" fill="#F2C94C"/><circle cx="37" cy="27" r="2.6" fill="#F2C94C"/><rect x="23" y="39" width="18" height="12" rx="3" fill="#6FA3C7" stroke="#333B48" stroke-width="2"/>') },
    { id: 'w_jet',    name: 'Pesawat Laser Mini',  svg: discSVG('#E9E2F2', '<polygon points="32,12 42,36 52,44 32,39 12,44 22,36" fill="#6FA3C7" stroke="#333B48" stroke-width="2.2"/>') },
    { id: 'w_shield', name: 'Perisai Energi',      svg: discSVG('#DCEAF4', '<path d="M32 13 L48 20 V34 Q48 46 32 52 Q16 46 16 34 V20 Z" fill="#7CC4E0" stroke="#2B4861" stroke-width="2.2"/>') },
    { id: 'w_sat',    name: 'Satelit Rusak',       svg: discSVG('#F7EBC6', '<rect x="10" y="26" width="12" height="12" fill="#6FA3C7" stroke="#333B48" stroke-width="1.8"/><rect x="42" y="26" width="12" height="12" fill="#6FA3C7" stroke="#333B48" stroke-width="1.8"/><rect x="25" y="24" width="14" height="16" rx="3" fill="#EFEAE1" stroke="#333B48" stroke-width="2"/>') },
    { id: 'w_pod',    name: 'Pod Pelarian',        svg: discSVG('#F4DFD8', '<path d="M20 42 L26 20 Q32 12 38 20 L44 42 Z" fill="#EFEAE1" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="29" r="4" fill="#E6C567" stroke="#333B48" stroke-width="1.8"/>') },
    { id: 'w_bat',    name: 'Baterai Plasma',      svg: discSVG('#DCEFE3', '<rect x="22" y="18" width="20" height="30" rx="4" fill="#7EA886" stroke="#333B48" stroke-width="2.2"/><rect x="27" y="13" width="10" height="5" rx="1.5" fill="#333B48"/><polygon points="34,25 27,35 32,35 30,43 37,32 32,32" fill="#F2C94C"/>') }
  ],
  crystal: [
    { id: 'c_deer',   name: 'Rusa Aurora',         svg: discSVG('#E9E2F2', '<circle cx="32" cy="36" r="12" fill="#A5C9E1" stroke="#333B48" stroke-width="2"/><path d="M24 26 L18 14 M22 20 L15 20 M40 26 L46 14 M42 20 L49 20" stroke="#8C6214" stroke-width="2.4" stroke-linecap="round"/><circle cx="28" cy="35" r="1.8" fill="#333B48"/><circle cx="36" cy="35" r="1.8" fill="#333B48"/>') },
    { id: 'c_cave',   name: 'Gua Kristal',         svg: discSVG('#DCEAF4', '<polygon points="32,12 46,28 38,50 26,50 18,28" fill="#9B89B3" stroke="#333B48" stroke-width="2.2"/><polygon points="32,12 38,28 32,50 26,28" fill="#DCEAF4" opacity="0.7"/>') },
    { id: 'c_rock',   name: 'Batu Melayang',       svg: discSVG('#DCEFE3', '<polygon points="20,30 34,18 46,28 40,42 22,40" fill="#7EA886" stroke="#333B48" stroke-width="2.2"/><line x1="22" y1="50" x2="42" y2="50" stroke="#333B48" stroke-width="2" stroke-dasharray="4 3"/>') },
    { id: 'c_bfly',   name: 'Kupu-Kupu Cahaya',    svg: discSVG('#F7EBC6', '<ellipse cx="22" cy="28" rx="10" ry="8" fill="#D995A5" stroke="#333B48" stroke-width="1.8"/><ellipse cx="42" cy="28" rx="10" ry="8" fill="#A5C9E1" stroke="#333B48" stroke-width="1.8"/><ellipse cx="32" cy="32" rx="3" ry="12" fill="#333B48"/>') },
    { id: 'c_prism',  name: 'Prisma Pelangi',      svg: discSVG('#E9E2F2', '<polygon points="32,12 50,46 14,46" fill="#DCEEF8" stroke="#333B48" stroke-width="2.2"/>') },
    { id: 'c_golem',  name: 'Golem Es Ramah',      svg: discSVG('#DCEAF4', '<rect x="20" y="20" width="24" height="26" rx="6" fill="#A8D2EB" stroke="#333B48" stroke-width="2.2"/><circle cx="27" cy="31" r="2.2" fill="#333B48"/><circle cx="37" cy="31" r="2.2" fill="#333B48"/><path d="M27 38 Q32 42 37 38" stroke="#333B48" stroke-width="2" stroke-linecap="round"/>') }
  ],
  candy: [
    { id: 'k_lolli',  name: 'Pohon Lolipop',       svg: discSVG('#F4DFD8', '<line x1="32" y1="36" x2="32" y2="52" stroke="#EFEAE1" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="25" r="13" fill="#D995A5" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="25" r="6" fill="none" stroke="#FFFFFF" stroke-width="3"/>') },
    { id: 'k_milk',   name: 'Sungai Susu',         svg: discSVG('#DCEAF4', '<path d="M12 36 Q22 26 32 36 T52 36 V48 H12 Z" fill="#FFFFFF" stroke="#5D90B5" stroke-width="2.2"/>') },
    { id: 'k_bunny',  name: 'Kelinci Awan',        svg: discSVG('#E9E2F2', '<ellipse cx="26" cy="20" rx="4" ry="10" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><ellipse cx="38" cy="20" rx="4" ry="10" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="32" cy="36" r="12" fill="#FFFFFF" stroke="#333B48" stroke-width="2"/><circle cx="28" cy="34" r="1.8" fill="#333B48"/><circle cx="36" cy="34" r="1.8" fill="#333B48"/>') },
    { id: 'k_donut',  name: 'Donat Terbang',       svg: discSVG('#F7EBC6', '<circle cx="32" cy="32" r="16" fill="#E0A55F" stroke="#333B48" stroke-width="2.2"/><circle cx="32" cy="32" r="6" fill="#F7EBC6" stroke="#333B48" stroke-width="2"/>') },
    { id: 'k_house',  name: 'Rumah Kue',           svg: discSVG('#F4DFD8', '<polygon points="32,14 48,30 16,30" fill="#D97766" stroke="#333B48" stroke-width="2"/><rect x="20" y="30" width="24" height="19" rx="3" fill="#EFEAE1" stroke="#333B48" stroke-width="2"/><rect x="28" y="38" width="8" height="11" fill="#A6846A"/>') },
    { id: 'k_rain',   name: 'Hujan Sprinkle',      svg: discSVG('#DCEFE3', '<path d="M18 30 A10 9 0 0 1 36 24 A9 8 0 0 1 48 32 Z" fill="#FFFFFF" stroke="#333B48" stroke-width="2"/><line x1="22" y1="38" x2="20" y2="45" stroke="#D97766" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="39" x2="30" y2="47" stroke="#6FA3C7" stroke-width="3" stroke-linecap="round"/><line x1="42" y1="38" x2="40" y2="45" stroke="#F2C94C" stroke-width="3" stroke-linecap="round"/>') }
  ],
  ice: [
    { id: 'i_peng',   name: 'Penguin Astronot',    svg: discSVG('#DCEAF4', '<ellipse cx="32" cy="35" rx="12" ry="15" fill="#333B48"/><ellipse cx="32" cy="38" rx="8" ry="10" fill="#FFFFFF"/><circle cx="28" cy="27" r="1.6" fill="#FFFFFF"/><circle cx="36" cy="27" r="1.6" fill="#FFFFFF"/><polygon points="32,30 29,33 35,33" fill="#E09F5A"/>') },
    { id: 'i_bear',   name: 'Beruang Salju',       svg: discSVG('#DCEAF4', '<circle cx="22" cy="22" r="5" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="42" cy="22" r="5" fill="#FFFFFF" stroke="#333B48" stroke-width="1.8"/><circle cx="32" cy="34" r="14" fill="#FFFFFF" stroke="#333B48" stroke-width="2"/><circle cx="27" cy="32" r="1.8" fill="#333B48"/><circle cx="37" cy="32" r="1.8" fill="#333B48"/>') },
    { id: 'i_igloo',  name: 'Iglo Bercahaya',      svg: discSVG('#E9E2F2', '<path d="M14 44 A18 18 0 0 1 50 44 Z" fill="#FFFFFF" stroke="#5D90B5" stroke-width="2.2"/><path d="M26 44 A6 7 0 0 1 38 44 Z" fill="#F2C94C" stroke="#5D90B5" stroke-width="1.8"/>') },
    { id: 'i_flake',  name: 'Salju Raksasa',       svg: discSVG('#DCEAF4', '<g stroke="#5D90B5" stroke-width="3.5" stroke-linecap="round"><line x1="32" y1="14" x2="32" y2="50"/><line x1="16" y1="23" x2="48" y2="41"/><line x1="48" y1="23" x2="16" y2="41"/></g>') },
    { id: 'i_seal',   name: 'Anjing Laut Kosmik',  svg: discSVG('#DCEFE3', '<ellipse cx="32" cy="35" rx="16" ry="11" fill="#A8C2D4" stroke="#333B48" stroke-width="2"/><circle cx="26" cy="32" r="1.8" fill="#333B48"/><circle cx="38" cy="32" r="1.8" fill="#333B48"/>') },
    { id: 'i_wolf',   name: 'Serigala Aurora',     svg: discSVG('#E9E2F2', '<polygon points="20,28 24,14 31,24 33,24 40,14 44,28 32,46" fill="#B8C4D0" stroke="#333B48" stroke-width="2"/><circle cx="27" cy="31" r="1.8" fill="#333B48"/><circle cx="37" cy="31" r="1.8" fill="#333B48"/>') }
  ],
  rainbow: [
    { id: 'r_dragon', name: 'Naga Pelangi',        svg: discSVG('#F7EBC6', '<circle cx="32" cy="33" r="13" fill="#7EA886" stroke="#333B48" stroke-width="2.2"/><path d="M19 30 Q10 20 16 38 M45 30 Q54 20 48 38" fill="#D995A5" stroke="#333B48" stroke-width="1.8"/><circle cx="27" cy="31" r="1.8" fill="#333B48"/><circle cx="37" cy="31" r="1.8" fill="#333B48"/>') },
    { id: 'r_pega',   name: 'Kuda Terbang',        svg: discSVG('#F4DFD8', '<polygon points="32,10 29,22 35,22" fill="#F2C94C"/><circle cx="32" cy="34" r="13" fill="#FFFFFF" stroke="#333B48" stroke-width="2"/><path d="M18 32 Q10 24 14 40 Z M46 32 Q54 24 50 40 Z" fill="#D995A5" stroke="#333B48" stroke-width="1.8"/>') },
    { id: 'r_crown',  name: 'Mahkota Langit',      svg: discSVG('#F7EBC6', '<path d="M16 42 L18 22 L26 30 L32 16 L38 30 L46 22 L48 42 Z" fill="#F2C94C" stroke="#8C6214" stroke-width="2.2" stroke-linejoin="round"/>') },
    { id: 'r_bridge', name: 'Jembatan Prisma',     svg: discSVG('#DCEAF4', '<path d="M12 44 A20 18 0 0 1 52 44" fill="none" stroke="#D97766" stroke-width="4.5"/><path d="M18 44 A14 12 0 0 1 46 44" fill="none" stroke="#F2C94C" stroke-width="4.5"/><path d="M24 44 A8 6 0 0 1 40 44" fill="none" stroke="#6FA3C7" stroke-width="4"/>') },
    { id: 'r_fairy',  name: 'Peri Bintang',        svg: discSVG('#E9E2F2', '<polygon points="32,12 37,26 52,27 40,36 44,50 32,41 20,50 24,36 12,27 27,26" fill="#F2C94C" stroke="#8C6214" stroke-width="2"/>') },
    { id: 'r_gate',   name: 'Pintu Awan Emas',     svg: discSVG('#F7EBC6', '<path d="M18 48 V28 A14 14 0 0 1 46 28 V48 Z" fill="#FFFFFF" stroke="#8C6214" stroke-width="2.5"/><circle cx="38" cy="37" r="2.2" fill="#8C6214"/>') }
  ]
};

let jelajahPlanetIdx = 0;
let jelajahLevel = 'dasar'; // 'dasar' | 'lanjut'
let jelajahCard = null; // { c, bg, items: [{ text, spoken, done }] }
let jelajahItemIdx = 0;
let jelajahScroll = 0;
let jelajahWalkAnim = 0;
let jelajahRec = null;
let jelajahListening = false;

function resizeJelajahCanvas() {
  const c = document.getElementById('jelajah-canvas');
  if (!c) return;
  ensureCanvasSize(c, c.getContext('2d'));
  drawJelajahCanvas();
}

function openJelajahPlanet(idx) {
  if (idx > (state.maxPlanetReached || 0) && !state.unlockAll) {
    sfx.softNo();
    showToast(`Mendaratlah di Planet ${idx + 1} dulu dengan roket!`);
    return;
  }
  jelajahPlanetIdx = idx % PLANETS.length;
  switchTab('jelajah');
  generateJelajahCard();
  renderJelajahUI();
  drawJelajahCanvas();
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateJelajahCard() {
  const entry = JELAJAH_CONSONANTS[Math.floor(Math.random() * JELAJAH_CONSONANTS.length)];
  const vowels = ['a', 'i', 'u', 'e', 'o'];
  let items = [];
  if (jelajahLevel === 'dasar') {
    const vPick = shuffleArr(vowels).slice(0, 4);
    vPick.forEach(v => items.push({ text: `${entry.c}${v} ${entry.c}${v}`, spoken: `${entry.c}${v}${entry.c}${v}`, done: false }));
    for (let i = 0; i < 4; i++) {
      const pair = shuffleArr(vowels).slice(0, 2);
      items.push({ text: `${entry.c}${pair[0]} ${entry.c}${pair[1]}`, spoken: `${entry.c}${pair[0]}${entry.c}${pair[1]}`, done: false });
    }
  } else {
    shuffleArr(vowels).forEach(v => items.push({ text: `${entry.c}${v}`, spoken: `${entry.c}${v}`, done: false }));
    shuffleArr(entry.words).slice(0, 3).forEach(w => items.push({ text: w, spoken: w.replace(/\s+/g, ''), done: false }));
  }
  jelajahCard = { c: entry.c, bg: jelajahLevel === 'dasar' ? '#FFFFFF' : entry.bg, items };
  jelajahItemIdx = 0;
}

function renderJelajahUI() {
  const pl = PLANETS[jelajahPlanetIdx % PLANETS.length];
  const steps = Math.min(JELAJAH_MAX_STEPS, Number((state.exploredSteps || {})[pl.id]) || 0);
  const found = (state.discoveries || {})[pl.id] || [];
  const elTitle = document.getElementById('jelajah-title');
  const elSteps = document.getElementById('jelajah-steps-label');
  const elBar = document.getElementById('jelajah-steps-bar');
  if (elTitle) elTitle.textContent = `${pl.icon} Jelajah ${pl.short}`;
  if (elSteps) elSteps.textContent = `🚶 ${steps} / ${JELAJAH_MAX_STEPS}`;
  if (elBar) elBar.style.width = `${Math.round((steps / JELAJAH_MAX_STEPS) * 100)}%`;

  const bDasar = document.getElementById('jelajah-lvl-dasar');
  const bLanjut = document.getElementById('jelajah-lvl-lanjut');
  if (bDasar) {
    bDasar.style.background = jelajahLevel === 'dasar' ? 'rgba(93,144,181,0.24)' : 'var(--card)';
    bDasar.style.borderColor = jelajahLevel === 'dasar' ? '#5D90B5' : 'var(--border)';
  }
  if (bLanjut) {
    bLanjut.style.background = jelajahLevel === 'lanjut' ? 'rgba(155,137,179,0.24)' : 'var(--card)';
    bLanjut.style.borderColor = jelajahLevel === 'lanjut' ? '#9B89B3' : 'var(--border)';
  }

  // Render card items (NO auto-read speech!)
  const cardWrap = document.getElementById('jelajah-card-box');
  if (cardWrap && jelajahCard) {
    cardWrap.style.background = jelajahCard.bg;
    document.getElementById('jelajah-card-letter').textContent = `${jelajahCard.c}${jelajahCard.c === 'c' ? 'a' : 'a'}`.toUpperCase().slice(0, 1) + 'a';
    const grid = document.getElementById('jelajah-card-grid');
    grid.innerHTML = '';
    jelajahCard.items.forEach((it, i) => {
      const cell = document.createElement('div');
      const isCur = i === jelajahItemIdx && !it.done;
      cell.className = 'rounded-xl border-2 px-2 py-3 text-center font-extrabold text-xl sm:text-2xl tracking-wide transition select-none';
      cell.style.borderColor = it.done ? '#5B8C68' : isCur ? '#D99B26' : 'rgba(51,59,72,0.18)';
      cell.style.background = it.done ? 'rgba(126,168,134,0.26)' : isCur ? 'rgba(242,201,76,0.42)' : 'rgba(255,255,255,0.75)';
      cell.style.color = it.done ? '#2E5438' : '#232B38';
      cell.textContent = it.done ? `✓ ${it.text}` : it.text;
      grid.appendChild(cell);
    });
  }

  // Render discovery album
  const album = document.getElementById('jelajah-album-grid');
  if (album) {
    album.innerHTML = '';
    const list = PLANET_DISCOVERIES[pl.id] || [];
    list.forEach(d => {
      const got = found.includes(d.id);
      const box = document.createElement('div');
      box.className = 'rounded-xl border p-1.5 flex flex-col items-center text-center gap-1';
      box.style.borderColor = got ? '#5B8C68' : 'var(--border)';
      box.style.opacity = got ? '1' : '0.45';
      box.innerHTML = got
        ? `${d.svg}<span class="text-[10px] font-bold leading-tight">${d.name}</span>`
        : `<div class="w-11 h-11 rounded-full border border-dashed border-[var(--border)] flex items-center justify-center text-lg">?</div><span class="text-[10px] text-[var(--muted-foreground)] font-semibold">???</span>`;
      album.appendChild(box);
    });
  }

  const micBtn = document.getElementById('jelajah-mic-btn');
  if (micBtn) {
    micBtn.textContent = jelajahListening ? '🛑 Berhenti' : '🎤 Baca';
    micBtn.style.background = jelajahListening ? '#D97766' : '#5D90B5';
  }
}

function drawJelajahCanvas() {
  const c = document.getElementById('jelajah-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const dims = ensureCanvasSize(c, ctx);
  if (!dims) return;
  const { w, h } = dims;
  const pl = PLANETS[jelajahPlanetIdx % PLANETS.length];
  const themes = {
    jungle:  ['#78A8C2', '#C8DEC4', '#4B7253', '#3F6347'],
    ocean:   ['#557B9C', '#99BCCF', '#366685', '#284E68'],
    mars:    ['#6B484B', '#D49A7A', '#B36451', '#8E4939'],
    war:     ['#171C2B', '#2A2F47', '#4A4454', '#332F3D'],
    crystal: ['#222B45', '#3C5473', '#4B446B', '#373052'],
    candy:   ['#F4C2D0', '#FCE4EC', '#E89EB4', '#D995A5'],
    ice:     ['#4E7A9B', '#A8D2EB', '#DCEEF8', '#99CBE8'],
    rainbow: ['#8BA9D0', '#EFEAE1', '#E6D6E8', '#D1BDD4']
  };
  const [sky1, sky2, g1, g2] = themes[pl.id] || themes.jungle;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, sky1); sky.addColorStop(0.7, sky2); sky.addColorStop(1, g1);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  // Parallax hills
  ctx.fillStyle = g2;
  ctx.beginPath(); ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 24) {
    ctx.lineTo(x, h * 0.68 + Math.sin((x + jelajahScroll * 0.5) * 0.025) * 14);
  }
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

  // Foreground path
  ctx.fillStyle = g1;
  ctx.fillRect(0, h * 0.74, w, h * 0.26);

  // Step markers
  const steps = Math.min(JELAJAH_MAX_STEPS, Number((state.exploredSteps || {})[pl.id]) || 0);
  const startX = 28, endX = w - 28;
  const stepY = h * 0.84;
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(startX, stepY); ctx.lineTo(endX, stepY); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i <= JELAJAH_MAX_STEPS; i++) {
    const px = startX + ((endX - startX) * i) / JELAJAH_MAX_STEPS;
    ctx.fillStyle = i <= steps ? '#F2C94C' : 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(px, stepY, i === steps ? 6 : 4, 0, Math.PI * 2); ctx.fill();
  }

  // Cute walking astronaut
  const bob = Math.abs(Math.sin(jelajahWalkAnim)) * 7;
  const ax = startX + ((endX - startX) * steps) / JELAJAH_MAX_STEPS;
  const ay = h * 0.66 - bob;
  ctx.fillStyle = '#EFEAE1'; ctx.strokeStyle = '#333B48'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(ax - 10, ay, 20, 20, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(ax, ay - 9, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5D90B5';
  ctx.beginPath(); ctx.roundRect(ax - 7, ay - 14, 14, 9, 4); ctx.fill(); ctx.stroke();
}

function advanceJelajahItem() {
  if (!jelajahCard) return;
  const cur = jelajahCard.items[jelajahItemIdx];
  if (!cur) return;
  cur.done = true;
  sfx.pop();
  jelajahItemIdx += 1;
  const fb = document.getElementById('jelajah-feedback');
  if (jelajahItemIdx >= jelajahCard.items.length) {
    completeJelajahStep();
  } else {
    if (fb) fb.textContent = `Bagus! Lanjut baca: "${jelajahCard.items[jelajahItemIdx].text}"`;
    renderJelajahUI();
  }
}

function completeJelajahStep() {
  stopJelajahMic();
  const pl = PLANETS[jelajahPlanetIdx % PLANETS.length];
  state.exploredSteps = state.exploredSteps || {};
  state.discoveries = state.discoveries || {};
  const prevSteps = Number(state.exploredSteps[pl.id]) || 0;
  const nextSteps = Math.min(JELAJAH_MAX_STEPS, prevSteps + 1);
  state.exploredSteps[pl.id] = nextSteps;

  // Walk animation
  let frames = 0;
  const walkInt = setInterval(() => {
    frames++; jelajahScroll += 10; jelajahWalkAnim += 0.7; drawJelajahCanvas();
    if (frames >= 12) { clearInterval(walkInt); jelajahWalkAnim = 0; drawJelajahCanvas(); }
  }, 40);

  // Check encounter on steps 2,4,5,7,9,10
  const encIdx = JELAJAH_ENCOUNTER_STEPS[nextSteps];
  const list = PLANET_DISCOVERIES[pl.id] || [];
  let newDisc = null;
  if (typeof encIdx === 'number' && list[encIdx]) {
    const disc = list[encIdx];
    const arr = state.discoveries[pl.id] || [];
    if (!arr.includes(disc.id)) {
      arr.push(disc.id);
      state.discoveries[pl.id] = arr;
      newDisc = disc;
    }
  }

  const finishedAll = nextSteps >= JELAJAH_MAX_STEPS && prevSteps < JELAJAH_MAX_STEPS;
  awardMissionReward(`Jelajah ${pl.short}`, finishedAll ? 2 : 1, finishedAll ? 6 : 2, finishedAll);
  sfx.success();

  const fb = document.getElementById('jelajah-feedback');
  if (newDisc) {
    if (fb) fb.textContent = `🎉 Menemukan: ${newDisc.name}!`;
    showJelajahDiscoveryModal(newDisc, pl);
  } else if (finishedAll) {
    if (fb) fb.textContent = `🏁 Jelajah ${pl.short} selesai! +6 Koin & +1 Peti!`;
  } else {
    if (fb) fb.textContent = `👣 Langkah ${nextSteps}/10 berhasil! +2 Koin!`;
  }

  generateJelajahCard();
  renderJelajahUI();
  renderPetaMisi();
}

function showJelajahDiscoveryModal(disc, pl) {
  const modal = document.getElementById('chest-modal');
  if (!modal) return;
  syncOpaqueModalTheme();
  document.getElementById('chest-reward-icon').innerHTML = disc.svg;
  document.getElementById('chest-reward-title').textContent = `Penemuan Baru di ${pl.short}!`;
  document.getElementById('chest-reward-desc').textContent = `${disc.name} berhasil dicatat ke Album Penemuan!`;
  modal.classList.remove('hidden');
}

function matchSpokenToTarget(transcript, target) {
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const said = norm(transcript);
  const want = norm(target);
  if (!said || !want) return false;
  if (said.includes(want)) return true;
  // Soft Indonesian STT endings (e.g., "ma" heard as "mah"/"mak"/"em")
  if (want.length === 2) {
    const alt = want + 'h';
    if (said.includes(alt)) return true;
    const parts = transcript.toLowerCase().trim().split(/\s+/);
    if (parts.some(p => p.startsWith(want))) return true;
  }
  return false;
}

function stopJelajahMic() {
  jelajahListening = false;
  if (jelajahRec) {
    try { jelajahRec.abort(); } catch (_) {}
    jelajahRec = null;
  }
  renderJelajahUI();
}

function startJelajahMic() {
  if (jelajahListening) { stopJelajahMic(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const fb = document.getElementById('jelajah-feedback');
  if (!SR) {
    if (fb) fb.textContent = 'Mikrofon tidak didukung di browser ini — gunakan tombol "✅ Terbaca" ya!';
    sfx.softNo();
    return;
  }
  try {
    jelajahRec = new SR();
    jelajahRec.lang = 'id-ID';
    jelajahRec.interimResults = false;
    jelajahRec.maxAlternatives = 3;
    jelajahListening = true;
    if (fb) fb.textContent = '🎧 Mendengarkan... baca kotak kuning ya!';
    renderJelajahUI();
    jelajahRec.onresult = ev => {
      const target = jelajahCard && jelajahCard.items[jelajahItemIdx];
      if (!target) return;
      const alts = Array.from(ev.results[0]).map(r => r.transcript);
      const matched = alts.some(t => matchSpokenToTarget(t, target.spoken) || matchSpokenToTarget(t, target.text));
      if (matched) {
        advanceJelajahItem();
      } else {
        sfx.softNo();
        if (fb) fb.textContent = `Terdengar "${alts[0]}". Coba baca lagi ya!`;
      }
    };
    jelajahRec.onerror = () => {
      if (fb) fb.textContent = 'Suara kurang jelas / offline — bisa ketuk "✅ Terbaca"!';
      stopJelajahMic();
    };
    jelajahRec.onend = () => {
      jelajahListening = false;
      jelajahRec = null;
      renderJelajahUI();
    };
    jelajahRec.start();
  } catch (_) {
    stopJelajahMic();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('jelajah-back-btn');
  const micBtn = document.getElementById('jelajah-mic-btn');
  const okBtn = document.getElementById('jelajah-manual-ok');
  const retryBtn = document.getElementById('jelajah-new-card');
  const bDasar = document.getElementById('jelajah-lvl-dasar');
  const bLanjut = document.getElementById('jelajah-lvl-lanjut');
  if (backBtn) backBtn.addEventListener('click', () => { stopJelajahMic(); switchTab('peta'); });
  if (micBtn) micBtn.addEventListener('click', startJelajahMic);
  if (okBtn) okBtn.addEventListener('click', advanceJelajahItem);
  if (retryBtn) retryBtn.addEventListener('click', () => { sfx.pop(); generateJelajahCard(); renderJelajahUI(); });
  if (bDasar) bDasar.addEventListener('click', () => { sfx.pop(); jelajahLevel = 'dasar'; generateJelajahCard(); renderJelajahUI(); });
  if (bLanjut) bLanjut.addEventListener('click', () => { sfx.pop(); jelajahLevel = 'lanjut'; generateJelajahCard(); renderJelajahUI(); });
});
