#!/usr/bin/env python3
"""
Generator Audio ElevenLabs untuk Misi Antariksa (Voice + SFX)
Tanpa perlu install library tambahan (cukup Python 3 bawaan).

Cara pakai di PowerShell / Git Bash:
  1. Set API Key (sekali per sesi terminal):
       export ELEVENLABS_API_KEY="sk_xxxxxxxxxxxxxxxx"
       export ELEVENLABS_VOICE_ID="masukkan_voice_id_pilihanmu"
     (Di PowerShell Windows:
       $env:ELEVENLABS_API_KEY="sk_xxxxxxxxxxxxxxxx"
       $env:ELEVENLABS_VOICE_ID="masukkan_voice_id_pilihanmu")

  2. Cek estimasi karakter dulu (tanpa mengurangi kredit):
       python generate_elevenlabs_antariksa.py --dry-run

  3. Generate semua Voice + SFX (timpa file gTTS lama dengan --force):
       python generate_elevenlabs_antariksa.py --force

  4. Opsional: generate sebagian saja atau pakai model Flash (lebih hemat kredit):
       python generate_elevenlabs_antariksa.py --only voice --model eleven_flash_v2_5 --force
       python generate_elevenlabs_antariksa.py --only sfx --force
"""

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request

API_BASE = "https://api.elevenlabs.io/v1"

# =========================================================================
# 1. DAFTAR 98 VOICE CLIPS (PATH SAMA PERSIS DENGAN GAME)
# =========================================================================
VOICE_CLIPS = {}

# Angka 0 - 12 (dieja dalam Bahasa Indonesia agar tidak terbaca aksen Inggris)
NUM_WORDS_ID = {
    0: "nol",
    1: "satu",
    2: "dua",
    3: "tiga",
    4: "empat",
    5: "lima",
    6: "enam",
    7: "tujuh",
    8: "delapan",
    9: "sembilan",
    10: "sepuluh",
    11: "sebelas",
    12: "dua belas",
}
for n, text in NUM_WORDS_ID.items():
    VOICE_CLIPS[f"audio/num/{n}.mp3"] = text

# Operator & frasa hitungan
for name, text in {
    "tambah": "ditambah",
    "kurang": "dikurang",
    "samadengan": "sama dengan",
    "kode": "Berapa kode peluncuran",
    "ayo_tulis": "Ayo tulis kata",
}.items():
    VOICE_CLIPS[f"audio/op/{name}.mp3"] = text

# Feedback & instruksi umum
for name, text in {
    "hebat": "Hebat!",
    "benar": "Wah, benar sekali!",
    "keren_puzzle": "Keren sekali, semua bentuk terpasang!",
    "kurang_tepat": "Kurang tepat.",
    "salah_hitung": "Ups, kurang tepat... yuk, coba dihitung ulang ya!",
    "salah_pola": "Coba lihat lagi polanya.",
    "salah_timbang": "Kurang tepat, coba bandingkan lagi.",
    "salah_puzzle": "Ups, kurang tepat... coba pakai bentuk yang lain ya!",
    "tank_habis": "Tangki cat sudah habis. Ayo belajar menulis dulu untuk mengisi ulang.",
    "mulai_meteor": "Tekan tombol mulai, untuk menangkis meteor!",
    "suara_aktif": "Suara aktif! Ayo bermain!",
    "tanya_banyak": "Mana yang lebih banyak?",
    "tanya_sedikit": "Mana yang lebih sedikit?",
    "tanya_besar": "Mana yang lebih besar?",
    "tanya_kecil": "Mana yang lebih kecil?",
    "kertas_rahasia": "Hore! Empat gambar mewarnai rahasia sekarang sudah terbuka!",
    "gambar_selesai": "Keren sekali! Gambar mewarnaimu sudah selesai!",
    "waktu_habis": "Waktu habis, istirahat dulu ya!",
    "jelajah_temu": "Selamat! Kamu menemukan...",
    "jelajah_rahasia": "Selamat! Kamu mendapatkan stiker rahasia!",
}.items():
    VOICE_CLIPS[f"audio/fx/{name}.mp3"] = text

# 36 Kata WRITE_WORDS
for w in [
    "kuda", "bola", "buku", "baju", "topi", "pita", "dadu", "batu", "bumi",
    "api", "sapi", "roda", "biru", "mata", "gigi", "kaki", "jari", "tali",
    "kaca", "meja", "roti", "susu", "kopi", "gula", "labu", "sate", "cabe",
    "rusa", "lele", "naga", "palu", "paku", "sapu", "kayu", "dasi", "tisu",
]:
    VOICE_CLIPS[f"audio/word/{w}.mp3"] = w

