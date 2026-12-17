"""Clips with BlueTTS. Called by gen_audio.py inside the BlueTTS environment:
    uv run --project <BlueTTS folder> python scripts/blue.py <bundle dir> <jobs.json>
jobs.json is a list of [text, output path, voice, lang, speed], e.g. ["Hello", ".../hello.mp3", "noa", "en", 0.9].
"""
import json, re, sys
import numpy as np
import soundfile as sf
from blue_onnx import BlueTTS

bundle, jobs = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))

# words the Hebrew G2P misreads inside any sentence: fixed in its IPA output
IPA_WORDS = [(r'aʁnabˈonet', 'aʁnevˈonet'), (r'\bʁ(?:ˈaba|abˈa)\b', 'ʁibˈa')]


def fix_g2p(g2p):
    orig = g2p.phonemize
    def phonemize(text, lang='he'):
        out = orig(text, lang=lang)
        if lang == 'he':
            for a, b in IPA_WORDS:
                out = re.sub(a, b, out)
        return out
    g2p.phonemize = phonemize

engines: dict[str, BlueTTS] = {}
for i, (text, path, voice, lang, speed) in enumerate(jobs, 1):
    if voice not in engines:
        engines[voice] = BlueTTS(onnx_dir=f'{bundle}/onnx', style_json=f'{bundle}/voices/{voice}.json')
        # the app's lines speak to a girl, in a female voice: RenikudPlus uses these hints for gendered forms
        engines[voice].tts.g2p.speaker = 2
        engines[voice].tts.g2p.target_speaker = 2
        fix_g2p(engines[voice].tts.g2p)
    if text.startswith('ipa:'):  # exact pronunciation given in gen_audio.py
        s, sr = engines[voice].synthesize(text[4:], lang=lang, speed=speed, text_is_phonemes=True, normalize_text=False)
    else:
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
