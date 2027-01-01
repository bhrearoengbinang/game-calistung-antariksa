#!/usr/bin/env python3
"""
Normalisasi Volume Audio Dialog Misi Antariksa (Menyamakan dengan rata-rata folder audio/fx).
Menggunakan ffmpeg bawaan sistem (pastikan ffmpeg sudah terpasang di PATH).

Cara pakai di Git Bash (dalam folder game-calistung-antariksa):
  1. Cek dulu volume tiap folder (tanpa mengubah file):
       python normalize_audio_antariksa.py --dry-run

  2. Jalankan normalisasi ke semua folder dialog (num, op, word, planet, story, jelajah, fx):
       python normalize_audio_antariksa.py
"""

import argparse
import glob
import os
import re
import shutil
import statistics
import subprocess
import sys

VOICE_FOLDERS = ["fx", "num", "op", "word", "planet", "story", "jelajah"]


def measure_mean_db(path):
    cmd = ["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    m = re.search(r"mean_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB", res.stderr)
    return float(m.group(1)) if m else None


def adjust_volume_db(path, delta_db):
    tmp = path + ".norm.mp3"
    # Gunakan volume filter + alimiter ringan agar tidak pernah clipping/pecah
    af = f"volume={delta_db:+.2f}dB,alimiter=limit=0.95"
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", path, "-af", af, "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100",
        tmp
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        if os.path.exists(tmp):
            os.remove(tmp)
        raise RuntimeError(res.stderr.strip())
    os.replace(tmp, path)


def main():
    parser = argparse.ArgumentParser(description="Normalisasi volume MP3 dialog agar setara dengan folder audio/fx")
    parser.add_argument("--dry-run", action="store_true", help="Hanya cek dB tanpa mengubah file")
    parser.add_argument("--tolerance", type=float, default=1.2, help="Abaikan jika selisih <= dB ini (default: 1.2 dB)")
    args = parser.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit(
            "ERROR: ffmpeg tidak ditemukan di PATH.\n"
            "Install cepat di Windows: winget install Gyan.FFmpeg  (lalu buka ulang Git Bash)."
        )

    fx_files = sorted(glob.glob(os.path.join("audio", "fx", "*.mp3")))
    if not fx_files:
        sys.exit("ERROR: Folder audio/fx tidak ditemukan atau kosong. Jalankan dari root repo game-calistung-antariksa.")

    fx_dbs = [d for d in (measure_mean_db(p) for p in fx_files) if d is not None]
    target_db = statistics.median(fx_dbs)
    print(f"Target referensi (median audio/fx, {len(fx_dbs)} file): {target_db:.2f} dB\n")

    changed = 0
    skipped = 0
    for folder in VOICE_FOLDERS:
        files = sorted(glob.glob(os.path.join("audio", folder, "*.mp3")))
        if not files:
            continue
        print(f"--- Folder audio/{folder} ({len(files)} file) ---")
        for p in files:
            cur_db = measure_mean_db(p)
            if cur_db is None:
                print(f"  [SKIP] Gagal baca: {p}")
                continue
            delta = target_db - cur_db
            if abs(delta) <= args.tolerance:
                skipped += 1
                continue
            # Batasi penyesuaian maksimal +/- 14 dB agar noise tidak ikut terangkat berlebihan
            delta = max(-14.0, min(14.0, delta))
            if args.dry_run:
                print(f"  [CEK] {p}: {cur_db:.1f} dB -> perlu {delta:+.1f} dB")
            else:
                adjust_volume_db(p, delta)
                print(f"  [OK]  {p}: {cur_db:.1f} dB -> {delta:+.1f} dB")
                changed += 1

    if args.dry_run:
        print("\nMode --dry-run selesai. Jalankan tanpa --dry-run untuk menerapkan normalisasi.")
    else:
        print(f"\nSelesai! {changed} file dinormalisasi ke ~{target_db:.1f} dB ({skipped} file sudah pas).")


if __name__ == "__main__":
    main()
