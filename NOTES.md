# Catatan Proyek — Misi Antariksa (Calistung anak 5–6 th)

Live: https://bhrearoengbinang.github.io/game-calistung-antariksa/ (GitHub Pages, branch `main`, root)

## Struktur
- `index.html` — markup semua tab + modal (tanpa JS)
- `js/` — script klasik, dimuat berurutan, berbagi scope global:
  - `core.js` helper tanggal/canvas, katalog (palet, garasi, badge, stiker, PLANETS), `state` + save, audio (`speak`, `playSyllable`, `sfx`), reward (+1/+2 popup, peti), navigasi tab
  - `peta.js` tab Peta + gambar roket bersama · `tulis.js` tracer & validasi huruf
  - `warnai.js` Baca & Warnai (8 kertas, kuas, tulis suku kata) · `meteor.js` Tangkis Meteor
  - `hitung.js` Hitung Roket + loop animasi · `galaksi.js` · `garasi.js` · `init.js` Pojok Orangtua, PWA, init
- `styles.css` (sudah dikompilasi), `fonts/fredoka-latin.woff2`
- `sw.js` — cache offline. **Setiap rilis: naikkan `CACHE_NAME` (sekarang v19) & tambah file baru ke `ASSETS`.**

## Aturan (dari user, wajib)
- 100% offline, tanpa CDN/request eksternal. Tanggal dd/mm/yyyy. Palet pastel krem, font Fredoka.
- Tampilan visual/animasi, sedikit tulisan (anak belum lancar baca).
- Suara: **semua** (kalimat, suku kata, hitung) pakai Web Speech API bawaan browser (`speak` / `playSyllable` / `playCount`), **tanpa file `.mp3`**, supaya seragam dengan suara perangkat (mis. suara natural di HP Samsung). Jangan ElevenLabs. Jangan sebut nama anak. Jangan pakai trik ejaan teks (`tah/bih`, `taa`). "cat" diucap "cet".
- Salah jawab: jangan beri tahu jawabannya. Hitung salah → "Kurang tepat, coba dihitung ulang".
- Hitung Roket: benar → "Benar sekali!" saja (tanpa poin/koin); jawaban ke-5 → tanpa suara, langsung luncur + dapat bintang & koin, lalu "Selamat, kamu berhasil mendarat di Planet …!". Planet tidak bisa dipilih manual.
- Tangkis Meteor: 3 nyawa, harus tekan MULAI, prompt super pendek, benar/salah tanpa suara (SFX saja). Mode suku kata sebut 1 kata utuh dari WRITE_WORDS (2 meteor per kata, berurutan, tanpa suara saat ditembak, kecepatan lebih pelan). Salah tembak → semua meteor meledak, pesawat terluka (nyawa −1), soal baru.
- Mewarnai: outline tidak boleh terhapus/tertimpa (multiply + oklusi putih), slider ukuran kuas, 4 kertas Bab 2 terbuka setelah 4 pertama selesai.

## Tes cepat
`python3 -m http.server 8765` lalu buka `localhost:8765`; cek console bersih & tidak ada request eksternal.
