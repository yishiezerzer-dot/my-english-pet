"""Write audio-staging/review.html: play every staged take, pick one per clip, copy the approved.txt lines.
    python scripts/review_page.py      # then open audio-staging/review.html in a browser
Nothing is approved by this page: the lines it gives you go into audio-staging/approved.txt."""
import html, json, re
from audio_lib import STAGE

takes = json.loads((STAGE / 'takes.json').read_text(encoding='utf-8'))
groups: dict[str, list[str]] = {}
for t in sorted(takes):
    groups.setdefault(re.sub(r'~\d+(?=\.mp3$)', '', t), []).append(t)
order = sorted(groups, key=lambda c: ({'phonemes': 0, 'letters': 1, 'he': 2}.get(c.split('/')[0], 3), c))
rows = []
for c in order:
    d = html.escape(takes[groups[c][0]].get('display', ''))
    cells = ''.join(f'<label><input type="radio" name="{c}" value="{t}"><audio controls preload="none" src="{t}"></audio> '
                    f'{"take " + t.split("~")[1][0] if "~" in t else "take"} <small>{takes[t]["result"].get("seconds", "")}s</small></label>' for t in groups[c])
    rows.append(f'<tr><td><b>{c}</b><br><span dir="auto">{d}</span></td><td>{cells}<label><input type="radio" name="{c}" value="" checked> none</label></td></tr>')
page = f'''<!doctype html><meta charset="utf-8"><title>Audio takes to review</title>
<style>body{{font:15px system-ui;margin:20px}}td{{border-bottom:1px solid #ddd;padding:6px;vertical-align:top}}label{{display:inline-flex;align-items:center;gap:4px;margin:2px 10px 2px 0}}audio{{height:30px;width:190px}}textarea{{width:100%;height:160px}}</style>
<h1>Audio takes to review</h1><p>Listen with headphones and on a phone at normal volume. Pick at most one take per clip; leave "none" when no take is right.</p>
<p>Your name: <input id="who"> <button onclick="make()">Make approved.txt lines</button></p><textarea id="out" placeholder="lines for audio-staging/approved.txt"></textarea>
<table>{"".join(rows)}</table>
<script>function make(){{const w=document.getElementById('who').value.trim();if(!w){{alert('Add your name first');return}}
document.getElementById('out').value=[...document.querySelectorAll('input[type=radio]:checked')].filter(r=>r.value).map(r=>r.value+'\\t'+w).join('\\n')}}</script>'''
(STAGE / 'review.html').write_text(page, encoding='utf-8')
print(f'{len(groups)} clips, {len(takes)} takes: {STAGE / "review.html"}')
