"""Generate the app's recorded voice clips with BlueTTS (fallback: Microsoft neural voices via edge-tts).

Usage (from the project folder):
    python -m venv .venv
    .venv\\Scripts\\python -m pip install edge-tts
    .venv\\Scripts\\python scripts\\gen_audio.py            # only new/changed lines
    .venv\\Scripts\\python scripts\\gen_audio.py --force    # regenerate everything

It scans src/ for Hebrew lines and English words, writes MP3s to public/audio/
(he/<key>.mp3, words/<slug>.mp3, letters/<l>.mp3) and public/audio/manifest.json.
Files in public/audio/phonemes/ are never touched: record those yourself (see README).
"""
import asyncio, json, os, re, subprocess, sys, tempfile
from pathlib import Path

import edge_tts

# BlueTTS (https://github.com/maxmelichov/BlueTTS) is used when its folder exists: Hebrew "maya", English "noa".
# Without it, the edge-tts voices below. Set BLUETTS_DIR if BlueTTS is not next to this project.
BLUETTS = Path(os.environ.get('BLUETTS_DIR', Path(__file__).resolve().parents[2] / 'BlueTTS'))
BLUE = {'he': ('maya', 1.0), 'en': ('noa', 0.9), 'letter': ('noa', 0.8)}  # voice, speed
HE_VOICE, HE_RATE = 'he-IL-HilaNeural', '-8%'
EN_VOICE, EN_RATE = 'en-US-AvaNeural', '-12%'
LETTER_RATE = '-20%'

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'public' / 'audio'
HEB = re.compile(r'[֐-׿]')
STR = re.compile(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"|`((?:[^`\\]|\\.)*)`")
EMOJI = re.compile(r'[\U0001F000-\U0001FFFF☀-➿️‍]')

# Pronunciation fixes: key text (exactly as in the code) -> what the voice should say.
NUM_M = {2: 'שניים', 3: 'שלושה', 4: 'ארבעה', 5: 'חמישה', 6: 'שישה', 7: 'שבעה', 8: 'שמונה', 9: 'תשעה', 10: 'עשרה',
         11: 'אחד עשר', 12: 'שנים עשר', 13: 'שלושה עשר', 14: 'ארבעה עשר', 15: 'חמישה עשר', 16: 'שישה עשר',
         17: 'שבעה עשר', 18: 'שמונה עשר', 19: 'תשעה עשר', 20: 'עשרים'}
SPOKEN: dict[str, str] = {}


def norm(t: str) -> str:
    return re.sub(r'\s+', ' ', t.strip())


NIQQUD = re.compile(r'[֑-ׇ]')


def he_key(t: str) -> str:  # must match heKey() in src/audio.ts: niqqud is ignored, so the voice can read the pointed text
    h = 0x811C9DC5
    for b in norm(NIQQUD.sub('', t)).encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f'{h:08x}'


def slug(t: str) -> str:  # must match enPart() in src/audio.ts
    return re.sub(r'[^a-z]+', '-', t.lower())


def sources() -> str:
    return '\n'.join(p.read_text(encoding='utf-8') for p in sorted(SRC.rglob('*.ts*')))


def str_list(code: str, name: str) -> list[str]:
    m = re.search(rf'export const {name}\b[^=]*=\s*\[(.*?)\]', code, re.S)
    return [a or b for a, b in re.findall(r"'([^']*)'|\"([^\"]*)\"", m.group(1))] if m else []


def hebrew_lines(code: str) -> set[str]:
    lines = set()
    for m in STR.finditer(code):
        s = next(g for g in m.groups() if g is not None)
        if HEB.search(s) and '${' not in s:
            lines.add(norm(s))
    # template lines built at runtime: a line whose only placeholders are the bunny's name is recorded for every name
    names = CONTENT['names']
    for m in re.finditer(r'sayHe\(`([^`]*\$\{[^`]*)`', code):
        t = m.group(1)
        holes = re.findall(r'\$\{([^}]*)\}', t)
        if all('name' in h.lower() for h in holes):
            for n in names:
                lines.add(norm(re.sub(r'\$\{[^}]*\}', n, t)))
        else:
            print('  ! dynamic Hebrew line not pre-recorded (uses device voice):', t)
    return {l for l in lines if len(EMOJI.sub('', l).strip()) > 1}


