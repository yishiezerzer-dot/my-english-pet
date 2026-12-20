"""Clips with BlueTTS. Called by gen_audio.py inside the BlueTTS environment:
    uv run --project <BlueTTS folder> python scripts/blue.py <bundle dir> <jobs.json> <results.json>
jobs.json is a list of [text, output path, voice, lang, speed], e.g. ["Hello", ".../hello.mp3", "noa", "en", 0.9].
Every clip is decoded again after writing and checked (length, level, peak). A job that fails after its retries is
reported in results.json and the exit code is 1: nothing is skipped silently. Each clip is seeded from its own text,
so a retake of the same input is reproducible.
"""
import hashlib, json, re, sys
import numpy as np
import soundfile as sf
from blue_onnx import BlueTTS

bundle, jobs, results_path = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3]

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


def check(path: str) -> dict:
    """Decode the written file and measure it. Raises if it is not a usable clip."""
    s, sr = sf.read(path, dtype='float32')
    if s.ndim > 1:
        s = s.mean(axis=1)
    secs, peak = len(s) / sr, float(np.max(np.abs(s))) if len(s) else 0.0
    rms = float(np.sqrt(np.mean(s ** 2))) if len(s) else 0.0
    if secs < 0.15:
        raise ValueError(f'too short ({secs:.2f} s)')
    if peak < 0.02:
        raise ValueError(f'near silent (peak {peak:.3f})')
    return {'seconds': round(secs, 3), 'peak': round(peak, 3), 'rms_dbfs': round(20 * np.log10(max(rms, 1e-9)), 1)}


engines: dict[str, BlueTTS] = {}
results: dict[str, dict] = {}
failed = 0
for i, (text, path, voice, lang, speed) in enumerate(jobs, 1):
    err = None
    for attempt in range(3):
        try:
            if voice not in engines:
                engines[voice] = BlueTTS(onnx_dir=f'{bundle}/onnx', style_json=f'{bundle}/voices/{voice}.json')
                # the app's lines speak to a girl, in a female voice: RenikudPlus uses these hints for gendered forms
                engines[voice].tts.g2p.speaker = 2
                engines[voice].tts.g2p.target_speaker = 2
                fix_g2p(engines[voice].tts.g2p)
            np.random.seed(int(hashlib.sha256(f'{text}|{voice}|{speed}|{attempt}'.encode()).hexdigest()[:8], 16))
            if text.startswith('ipa:'):  # exact pronunciation given in gen_audio.py
                s, sr = engines[voice].synthesize(text[4:], lang=lang, speed=speed, text_is_phonemes=True, normalize_text=False)
            else:
                t = text
                if lang == 'he':
                    # RenikudPlus 0.3 adds its own vowels and garbles text that already has niqqud: give it plain letters
                    t = re.sub('[֑-ׇ]', '', t)
                s, sr = engines[voice].synthesize(t, lang=lang, speed=speed)
            loud = np.flatnonzero(np.abs(s) > 0.01)  # trim silence, keep a short margin
            if loud.size:
                s = s[max(0, loud[0] - int(0.05 * sr)): loud[-1] + int(0.15 * sr)]
            sf.write(path, s, sr, format='MP3')
            results[path] = {'ok': True, 'attempt': attempt, **check(path)}
            err = None
            break
        except Exception as e:  # retry with another seed; report after the last try
            err = f'{type(e).__name__}: {e}'
    if err:
        failed += 1
        results[path] = {'ok': False, 'error': err}
        print(f'  ! failed: {path}: {err}', flush=True)
    if i % 50 == 0 or i == len(jobs):
        print(f'  bluetts: {i}/{len(jobs)}', flush=True)

json.dump(results, open(results_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
sys.exit(1 if failed else 0)
