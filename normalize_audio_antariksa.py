#!/usr/bin/env python3
"""
Normalisasi Loudness (EBU R128 / LUFS - Active Speech) untuk Audio Dialog Misi Antariksa.
Menyetarakan persepsi kekerasan suara antara kata pendek (num, word, op) dan kalimat panjang
(fx, planet, story, jelajah) ke standar -16.0 LUFS. Folder sfx sengaja tidak diubah.

Cara pakai di Git Bash (dalam folder game-calistung-antariksa):
  1. Cek dulu hasil ukur LUFS tiap file (tanpa mengubah file):
       python normalize_audio_antariksa.py --dry-run

  2. Terapkan normalisasi loudness ke semua folder dialog (default -16.0 LUFS):
       python normalize_audio_antariksa.py

  3. Opsional: atur target lebih pelan (-18) atau lebih kencang (-14):
       python normalize_audio_antariksa.py --target-lufs -16
"""

import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys

VOICE_FOLDERS = ["fx", "num", "op", "word", "planet", "story", "jelajah"]


def measure_active_lufs(path):
    """
    Ukur Integrated Loudness (LUFS) khusus pada bagian suara aktif (tanpa hening):
    1. Hapus hening awal/akhir di filtergraph (hanya untuk pengukuran, file asli tidak terpotong).
    2. Loop klip pendek beberapa kali agar durasi > 3 detik supaya gating EBU R128 akurat.
    """
    af = (
        "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-42dB,"
        "areverse,"
        "silenceremove=start_periods=1:start_duration=0.01:start_threshold=-42dB,"
        "areverse,"
        "aloop=loop=6:size=2000000,"
        "atrim=0:4.0,"
        "loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json"
    )
    cmd = ["ffmpeg", "-hide_banner", "-i", path, "-af", af, "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    matches = re.findall(r'\{[^{}]*"input_i"[^{}]*\}', res.stderr, re.DOTALL)
    if not matches:
        return None, None
    try:
        data = json.loads(matches[-1])
        lufs = float(data["input_i"])
        tp = float(data["input_tp"])
        if lufs <= -70.0 or lufs > 0.0:
            return None, None
        return lufs, tp
    except Exception:
        return None, None


def apply_lufs_gain(path, delta_db):
    """Terapkan gain linear sesuai selisih LUFS + true-peak limiter halus agar tidak pecah."""
    tmp = path + ".lufs.mp3"
    af = f"volume={delta_db:+.2f}dB,alimiter=limit=0.89:attack=3:release=40"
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
    parser = argparse.ArgumentParser(description="Normalisasi Loudness (EBU R128 LUFS Active-Speech) untuk Misi Antariksa")
    parser.add_argument("--target-lufs", type=float, default=-16.0, help="Target loudness dalam LUFS (default: -16.0)")
    parser.add_argument("--tolerance", type=float, default=0.8, help="Abaikan jika selisih <= dB ini (default: 0.8 LU)")
    parser.add_argument("--folders", nargs="+", default=None, help="Filter subfolder tertentu saja, misal: --folders fx num op")
    parser.add_argument("--dry-run", action="store_true", help="Hanya cek LUFS tanpa mengubah file")
    args = parser.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ERROR: ffmpeg tidak ditemukan di PATH. Install: winget install Gyan.FFmpeg")

    folders = args.folders if args.folders else VOICE_FOLDERS
    print(f"Target Loudness: {args.target_lufs:.1f} LUFS (Active-Speech EBU R128)\n")

    changed = 0
    skipped = 0
    for folder in folders:
        files = sorted(glob.glob(os.path.join("audio", folder, "*.mp3")))
        if not files:
            continue
        print(f"--- Folder audio/{folder} ({len(files)} file) ---")
        for p in files:
            cur_lufs, cur_tp = measure_active_lufs(p)
            if cur_lufs is None:
                print(f"  [SKIP] Gagal ukur LUFS: {p}")
                continue
            delta = args.target_lufs - cur_lufs
            if abs(delta) <= args.tolerance:
                skipped += 1
                continue
            delta = max(-16.0, min(16.0, delta))
            if args.dry_run:
                print(f"  [CEK] {p}: {cur_lufs:.1f} LUFS (TP {cur_tp:.1f} dB) -> perlu {delta:+.1f} dB")
            else:
                apply_lufs_gain(p, delta)
                print(f"  [OK]  {p}: {cur_lufs:.1f} LUFS -> {delta:+.1f} dB")
                changed += 1

    if args.dry_run:
        print("\nMode --dry-run selesai. Jalankan tanpa --dry-run untuk menerapkan.")
    else:
        print(f"\nSelesai! {changed} file disetarakan ke {args.target_lufs:.1f} LUFS ({skipped} file sudah pas).")


if __name__ == "__main__":
    main()
