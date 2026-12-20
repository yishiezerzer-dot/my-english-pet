"""Shared paths and bookkeeping for the voice clips (used by gen_audio.py and promote_audio.py).

public/audio/        the shipped clips + manifest.json. Only promote_audio.py writes here.
audio-staging/       new takes from gen_audio.py, waiting for a listener's decision (not committed, not shipped).
audio-archive/<id>/  every clip a promotion replaced, plus the manifest and ledger from before it: rollback source.
scripts/audio-ledger.json  one entry per shipped clip: checksum, the exact input/voice/speed/engine that made it,
                           and its review status. A changed input shows up as a stale clip; a changed checksum
                           (a file overwritten outside promote_audio.py) fails the check.
"""
import hashlib, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'audio'
STAGE = ROOT / 'audio-staging'
ARCHIVE = ROOT / 'audio-archive'
LEDGER = ROOT / 'scripts' / 'audio-ledger.json'
DIRS = ('he', 'words', 'letters', 'phonemes')


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def public_files() -> list[str]:
    return [f'{d}/{p.name}' for d in DIRS for p in sorted((OUT / d).glob('*.mp3'))]


def write_manifest() -> list[str]:
    files = public_files()
    (OUT / 'manifest.json').write_text(json.dumps(files, separators=(',', ':')), encoding='utf-8')
    return files


def load_ledger() -> dict:
    return json.loads(LEDGER.read_text(encoding='utf-8')) if LEDGER.exists() else {'clips': {}}


def save_ledger(led: dict) -> None:
    led['clips'] = dict(sorted(led['clips'].items()))
    LEDGER.write_text(json.dumps(led, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def fingerprint(job: dict) -> str:
    """What made a clip: change any of these and the clip is stale."""
    return hashlib.sha256(json.dumps([job['input'], job['voice'], job['speed'], job['engine'], job['rules']], ensure_ascii=False).encode()).hexdigest()[:16]
