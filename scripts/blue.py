"""Clips with BlueTTS. Called by gen_audio.py inside the BlueTTS environment:
    uv run --project <BlueTTS folder> python scripts/blue.py <bundle dir> <jobs.json>
jobs.json is a list of [text, output path, voice, lang, speed], e.g. ["Hello", ".../hello.mp3", "noa", "en", 0.9].
"""
import json, re, sys
import numpy as np
import soundfile as sf
from blue_onnx import BlueTTS

bundle, jobs = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))
engines: dict[str, BlueTTS] = {}
for i, (text, path, voice, lang, speed) in enumerate(jobs, 1):
    if voice not in engines:
        engines[voice] = BlueTTS(onnx_dir=f'{bundle}/onnx', style_json=f'{bundle}/voices/{voice}.json')
        # the app's lines speak to a girl, in a female voice: RenikudPlus uses these hints for gendered forms
        engines[voice].tts.g2p.speaker = 2
        engines[voice].tts.g2p.target_speaker = 2
    if lang == 'he':
        # RenikudPlus adds its own vowels and garbles text that already has niqqud: give it plain letters
        text = re.sub('[֑-ׇ]', '', text)
    s, sr = engines[voice].synthesize(text, lang=lang, speed=speed)
    loud = np.flatnonzero(np.abs(s) > 0.01)  # trim silence, keep a short margin
    if loud.size:
        s = s[max(0, loud[0] - int(0.05 * sr)): loud[-1] + int(0.15 * sr)]
    sf.write(path, s, sr, format='MP3')
    if i % 50 == 0 or i == len(jobs):
        print(f'  bluetts: {i}/{len(jobs)}', flush=True)
