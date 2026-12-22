# Catatan Proyek — Misi Antariksa (Calistung anak 5–6 th)

Live: https://bhrearoengbinang.github.io/game-calistung-antariksa/ (GitHub Pages, branch `main`, root)

## Struktur
- `index.html` — markup semua tab + modal (tanpa JS)
- `js/` — script klasik, dimuat berurutan, berbagi scope global:
  - `core.js` helper tanggal/canvas, katalog (palet, garasi, badge, stiker, PLANETS), `state` + save, audio (`speak`, `playSyllable`, `sfx`), reward (+1/+2 popup, peti), navigasi tab
  - `peta.js` tab Peta + gambar roket bersama · `tulis.js` tracer & validasi huruf
  - `warnai.js` Baca & Warnai (8 kertas, kuas, tulis suku kata) · `meteor.js` Tangkis Meteor
  - `hitung.js` Hitung Roket + loop animasi · `galaksi.js` · `garasi.js` · `init.js` Pojok Orangtua, PWA, init
- `styles.css` (sudah dikompilasi), `fonts/fredoka-latin.woff2`, `audio/syl/*.mp3` (33 suku kata)
  - Suku kata dibuat sekali (bukan saat runtime) dari TTS Google suara `id` (ri, ba, da: suara `ms` — konsonan lebih jelas), mode lambat, lalu ffmpeg: potong hening, `atempo≈0.82`, boost 3 kHz, loudnorm −16 LUFS, **jeda 220 ms di depan** (agar huruf depan tidak terpotong) + 250 ms di belakang, mono 64 kbps. Jangan dipotong rapat lagi.
- `sw.js` — cache offline. **Setiap rilis: naikkan `CACHE_NAME` (sekarang v14) & tambah file baru ke `ASSETS`.**

## Aturan (dari user, wajib)
- 100% offline, tanpa CDN/request eksternal. Tanggal dd/mm/yyyy. Palet pastel krem, font Fredoka.
- Tampilan visual/animasi, sedikit tulisan (anak belum lancar baca).
- Suara: kalimat pakai Web Speech API browser (`speak`). Suku kata tunggal WAJIB `playSyllable()` (mp3), jangan pernah trik teks (`tah/bih`, `taa`). Jangan ElevenLabs. Jangan sebut nama anak. "cat" diucap "cet".
- Salah jawab: jangan beri tahu jawabannya. Hitung salah → "Kurang tepat, coba dihitung ulang".
- Hitung Roket: benar → "Benar sekali!" saja; jawaban ke-5 → tanpa suara, langsung luncur, lalu "Selamat, kamu berhasil mendarat di Planet …!". Planet tidak bisa dipilih manual.
- Tangkis Meteor: 3 nyawa, harus tekan MULAI, prompt super pendek, benar/salah tanpa suara (SFX saja). Salah tembak → semua meteor meledak, pesawat terluka (nyawa −1), soal baru.
- Mewarnai: outline tidak boleh terhapus/tertimpa (multiply + oklusi putih), slider ukuran kuas, 4 kertas Bab 2 terbuka setelah 4 pertama selesai.

## Tes cepat
`python3 -m http.server 8765` lalu buka `localhost:8765`; cek console bersih & tidak ada request eksternal.
