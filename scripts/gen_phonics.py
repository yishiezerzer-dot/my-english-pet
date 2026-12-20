"""Candidate takes for isolated letter SOUNDS and letter NAMES (voice "noa"), staged for a listener.

Runs inside the BlueTTS environment (it needs numpy, soundfile and blue_onnx):
    uv run --project ../BlueTTS python scripts/gen_phonics.py --sounds satpin --names abcdefghijklmnopqrstuvwxyz

Writes audio-staging/phonemes/<l>~<n>.mp3 and audio-staging/letters/<l>~<n>.mp3 (n = take 1..3, different seeds) and
records each take in audio-staging/takes.json. Approve one take per clip in audio-staging/approved.txt, e.g.
    phonemes/s~2.mp3<TAB>reviewer        (ships as phonemes/s.mp3)

Why not plain text-to-speech: the English G2P spells letter runs out as names ("sss" -> "ess ess ess") and reads a
lone capital as a word ("A" -> "uh"). So names are sent as exact IPA, and sounds are cut out of the model's output by
the method that measured cleanest for each letter (research 2026-12-20, signal analysis only, not listening):
    continuous consonants (s f m n l r x): the steady part of a repeated symbol, edges faded
    vowels: the longest vowel stretch of a short syllable (i: the vowel before t; alone it comes out as "ee")
    stops and glides (b c d g j k p t h w y q): cut from just before the burst to a trace of the vowel, no "uh"
    v z: a steady voiced piece looped smoothly to about half a second
"""
import argparse, datetime, hashlib, json, os, re, sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
STAGE = ROOT / 'audio-staging'
BLUE = Path(os.environ.get('BLUETTS_DIR', ROOT.parent / 'BlueTTS'))
sys.path.insert(0, str(BLUE / 'src'))
from blue_onnx import BlueTTS  # noqa: E402

RULES = 'phonics-1'
HOP = 0.010

