"""Ship approved takes from audio-staging/ to public/audio, keeping everything they replace for rollback.

    python scripts/promote_audio.py --dry-run     # show what would ship
    python scripts/promote_audio.py               # ship the takes listed in audio-staging/approved.txt
    python scripts/promote_audio.py --list        # promotions that can be rolled back
    python scripts/promote_audio.py --rollback 20261220-153000

audio-staging/approved.txt: one clip per line, written by the person who listened:
    he/814f82ef.mp3<TAB>reviewer<TAB>optional note
A clip with several candidate takes (phonemes/s~1.mp3, ~2, ~3) ships the listed one as phonemes/s.mp3.
Only listed takes ship. A take is never approved because it was generated or decoded without errors.
"""
import argparse, datetime, json, re, shutil, sys

from audio_lib import ARCHIVE, LEDGER, OUT, STAGE, load_ledger, save_ledger, sha256, write_manifest


def approved() -> list[list[str]]:
    p = STAGE / 'approved.txt'
    if not p.exists():
        return []
    rows = [l.split('\t') for l in p.read_text(encoding='utf-8').splitlines() if l.strip() and not l.startswith('#')]
    return [[c.strip() for c in r] for r in rows]


def clip_of(take: str) -> str:
    return re.sub(r'~\d+(?=\.mp3$)', '', take)


def promote(dry: bool) -> int:
    rows = approved()
    takes = json.loads((STAGE / 'takes.json').read_text(encoding='utf-8')) if (STAGE / 'takes.json').exists() else {}
    if not rows:
        print('nothing approved: add lines to audio-staging/approved.txt'); return 0
    problems = []
    for r in rows:
        path = r[0]
        if not (STAGE / path).exists(): problems.append(f'{path}: no staged take')
        elif not takes.get(path, {}).get('result', {}).get('ok'): problems.append(f'{path}: the take failed its checks')
        if len(r) < 2 or not r[1]: problems.append(f'{path}: no reviewer named')
    if problems:
        print('not shipping anything:'); [print('  ', p) for p in problems]; return 1
    stamp = datetime.datetime.now().strftime('%Y%m%d-%H%M%S')
    dest = ARCHIVE / stamp
    print(f'{"would ship" if dry else "shipping"} {len(rows)} takes; replaced clips go to {dest.relative_to(OUT.parents[1])}')
    if len({clip_of(r[0]) for r in rows}) < len(rows):
        print('not shipping anything: two approved takes for the same clip'); return 1
    for r in rows: print(f'  {r[0]} -> {clip_of(r[0])}  ({"replaces a clip" if (OUT / clip_of(r[0])).exists() else "new"}) {takes[r[0]]["display"]}')
    if dry:
        return 0
    led = load_ledger()
    dest.mkdir(parents=True)
    shutil.copy2(OUT / 'manifest.json', dest / 'manifest.json')
    if LEDGER.exists(): shutil.copy2(LEDGER, dest / 'audio-ledger.json')
    added = []
    today = datetime.date.today().isoformat()
    for r in rows:
        take, reviewer, note = r[0], r[1], (r[2] if len(r) > 2 else '')
        path = clip_of(take)
        if (OUT / path).exists():
            (dest / path).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(OUT / path, dest / path)
        else:
            added.append(path)
        (OUT / path).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(STAGE / take, OUT / path)
        t = takes[take]
        led['clips'][path] = {'sha256': sha256(OUT / path), 'status': 'approved', 'reviewer': reviewer, 'note': note, 'approved': today,
                              'take': take, **{k: t[k] for k in ('display', 'input', 'voice', 'speed', 'engine', 'rules', 'fp', 'made')}}
        for other in [k for k in takes if clip_of(k) == path]:  # the chosen take and its unchosen siblings leave staging
            (STAGE / other).unlink(missing_ok=True); takes.pop(other)
    (dest / 'added.json').write_text(json.dumps(added), encoding='utf-8')
    shutil.move(STAGE / 'approved.txt', dest / 'approved.txt')
    (STAGE / 'takes.json').write_text(json.dumps(takes, ensure_ascii=False, indent=1), encoding='utf-8')
    save_ledger(led)
    files = write_manifest()
    print(f'done: manifest has {len(files)} clips. Roll back with: python scripts/promote_audio.py --rollback {stamp}')
    return 0


def rollback(stamp: str) -> int:
    src = ARCHIVE / stamp
    if not (src / 'manifest.json').exists():
        print(f'no promotion {stamp} in {ARCHIVE}'); return 1
    for p in src.rglob('*.mp3'):
        rel = p.relative_to(src)
        shutil.copy2(p, OUT / rel)
    for rel in json.loads((src / 'added.json').read_text(encoding='utf-8')):
        (OUT / rel).unlink(missing_ok=True)
    if (src / 'audio-ledger.json').exists(): shutil.copy2(src / 'audio-ledger.json', LEDGER)
    shutil.copy2(src / 'manifest.json', OUT / 'manifest.json')
    print(f'rolled back {stamp}: clips, ledger and manifest restored'); return 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--list', action='store_true'); ap.add_argument('--rollback')
    a = ap.parse_args()
    if a.list:
        for d in sorted(ARCHIVE.glob('*/manifest.json')): print(d.parent.name)
        sys.exit(0)
    sys.exit(rollback(a.rollback) if a.rollback else promote(a.dry_run))