# 8 Planet
for pid, text in {
    "jungle": "Selamat, kamu berhasil mendarat di Planet Hutan Belantara!",
    "ocean": "Selamat, kamu berhasil mendarat di Planet Danau Monster Laut!",
    "mars": "Selamat, kamu berhasil mendarat di Planet Mars!",
    "war": "Selamat, kamu berhasil mendarat di Planet Perang Antar Galaksi!",
    "crystal": "Selamat, kamu berhasil mendarat di Planet Kristal Aurora!",
    "candy": "Selamat, kamu berhasil mendarat di Planet Pulau Awan Permen!",
    "ice": "Selamat, kamu berhasil mendarat di Planet Kutub Es Bintang!",
    "rainbow": "Selamat, kamu berhasil mendarat di Planet Istana Awan Pelangi!",
}.items():
    VOICE_CLIPS[f"audio/planet/{pid}.mp3"] = text

# 19 Klip Cerita Galaksi
for sid, text in {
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
}.items():
    VOICE_CLIPS[f"audio/story/{sid}.mp3"] = text

# 40 Objek & Stiker Rahasia Jelajah Planet
for jid, text in {
    "j_tiger": "Harimau Angkasa",
    "j_plant": "Tanaman Karnivora",
    "j_mush": "Jamur Bercahaya",
    "j_firefly": "Kunang Bintang",
    "secret_jungle": "Kompas Hutan Emas",
    "o_monster": "Monster Laut Ramah",
    "o_octo": "Gurita Pelangi",
    "o_jelly": "Ubur-Ubur Lampu",
    "o_sub": "Kapal Selam Mini",
    "secret_ocean": "Kerang Mutiara Laut",
    "m_rover": "Rover Mars",
    "m_flag": "Bendera Bulan",
    "m_meteor": "Batu Meteor Merah",
    "m_planet": "Pecahan Planet Mars",
    "secret_mars": "Kunci Kristal Mars",
    "w_robot": "Robot Penjaga",
    "w_jet": "Pesawat Laser",
    "w_sat": "Satelit Orbit",
    "w_station": "Stasiun Angkasa",
    "secret_war": "Perisai Pelangi",
    "c_crystal": "Kristal Bintang",
    "c_aurora": "Cahaya Aurora",
    "c_nebula": "Kabut Nebula",
    "c_comet": "Komet Kristal",
    "secret_crystal": "Lentera Aurora",
    "k_planet": "Bola Permen",
    "k_heart": "Hati Gula",
    "k_star": "Bintang Manis",
    "k_cloud": "Pulau Awan",
    "secret_candy": "Mahkota Permen Emas",
    "i_peng": "Penguin Astronot",
    "i_flake": "Salju Raksasa",
    "i_planet": "Planet Es",
    "i_scope": "Teleskop Kutub",
    "secret_ice": "Tongkat Salju Bintang",
    "r_pega": "Kuda Terbang",
    "r_dragon": "Naga Pelangi",
    "r_bridge": "Pelangi Langit",
    "r_gold": "Planet Emas",
    "secret_rainbow": "Emblem Istana Pelangi",
}.items():
    VOICE_CLIPS[f"audio/jelajah/{jid}.mp3"] = text

# =========================================================================
# 2. DAFTAR 9 SOUND EFFECTS (SFX) PENGGANTI TONE SYNTH
# =========================================================================
SFX_CLIPS = {
    "audio/sfx/pop.mp3": ("Cute soft wooden bubble pop UI button click for a kids game, clean and gentle", 0.5),
    "audio/sfx/paint.mp3": ("Gentle playful wet paintbrush splash dab sound for a children coloring game", 0.6),
    "audio/sfx/strokeDone.mp3": ("Bright cheerful two-note xylophone chime ding, kid-friendly positive feedback", 0.7),
    "audio/sfx/softNo.mp3": ("Gentle soft comical low wooden boing, friendly wrong answer sound for kids, not harsh", 0.7),
    "audio/sfx/laser.mp3": ("Cute cartoon retro space laser pew sound effect, playful and kid-friendly", 0.6),
    "audio/sfx/chest.mp3": ("Magical sparkling treasure chest opening fanfare with chimes, cheerful kids game reward", 1.8),
    "audio/sfx/launch.mp3": ("Playful cartoon space rocket ignition whoosh lifting off with cheerful sparkle", 2.0),
    "audio/sfx/success.mp3": ("Happy short celebratory marimba and chime victory jingle for a children educational game", 1.4),
    "audio/sfx/sparkle.mp3": ("Tiny magical twinkling fairy star chime sparkle sound effect", 0.5),
}


