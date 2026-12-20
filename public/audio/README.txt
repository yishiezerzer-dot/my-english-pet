Recorded audio. Only scripts/promote_audio.py writes here (see README.md "Audio"); the manifest is rebuilt with it.
  he/<key>.mp3            Hebrew line; key = FNV-1a of the text without niqqud (heKey in src/audio.ts)
  words/<word>.mp3        English words/phrases, lowercase with dashes, e.g. words/ice-cream.mp3
  letters/<letter>.mp3    letter NAME, e.g. letters/b.mp3 = "bee"
  phonemes/<letter>.mp3   isolated letter SOUND, e.g. phonemes/b.mp3 = /b/ (clipped, no added "uh"); made by scripts/gen_phonics.py,
                          one take chosen by a listener. Missing ones are never replaced by text-to-speech.
                          Stored by SOUND: c uses k.mp3 (there is no c.mp3), q.mp3 = /kw/ (qu), x.mp3 = /ks/.
Every file here must match its checksum in scripts/audio-ledger.json (npm run audit fails otherwise).
