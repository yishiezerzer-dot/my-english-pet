"""Hebrew clips with BlueTTS (voice: maya). Called by gen_audio.py inside the BlueTTS environment:
    uv run --project <BlueTTS folder> python scripts/blue_he.py <bundle dir> <jobs.json>
jobs.json is a list of [text, output path].
"""
import json, sys
import numpy as np
import soundfile as sf
from blue_onnx import BlueTTS

bundle, jobs = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))
tts = BlueTTS(onnx_dir=f'{bundle}/onnx', style_json=f'{bundle}/voices/maya.json')
for i, (text, path) in enumerate(jobs, 1):
    s, sr = tts.synthesize(text, lang='he')
    loud = np.flatnonzero(np.abs(s) > 0.01)  # trim silence, keep a short margin
    if loud.size:
        s = s[max(0, loud[0] - int(0.05 * sr)): loud[-1] + int(0.15 * sr)]
    sf.write(path, s, sr, format='MP3')
    if i % 50 == 0 or i == len(jobs):
        print(f'  maya: {i}/{len(jobs)}', flush=True)