def post_json(url, api_key, payload):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def generate_voice(api_key, voice_id, model_id, out_path, text, language_code=None):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    url = f"{API_BASE}/text-to-speech/{voice_id}?output_format=mp3_44100_64"
    payload = {
        "text": text,
        "model_id": model_id,
        "voice_settings": {
            "stability": 0.50,
            "similarity_boost": 0.78,
            "style": 0.25,
            "use_speaker_boost": True,
        },
    }
    # language_code didukung oleh eleven_flash_v2_5 dan eleven_turbo_v2_5
    if language_code and ("flash" in model_id or "turbo" in model_id):
        payload["language_code"] = language_code
    audio_bytes = post_json(url, api_key, payload)
    with open(out_path, "wb") as f:
        f.write(audio_bytes)


def generate_sfx(api_key, out_path, prompt, duration_sec):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    url = f"{API_BASE}/sound-generation?output_format=mp3_44100_64"
    payload = {
        "text": prompt,
        "duration_seconds": duration_sec,
        "prompt_influence": 0.45,
    }
    audio_bytes = post_json(url, api_key, payload)
    with open(out_path, "wb") as f:
        f.write(audio_bytes)


def main():
    parser = argparse.ArgumentParser(description="Generate Voice & SFX ElevenLabs untuk Misi Antariksa")
    parser.add_argument("--only", choices=["all", "voice", "sfx"], default="all")
    parser.add_argument("--model", default="eleven_flash_v2_5", help="Default: eleven_flash_v2_5 (mendukung kunci bahasa --lang id & lebih hemat)")
    parser.add_argument("--lang", default="id", help="Kunci bahasa ISO-639-1 (default: id, aktif di model flash/turbo)")
    parser.add_argument("--folders", nargs="+", default=None, help="Filter subfolder audio tertentu, misal: --folders num word")
    parser.add_argument("--force", action="store_true", help="Timpa file MP3 yang sudah ada")
    parser.add_argument("--dry-run", action="store_true", help="Cek jumlah file & karakter tanpa memanggil API")
    parser.add_argument("--files", nargs="+", default=None, help="Filter nama file tertentu saja, misal: --files benar mulai_meteor salah_hitung salah_puzzle")
    args = parser.parse_args()

    def _match(path):
        if args.folders:
            parts = path.replace("\\", "/").split("/")
            sub = parts[1] if len(parts) > 2 else ""
            if sub not in set(args.folders):
                return False
        if args.files:
            wanted = set(args.files)
            if os.path.splitext(os.path.basename(path))[0] not in wanted and path not in wanted:
                return False
        return True

    voice_items = {p: t for p, t in VOICE_CLIPS.items() if _match(p)} if args.only in ("all", "voice") else {}
    sfx_items = {p: v for p, v in SFX_CLIPS.items() if _match(p)} if args.only in ("all", "sfx") else {}
    total_chars = sum(len(t) for t in voice_items.values())
    print(f"Ringkasan: {len(voice_items)} file Voice ({total_chars} karakter) + {len(sfx_items)} file SFX | model={args.model}, lang={args.lang}")

    if args.dry_run:
        print("Mode --dry-run aktif. Tidak ada kredit yang terpakai.")
        return

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "").strip()
    if not api_key:
        sys.exit("ERROR: ELEVENLABS_API_KEY belum diset di environment variable.")
    if args.only in ("all", "voice") and not voice_id:
        sys.exit("ERROR: ELEVENLABS_VOICE_ID belum diset di environment variable.")

    if args.only in ("all", "voice"):
        print(f"\n--- Generating Voice ({args.model}) ---")
        for i, (path, text) in enumerate(voice_items.items(), 1):
            if os.path.exists(path) and not args.force:
                print(f"[{i}/{len(voice_items)}] SKIP (ada): {path}")
                continue
            print(f"[{i}/{len(voice_items)}] Voice -> {path} ({text})")
            try:
                generate_voice(api_key, voice_id, args.model, path, text, language_code=args.lang)
                time.sleep(0.25)
            except urllib.error.HTTPError as e:
                print(f"  GAGAL {path}: HTTP {e.code} - {e.read().decode('utf-8', errors='ignore')[:200]}")

    if args.only in ("all", "sfx"):
        print("\n--- Generating SFX ---")
        for i, (path, (prompt, dur)) in enumerate(sfx_items.items(), 1):
            if os.path.exists(path) and not args.force:
                print(f"[{i}/{len(sfx_items)}] SKIP (ada): {path}")
                continue
            print(f"[{i}/{len(sfx_items)}] SFX -> {path} ({dur}s)")
            try:
                generate_sfx(api_key, path, prompt, dur)
                time.sleep(0.35)
            except urllib.error.HTTPError as e:
                print(f"  GAGAL {path}: HTTP {e.code} - {e.read().decode('utf-8', errors='ignore')[:200]}")

    print("\nSelesai! Semua audio ElevenLabs siap dipakai.")


if __name__ == "__main__":
    main()
