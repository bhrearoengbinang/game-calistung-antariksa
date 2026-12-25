import os
from gtts import gTTS

os.makedirs("audio/num", exist_ok=True)
os.makedirs("audio/op", exist_ok=True)
os.makedirs("audio/fx", exist_ok=True)
os.makedirs("audio/word", exist_ok=True)
os.makedirs("audio/planet", exist_ok=True)
os.makedirs("audio/story", exist_ok=True)

def make_mp3(path, text):
    if os.path.exists(path):
        return
    print(f"Generating {path} -> '{text}'")
    tts = gTTS(text=text, lang="id", slow=False)
    tts.save(path)

# 1. Angka 0 - 12 (untuk Hitung Roket & Tangkis Meteor mode matematika)
for n in range(0, 13):
    make_mp3(f"audio/num/{n}.mp3", str(n))

# 2. Operator & frasa hitungan
ops = {
    "tambah": "ditambah",
    "kurang": "dikurang",
    "samadengan": "sama dengan",
    "kode": "Berapa kode peluncuran",
    "ayo_tulis": "Ayo tulis kata",
}
for name, text in ops.items():
    make_mp3(f"audio/op/{name}.mp3", text)

# 3. Feedback & instruksi umum
fx = {
    "hebat": "Hebat!",
    "benar": "Benar sekali!",
    "keren_puzzle": "Keren sekali, semua bentuk terpasang!",
    "kurang_tepat": "Kurang tepat.",
    "salah_hitung": "Kurang tepat, coba dihitung ulang.",
    "salah_pola": "Coba lihat lagi polanya.",
    "salah_timbang": "Kurang tepat, coba bandingkan lagi.",
    "salah_puzzle": "Kurang tepat, coba bentuk yang lain.",
    "tank_habis": "Tangki cet sudah habis. Ayo belajar menulis dulu untuk mengisi ulang.",
    "mulai_meteor": "Tekan tombol mulai untuk menangkis meteor!",
    "suara_aktif": "Suara aktif! Ayo bermain!",
    "tanya_banyak": "Mana yang lebih banyak?",
    "tanya_sedikit": "Mana yang lebih sedikit?",
    "tanya_besar": "Mana yang lebih besar?",
    "tanya_kecil": "Mana yang lebih kecil?",
    "kertas_rahasia": "Hore! Empat gambar mewarnai rahasia sekarang sudah terbuka!",
    "gambar_selesai": "Keren sekali! Gambar mewarnaimu sudah selesai!",
}
for name, text in fx.items():
    make_mp3(f"audio/fx/{name}.mp3", text)

# 4. Semua 36 kata dari WRITE_WORDS (dipakai di Belajar Nulis & Tangkis Meteor)
words = [
    "kuda", "bola", "buku", "baju", "topi", "pita", "dadu", "batu", "bumi",
    "api", "sapi", "roda", "biru", "mata", "gigi", "kaki", "jari", "tali",
    "kaca", "meja", "roti", "susu", "kopi", "gula", "labu", "sate", "cabe",
    "rusa", "lele", "naga", "palu", "paku", "sapu", "kayu", "dasi", "tisu",
]
for w in words:
    make_mp3(f"audio/word/{w}.mp3", w)

# 5. Ucapan mendarat di 8 Planet
planets = {
    "jungle": "Selamat, kamu berhasil mendarat di Planet Hutan Belantara!",
    "ocean": "Selamat, kamu berhasil mendarat di Planet Danau Monster Laut!",
    "mars": "Selamat, kamu berhasil mendarat di Planet Mars!",
    "war": "Selamat, kamu berhasil mendarat di Planet Perang Antar Galaksi!",
    "crystal": "Selamat, kamu berhasil mendarat di Planet Kristal Aurora!",
    "candy": "Selamat, kamu berhasil mendarat di Planet Pulau Awan Permen!",
    "ice": "Selamat, kamu berhasil mendarat di Planet Kutub Es Bintang!",
    "rainbow": "Selamat, kamu berhasil mendarat di Planet Istana Awan Pelangi!",
}
for pid, text in planets.items():
    make_mp3(f"audio/planet/{pid}.mp3", text)

# 6. Klip Cerita Galaksi (19 klip modular dirangkai dengan playMp3Sequence)
story = {
    "who_astronot": "Astronot",
    "who_kucing": "Kucing Astronot",
    "who_robot": "Robot Mini",
    "who_alien": "Alien Ramah",
    "who_naga": "Naga Angkasa",
    "pergi_ke": "pergi ke",
    "where_hutan": "Planet Hutan Belantara",
    "where_danau": "Danau Monster Laut",
    "where_mars": "Planet Mars",
    "where_cincin": "Planet Cincin",
    "where_kristal": "Planet Kristal",
    "where_permen": "Pulau Awan Permen",
    "where_es": "Kutub Es Bintang",
    "where_pelangi": "Istana Awan Pelangi",
    "untuk": "untuk",
    "do_komet": "mengejar komet",
    "do_bintang": "mewarnai bintang",
    "do_laser": "kabur dari sinar laser",
    "do_gurita": "berteman dengan gurita planet",
}
for sid, text in story.items():
    make_mp3(f"audio/story/{sid}.mp3", text)

print("\nSelesai! Semua MP3 lengkap sudah siap di folder audio/.")