def english_lines(code: str) -> set[str]:
    out = set(CONTENT['en'])  # everything in src/content.ts
    for m in re.finditer(r"sayEn\(\s*(?:'([^'\n]+)'|\"([^\"\n]+)\")", code):  # plus literal lines in the screens
        out.add(m.group(1) or m.group(2))
    words = set()
    for t in out:  # sentence games let the child tap single words
        if ' ' in t:
            words.update(w for w in re.sub(r'[.!?,]', '', t).split())
    out |= words
    return {t for t in out if re.fullmatch(r"[A-Za-z][A-Za-z '.,!?-]*", t) and slug(t).strip('-')}


def letters(code: str) -> dict[str, str]:
    return CONTENT['letters']


# English words, letter names and bunny names straight from src/content.ts (Node runs the TypeScript directly)
CONTENT = json.loads(subprocess.run(['node', '--experimental-strip-types', '--no-warnings', str(ROOT / 'scripts' / 'dump_content.ts')],
                                    capture_output=True, text=True, encoding='utf-8', check=True, cwd=ROOT).stdout)


async def tts(text: str, voice: str, rate: str, path: Path, sem: asyncio.Semaphore):
    async with sem:
        for attempt in range(4):
            try:
                tmp = path.with_suffix('.tmp')
                await edge_tts.Communicate(text, voice, rate=rate).save(str(tmp))
                tmp.replace(path)
                return
            except Exception as e:  # network hiccups: retry
                if attempt == 3:
                    print('  ! failed:', path.name, text, e)
                await asyncio.sleep(1.5 * (attempt + 1))


async def main(force: bool, force_he: bool, force_en: bool):
    code = sources()
    jobs: list[tuple[str, str, Path]] = []  # (kind, text, path); kind is a key of BLUE
    want: dict[str, set[str]] = {'he': set(), 'words': set(), 'letters': set()}
    best: dict[str, str] = {}  # one clip per key: prefer the pointed (niqqud) spelling, the voice reads it more accurately
    for line in sorted(hebrew_lines(code)):
        k = he_key(line)
        if k not in best or (NIQQUD.search(line) and not NIQQUD.search(best[k])):
            best[k] = line
    for k, line in sorted(best.items()):
        f = f'{k}.mp3'; want['he'].add(f)
        jobs.append(('he', EMOJI.sub('', SPOKEN.get(line, line)).strip(), OUT / 'he' / f))
    for t in sorted(english_lines(code)):
        f = f'{slug(t)}.mp3'
        if f in want['words']:
            continue
        want['words'].add(f)
        jobs.append(('en', t, OUT / 'words' / f))
    for l, name in letters(code).items():
        f = f'{l}.mp3'; want['letters'].add(f)
        jobs.append(('letter', name, OUT / 'letters' / f))

    for d in want:
        (OUT / d).mkdir(parents=True, exist_ok=True)
        for old in (OUT / d).glob('*.mp3'):
            if old.name not in want[d]:
                old.unlink()  # line was removed/reworded in the code
    todo = [j for j in jobs if force or (force_he and j[0] == 'he') or (force_en and j[0] != 'he') or not j[2].exists()]
    print(f'{len(want["he"])} Hebrew lines, {len(want["words"])} English words, {len(want["letters"])} letter names; generating {len(todo)}')
    if (BLUETTS / 'bluev3_onnx').is_dir():
        if todo:
            with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as f:
                json.dump([[t, str(p), BLUE[k][0], 'he' if k == 'he' else 'en', BLUE[k][1]] for k, t, p in todo], f, ensure_ascii=False)
            subprocess.run(['uv', 'run', '--project', str(BLUETTS), 'python', str(ROOT / 'scripts' / 'blue.py'),
                            str(BLUETTS / 'bluev3_onnx'), f.name], check=True, cwd=BLUETTS)
            os.unlink(f.name)
    else:
        print('  BlueTTS not found: using edge-tts voices', HE_VOICE, EN_VOICE)
        edge = {'he': (HE_VOICE, HE_RATE), 'en': (EN_VOICE, EN_RATE), 'letter': (EN_VOICE, LETTER_RATE)}
        sem = asyncio.Semaphore(6)
        await asyncio.gather(*(tts(t, *edge[k], p, sem) for k, t, p in todo))

    files = [f'{d}/{p.name}' for d in ('he', 'words', 'letters', 'phonemes') for p in sorted((OUT / d).glob('*.mp3'))]
    (OUT / 'manifest.json').write_text(json.dumps(files, separators=(',', ':')), encoding='utf-8')
    size = sum((OUT / f).stat().st_size for f in files)
    print(f'manifest: {len(files)} clips, {size / 1e6:.1f} MB')


if __name__ == '__main__':
    asyncio.run(main('--force' in sys.argv, '--force-he' in sys.argv, '--force-en' in sys.argv))