# ---------- frame analysis (labels: V vowel, n nasal/voiced low, z voiced fricative, s hiss, x breath, . silence) ----------
def frames(x, sr):
    fl, hop = int(0.025 * sr), int(HOP * sr)
    n = max(1, 1 + (len(x) - fl) // hop)
    return np.pad(x, (0, fl))[np.arange(fl)[None, :] + hop * np.arange(n)[:, None]]


def feats(x, sr):
    x = np.asarray(x, dtype=np.float64); F = frames(x, sr)
    rms = np.sqrt((F ** 2).mean(1) + 1e-12); db = 20 * np.log10(rms / (rms.max() + 1e-12))
    S = np.abs(np.fft.rfft(F * np.hanning(F.shape[1]), axis=1)) ** 2; fr = np.fft.rfftfreq(F.shape[1], 1 / sr)
    lo = S[:, (fr >= 80) & (fr < 500)].sum(1) + 1e-12; mid = S[:, (fr >= 500) & (fr < 3000)].sum(1) + 1e-12; hi = S[:, fr >= 3000].sum(1) + 1e-12
    r, h = np.log10(mid / lo), np.log10(hi / (lo + mid))
    v = np.zeros(len(F)); lmin, lmax = int(sr / 450), int(sr / 75)
    for i, f in enumerate(F):
        f = f - f.mean()
        if (f * f).sum() <= 1e-9: continue
        ac = np.correlate(f, f, 'full')[len(f) - 1:]; ac /= ac[0]; v[i] = ac[lmin:lmax].max()
    lab = np.full(len(F), '.')
    for i in range(len(F)):
        if db[i] <= -35: continue
        if v[i] > 0.55 and h[i] < 0.3: lab[i] = 'z' if h[i] > -1.5 else ('V' if r[i] > -1.6 else 'n')
        else: lab[i] = 's' if h[i] > 0 else 'x'
    return lab, db


def runs(mask, gap=2):
    out, s, last = [], None, None
    for i, v in enumerate(list(mask) + [False] * (gap + 1)):
        if v:
            if s is None: s = i
            last = i
        elif s is not None and i - last > gap:
            out.append((s, last + 1)); s = None
    return out


def fade(y, sr, fi=0.004, fo=0.03):
    a, b = int(fi * sr), int(fo * sr)
    if a: y[:a] *= np.linspace(0, 1, a)
    if b and len(y) > b: y[-b:] *= np.linspace(1, 0, b)
    return y


def trim_class(x, sr, classes, pad=0.01):
    lab, _ = feats(x, sr); rs = runs(np.isin(lab, list(classes)))
    if not rs: return None
    s, e = max(rs, key=lambda r: r[1] - r[0])
    return fade(x[max(0, int((s * HOP - pad) * sr)):min(len(x), int((e * HOP + 0.025 + pad) * sr))].copy(), sr, 0.015, 0.015)


def clip_vowel(x, sr):
    lab, _ = feats(x, sr); rs = runs(lab == 'V', 1)
    if not rs: return None
    s, e = max(rs, key=lambda r: r[1] - r[0])
    return fade(x[int(s * HOP * sr):int((e * HOP + 0.02) * sr)].copy(), sr, 0.02, 0.04)


def clip_stop(x, sr, keep_vowel):
    lab, _ = feats(x, sr); vr = [r for r in runs(lab == 'V', 1) if r[1] - r[0] >= 3]
    if not vr: return None
    v0 = s = vr[0][0]
    while s > 0 and lab[s - 1] in ('x', 's', 'z'): s -= 1
    if s == v0: s = max(0, v0 - 2)
    return fade(x[max(0, int((s * HOP - 0.005) * sr)):int((v0 * HOP + keep_vowel) * sr)].copy(), sr)


def sustain(x, sr, t0, t1, total, voiced=True):
    seg = x[int(t0 * sr):int(t1 * sr)].astype(float)
    if voiced:
        s = seg[:min(len(seg), 2048)] - seg[:min(len(seg), 2048)].mean(); ac = np.correlate(s, s, 'full')[len(s) - 1:]; ac /= ac[0]
        T = int(sr / 450) + int(np.argmax(ac[int(sr / 450):int(sr / 75)])); seg = seg[:(len(seg) // T) * T]
    X = min(int(0.03 * sr), len(seg) // 3); out = seg.copy()
    while len(out) < total * sr:
        w = np.linspace(0, 1, X); out = np.concatenate([out[:-X], out[-X:] * (1 - w) + seg[:X] * w, seg[X:]])
    out = out[:int(total * sr)]; f = int(0.02 * sr)
    out[:f] *= np.linspace(0, 1, f); out[-2 * f:] *= np.linspace(1, 0, 2 * f)
    return out


# ---------- recipes ----------
def loop_run(x, sr, cls, total, min_frames=10):
    lab, _ = feats(x, sr); rs = [r for r in runs(np.isin(lab, cls), 1) if r[1] - r[0] >= min_frames]
    if not rs: return None  # source too short: the caller tries another seed
    s, e = rs[0]
    return sustain(x, sr, s * HOP + 0.015, e * HOP, total)


def vowel_before_t(x, sr):
    lab, db = feats(x, sr); ok = np.where((db > -8) & np.isin(lab, ['V', 'n']))[0]
    return sustain(x, sr, ok[0] * HOP + 0.01, ok[-1] * HOP, 0.35) if len(ok) > 5 else None


STOP = lambda keep: (lambda x, sr: clip_stop(x, sr, keep))  # noqa: E731
SOUNDS = {
    's': ('sss!', lambda x, sr: trim_class(x, sr, {'s'})), 'f': ('f', lambda x, sr: trim_class(x, sr, {'s'})),
    'm': ('mmm!', lambda x, sr: trim_class(x, sr, {'n'})), 'n': ('nnn!', lambda x, sr: trim_class(x, sr, {'n'})),
    'l': ('lll!', lambda x, sr: trim_class(x, sr, {'n', 'V'})), 'r': ('ɹɹɹ!', lambda x, sr: trim_class(x, sr, {'n', 'V'})),
    'x': ('ks!', lambda x, sr: trim_class(x, sr, {'s', 'x'})),
    'a': ('ˈæ!', clip_vowel), 'e': ('ˈɛ', clip_vowel), 'o': ('ˈɑ!', clip_vowel), 'u': ('ʔˈʌ', clip_vowel), 'i': ('ɪt', vowel_before_t),
    'v': ('vˈæn', lambda x, sr: loop_run(x, sr, ['n', 'z'], 0.45)), 'z': ('zˈuː', lambda x, sr: loop_run(x, sr, ['z'], 0.5)),
    'b': ('bˈʌs', STOP(0.06)), 'd': ('dˈʌk', STOP(0.05)), 'g': ('ɡˈʌm', STOP(0.05)), 'k': ('kˈʌp', STOP(0.05)), 'c': ('kˈʌp', STOP(0.05)),
    'p': ('pˈʌp', STOP(0.06)), 't': ('tˈʌb', STOP(0.05)), 'j': ('ʤˈʌɡ', STOP(0.05)), 'h': ('hˈʌt', STOP(0.03)),
    'w': ('wˈʌn', STOP(0.06)), 'y': ('jˈʌm', STOP(0.06)), 'q': ('kwˈɪk', STOP(0.06)),
}
NAMES = {'a': 'ˈeɪ', 'b': 'bˈiː', 'c': 'sˈiː', 'd': 'dˈiː', 'e': 'ˈiː', 'f': 'ˈɛf', 'g': 'ʤˈiː', 'h': 'ˈeɪʧ', 'i': 'ˈaɪ', 'j': 'ʤˈeɪ',
         'k': 'kˈeɪ', 'l': 'ˈɛl', 'm': 'ˈɛm', 'n': 'ˈɛn', 'o': 'ˈoʊ', 'p': 'pˈiː', 'q': 'kjˈuː', 'r': 'ˈɑːɹ', 's': 'ˈɛs', 't': 'tˈiː',
         'u': 'jˈuː', 'v': 'vˈiː', 'w': 'dˈʌbəljˌuː', 'x': 'ˈɛks', 'y': 'wˈaɪ', 'z': 'zˈiː'}


def trim_name(x, sr, l):
    """One utterance: from the first strong onset to the end of the vowel/nasal (or of the final hiss for f, h, s, x).
    Drops the quiet murmur before the name and the breathy tail after it."""
    lab, db = feats(x, sr)
    tail = ['V', 'n', 's'] if l in 'fhsx' else ['V', 'n']
    strong = np.where((db > -20) & (lab != '.'))[0]
    keep = np.where(np.isin(lab, tail) & (db > -24))[0]
    if not len(strong) or not len(keep): return None
    s, e = strong[0], keep[-1]
    while s > 0 and lab[s - 1] in ('x', 's', 'z') and db[s - 1] > -26: s -= 1  # keep the burst of t, k, p, d, g and the hiss of c
    return fade(x[max(0, int((s * HOP - 0.008) * sr)):min(len(x), int((e * HOP + 0.04) * sr))].copy(), sr, 0.006, 0.05)


def measure(y, sr):
    lab, db = feats(y, sr)
    return {'seconds': round(len(y) / sr, 3), 'labels': ''.join(lab[::2]).strip('.'), 'peak': round(float(np.max(np.abs(y))), 3)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--sounds', default=''); ap.add_argument('--names', default=''); ap.add_argument('--takes', type=int, default=3)
    a = ap.parse_args()
    tts = BlueTTS(onnx_dir=str(BLUE / 'bluev3_onnx' / 'onnx'), style_json=str(BLUE / 'bluev3_onnx' / 'voices' / 'noa.json'))
    meta_p = STAGE / 'takes.json'
    meta = json.loads(meta_p.read_text(encoding='utf-8')) if meta_p.exists() else {}
    when = datetime.datetime.now().isoformat(timespec='seconds')
    jobs = [('phonemes', l, *SOUNDS[l]) for l in a.sounds] + [('letters', l, NAMES[l], (lambda x, sr, l=l: trim_name(x, sr, l))) for l in a.names]
    failed = []
    for kind, l, ipa, cut in jobs:
        (STAGE / kind).mkdir(parents=True, exist_ok=True)
        made, seed = 0, 0
        while made < a.takes and seed < a.takes + 6:  # a recipe can fail on one seed (e.g. too little z): try more
            np.random.seed(int(hashlib.sha256(f'{kind}|{l}|{ipa}|{seed}'.encode()).hexdigest()[:8], 16))
            x, sr = tts.synthesize(ipa, lang='en', text_is_phonemes=True, normalize_text=False)
            seed += 1
            y = cut(np.asarray(x, float), sr)
            if y is None or len(y) < 0.05 * sr: continue
            y = np.asarray(y, float); y = y / np.max(np.abs(y)) * 0.9
            made += 1
            take = f'{kind}/{l}~{made}.mp3'
            sf.write(STAGE / take, y.astype(np.float32), sr, format='MP3')
            back, sr2 = sf.read(STAGE / take, dtype='float32')  # check the file decodes
            meta[take] = {'display': f'{"sound" if kind == "phonemes" else "name"} of {l}', 'input': f'ipa:{ipa}', 'voice': 'noa', 'speed': 1.0,
                          'engine': 'blue', 'rules': RULES, 'fp': hashlib.sha256(f'{ipa}|{RULES}|{seed - 1}'.encode()).hexdigest()[:16],
                          'made': when, 'result': {'ok': len(back) > 0, **measure(back, sr2)}}
            print(f'  {take:20} {ipa:12} {meta[take]["result"]}', flush=True)
        if made < a.takes: failed.append(f'{kind}/{l}')
    meta_p.write_text(json.dumps(dict(sorted(meta.items())), ensure_ascii=False, indent=1), encoding='utf-8')
    if failed: print('  not enough usable takes for:', failed)
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
