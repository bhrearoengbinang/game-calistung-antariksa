#!/usr/bin/env python3
"""Regenerate offline voice clips. Build-time only (the app never calls the network).
Needs: pip install edge-tts, ffmpeg.   Usage: python3 tools/gen_audio.py [syl|num] [voice]
"""
import asyncio, os, subprocess, sys, tempfile
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONS = 'b c d g h j k l m n p r s t w y'.split()
SYLS = [c + v for c in CONS for v in 'aiuo'] + ['a', 'be', 'te']
NUMS = ['satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh']

# lead-in silence: syllables get 220 ms so the first consonant is never clipped by the device;
# numbers get a short 60 ms + fade so tap->voice feels immediate but not abrupt.
def post(src, dst, lead_ms, tail_s):
    af = ("silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,"
          "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse,"
          "afade=t=in:d=0.015,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=7,"
          f"adelay={lead_ms}:all=1,apad=pad_dur={tail_s}")
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', src, '-af', af, '-ar', '24000', '-ac', '1', '-b:a', '64k', dst], check=True)

async def tts(text, voice, rate, out):
    await edge_tts.Communicate(text, voice, rate=rate).save(out)

async def main(kind, voice):
    items = {'syl': [(s, s, '-25%') for s in SYLS], 'num': [(str(i + 1), n, '-5%') for i, n in enumerate(NUMS)]}[kind]
    os.makedirs(f'{ROOT}/audio/{kind}', exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, text, rate in items:
            raw = f'{tmp}/{name}.mp3'
            await tts(text, voice, rate, raw)
            post(raw, f'{ROOT}/audio/{kind}/{name}.mp3', 220 if kind == 'syl' else 60, 0.25 if kind == 'syl' else 0.1)
            print(kind, name)

if __name__ == '__main__':
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'syl', sys.argv[2] if len(sys.argv) > 2 else 'id-ID-GadisNeural'))
