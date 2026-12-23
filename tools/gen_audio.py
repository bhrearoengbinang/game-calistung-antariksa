#!/usr/bin/env python3
"""Regenerate offline voice clips. Build-time only (the app never calls the network).
Needs: pip install edge-tts numpy ffmpeg.
Usage: python3 tools/gen_audio.py [syl|num] [voice]

Why carrier words for syllables?
Cloud TTS engines treat bare 2-letter strings like "ka", "pu", "ri", "wi", "co" as
acronyms ("K.A." -> "ka a", "P.U." -> "pe u") or English words ("wi" -> "wai").
Synthesizing a 4-letter CV + voiceless-stop carrier (e.g. "kata", "puka", "wita",
"rita") forces pure Indonesian phonetics and creates a clean silence gap right
before the second consonant (t/k). We back off 10 ms before the closure drop and
apply a 55 ms fade-out so there is no phantom -t/-k ending.
"""
import asyncio, os, subprocess, sys, tempfile, wave
import numpy as np
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONS = 'b c d g h j k l m n p r s t w y'.split()
SYLS = [c + v for c in CONS for v in 'aiuo'] + ['a', 'be', 'te']
NUMS = ['satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh']
SR = 24000

def carrier_for(syl):
    # Avoid awkward strings (e.g. "puta" -> "puka").
    return syl + ('ka' if syl in ('pu', 'tu', 'pa', 'cu', 'bu', 'ju', 'ku', 'su') else 'ta')

def load_pcm(path):
    b = subprocess.run(
        ['ffmpeg', '-v', 'quiet', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
        capture_output=True, check=True
    ).stdout
    return np.frombuffer(b, np.int16).astype(np.float32) / 32768.0

def save_wav(path, x):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1.0, 1.0) * 32767.0).astype(np.int16).tobytes())

def slice_first_cv(x):
    win = int(0.01 * SR)
    env = np.convolve(np.abs(x), np.ones(win) / win, mode='same')
    mx = float(env.max())
    idx = np.where(env > mx * 0.06)[0]
    if not len(idx):
        return x
    s0, s1 = int(idx[0]), int(idx[-1])
    lo = s0 + int(0.24 * (s1 - s0))
    hi = s0 + int(0.68 * (s1 - s0))
    valley = lo + int(np.argmin(env[lo:hi]))
    pk = float(env[s0:valley].max()) if valley > s0 else mx
    cut = valley
    # Walk back out of the stop-closure transition so the vowel stays open.
    while cut > s0 + int(0.14 * SR) and env[cut] < pk * 0.18:
        cut -= 1
    cut = max(s0 + int(0.16 * SR), cut - int(0.010 * SR))
    pad_s = max(0, s0 - int(0.030 * SR))
    clip = x[pad_s:cut].copy()
    fi = min(len(clip), int(0.010 * SR))
    fo = min(len(clip), int(0.055 * SR))
    clip[:fi] *= np.linspace(0.0, 1.0, fi)
    clip[-fo:] *= np.linspace(1.0, 0.0, fo) ** 1.3
    peak = float(np.max(np.abs(clip)))
    if peak > 1e-4:
        clip = clip / peak * 0.88
    return clip

def encode_mp3(src, dst, lead_ms, tail_s, trim_silence=False):
    parts = []
    if trim_silence:
        parts.append('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,'
                     'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse')
    parts.append('afade=t=in:d=0.012,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7,'
                 f'adelay={lead_ms}:all=1,apad=pad_dur={tail_s}')
    subprocess.run(
        ['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-af', ','.join(parts),
         '-ar', str(SR), '-ac', '1', '-b:a', '64k', dst],
        check=True
    )

async def tts(text, voice, rate, out):
    await edge_tts.Communicate(text, voice, rate=rate).save(out)

async def main(kind, voice):
    os.makedirs(f'{ROOT}/audio/{kind}', exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        if kind == 'syl':
            for s in SYLS:
                raw = f'{tmp}/{s}_raw.mp3'
                dst = f'{ROOT}/audio/syl/{s}.mp3'
                if s == 'a':
                    await tts('a', voice, '-20%', raw)
                    encode_mp3(raw, dst, lead_ms=180, tail_s=0.22, trim_silence=True)
                else:
                    word = carrier_for(s)
                    await tts(word, voice, '-22%', raw)
                    clip = slice_first_cv(load_pcm(raw))
                    wav_p = f'{tmp}/{s}.wav'
                    save_wav(wav_p, clip)
                    encode_mp3(wav_p, dst, lead_ms=180, tail_s=0.22, trim_silence=False)
                print('syl', s, flush=True)
        else:
            for i, n in enumerate(NUMS):
                raw = f'{tmp}/{i+1}.mp3'
                await tts(n, voice, '-5%', raw)
                encode_mp3(raw, f'{ROOT}/audio/num/{i+1}.mp3', lead_ms=60, tail_s=0.10, trim_silence=True)
                print('num', i + 1, flush=True)

if __name__ == '__main__':
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'syl', sys.argv[2] if len(sys.argv) > 2 else 'id-ID-GadisNeural'))
