// Audio: Hebrew narration + English speech (browser speechSynthesis), optional recorded assets, synthesized SFX + gentle music.
import { LETTERS, segments, segSound } from './content'

type Vol = { narr: number; music: number; sfx: number; slow: boolean }
const vol: Vol = { narr: 1, music: 0.3, sfx: 0.7, slow: false }
let enabled = false
let token = 0

export const bus = new EventTarget()
export const emit = (name: string, detail?: unknown) => bus.dispatchEvent(new CustomEvent(name, { detail }))
export const confetti = () => emit('confetti')

export function setVolumes(v: Partial<Vol>) {
  Object.assign(vol, v)
  if (musicGain) musicGain.gain.value = baseMusic()
}

// ---------- voices ----------
const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined
let voices: SpeechSynthesisVoice[] = []
function loadVoices() { voices = synth ? synth.getVoices() : [] ; emit('voices') }
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices) }
const pick = (re: RegExp, prefer: RegExp[]) => {
  const c = voices.filter((x) => re.test(x.lang.replace('_', '-')))
  for (const p of prefer) { const f = c.find((x) => p.test(x.name)); if (f) return f }
  return c[0]
}
export const hasHebrew = () => !!pick(/^(he|iw)/i, [])
export const hasEnglish = () => !!pick(/^en/i, [])
export const voiceStatus = () => ({ he: hasHebrew(), en: hasEnglish(), count: voices.length, speech: !!synth })
const enVoice = () => pick(/^en[-]?(US)?/i, [/Google US/i, /Aria|Jenny|Zira|Samantha|Ava|Allison/i, /female/i])
const heVoice = () => pick(/^(he|iw)/i, [/Google/i, /Carmit/i])

// ---------- recorded-asset support (files in /public/audio, listed in audio/manifest.json) ----------
// scripts/gen_audio.py writes the clips and the manifest. Without a manifest we fall back to a HEAD check per file.
const AUDIO_BASE = `${import.meta.env.BASE_URL}audio/`
const manifestP: Promise<Set<string> | null> = typeof fetch === 'undefined' ? Promise.resolve(null)
  : fetch(`${AUDIO_BASE}manifest.json`).then((r) => (r.ok ? r.json() : null)).then((j: string[] | null) => (Array.isArray(j) ? new Set(j) : null)).catch(() => null)
const assetCache = new Map<string, Promise<string | null>>()
function asset(path: string): Promise<string | null> {
  if (!assetCache.has(path)) {
    const url = AUDIO_BASE + path
    assetCache.set(path, manifestP.then((m) => m ? (m.has(path) ? url
      : null) : fetch(url, { method: 'HEAD' }).then((r) => (r.ok && (r.headers.get('content-type') || '').startsWith('audio') ? url : null)).catch(() => null)))
  }
  return assetCache.get(path)!
}
/** Stable file key for a Hebrew line: FNV-1a (32-bit) over the UTF-8 bytes of the whitespace-normalised text
 *  without niqqud (so adding vowel marks to a line keeps its recording). Must match scripts/gen_audio.py. */
export const stripNiqqud = (t: string) => t.replace(/[֑-ׇ]/g, '')
export function heKey(text: string): string {
  let h = 0x811c9dc5
  for (const b of new TextEncoder().encode(stripNiqqud(text).trim().replace(/\s+/g, ' '))) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0 }
  return h.toString(16).padStart(8, '0')
}
export async function recordedCount(): Promise<number> { const m = await manifestP; return m ? m.size : 0 }
export async function recordedPhonemes(): Promise<string[]> {
  const out: string[] = []
  for (const l of Object.keys(LETTERS)) if (await asset(`phonemes/${segSound(l)}.mp3`)) out.push(l)
  return out
}
// One shared <audio> element, unlocked inside the first tap (iOS rejects play() on fresh elements created after an await).
let current: HTMLAudioElement | null = null
let owner = 0 // token of the clip the shared element is playing now
const player = () => (current ??= new Audio())
function silentWav(): string {
  const n = 400, b = new Uint8Array(44 + n), v = new DataView(b.buffer)
  const s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i) }
  s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44)
  let bin = ''; b.forEach((x) => (bin += String.fromCharCode(x))); return 'data:audio/wav;base64,' + btoa(bin)
}
/** How a clip ended. 'failed' = missing/undecodable/stalled file (callers may fall back), 'cancelled' = a newer line took over. */
export type PlayStatus = 'ended' | 'cancelled' | 'failed' | 'muted'
const START_LIMIT = 6000 // ms for the file to load and start; a stalled network must not freeze a lesson
function playUrl(url: string, my: number, rate = 1): Promise<PlayStatus> {
  return new Promise((res) => {
    if (!enabled || vol.narr <= 0) return res('muted')
    if (my !== token) return res('cancelled')
    const a = player()
    let t = 0, limit = 0, done = false
    // an interrupted clip must not pause or unhook the newer clip that now owns the shared element
    const fin = (st: PlayStatus) => {
      if (done) return; done = true; clearInterval(t); clearTimeout(limit)
      if (owner === my) { a.onended = null; a.onerror = null; a.onplaying = null; if (st === 'failed') a.pause() }
      res(st)
    }
    owner = my
    a.pause(); a.src = url; a.defaultPlaybackRate = rate; a.playbackRate = rate; a.volume = Math.min(1, vol.narr)
    a.onended = () => fin('ended'); a.onerror = () => fin('failed')
    // once playing, allow the clip's own length (+ slack for slow playback); before that, START_LIMIT
    limit = window.setTimeout(() => fin('failed'), START_LIMIT)
    a.onplaying = () => { clearTimeout(limit); const d = isFinite(a.duration) && a.duration > 0 ? a.duration : 20; limit = window.setTimeout(() => fin('failed'), (d / rate) * 1000 + 3000) }
    a.play().catch(() => fin('failed'))
    t = window.setInterval(() => { if (my !== token) { if (owner === my) a.pause(); fin('cancelled') } }, 100)
  })
}

// Chrome/Safari often drop an utterance spoken in the same tick as cancel(), so we only cancel when needed and wait a beat.
let lastCancel = 0
function cancelTts() { try { if (synth && (synth.speaking || synth.pending)) { synth.cancel(); lastCancel = Date.now() } } catch { /* */ } }
function utter(text: string, lang: 'he-IL' | 'en-US', rate: number, my: number, pitch = 1.05): Promise<void> {
  return new Promise((res) => {
    if (!synth || !enabled || vol.narr <= 0) return res()
    if (import.meta.env.DEV) console.debug('[tts-fallback]', lang, text)
    const u = new SpeechSynthesisUtterance(text)
    const v = lang === 'he-IL' ? heVoice() : enVoice()
    u.lang = lang; if (v) u.voice = v
    u.rate = rate; u.pitch = pitch; u.volume = Math.min(1, vol.narr)
    let done = false
    const fin = () => { if (!done) { done = true; res() } }
    u.onend = fin; u.onerror = fin
    const delay = Math.max(0, 90 - (Date.now() - lastCancel))
    setTimeout(() => {
      if (my !== token) return fin()
      setTimeout(fin, 1500 + text.length * 180 / rate) // some browsers never fire 'end'
      synth.speak(u)
    }, delay)
  })
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export function enableAudio() {
  enabled = true
  ctx()
  try { if (synth) { synth.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u) } } catch { /* ignore */ }
  try { const a = player(); a.src = silentWav(); a.play().catch(() => { /* */ }) } catch { /* ignore */ }
  startMusic()
}
export const audioEnabled = () => enabled
let captionOwner = 0
export function stopSpeaking() { token++; cancelTts(); current?.pause(); duck(false); if (captionOwner) { captionOwner = 0; emit('caption', '') } }

// ---------- public speaking API ----------
export async function sayHe(text: string, opts: { caption?: boolean } = {}) {
  const my = ++token; cancelTts()
  if (opts.caption === true) { captionOwner = my; emit('caption', text) } // every screen already shows its line, so captions are opt-in
  duck(true)
  const f = await asset(`he/${heKey(text)}.mp3`)
  if (my !== token) return
  if (!f || (await playUrl(f, my)) === 'failed') await utter(text, 'he-IL', 0.92, my)
  if (my === token) duck(false)
  // clear our caption unless a newer line has put up its own
  setTimeout(() => { if (captionOwner === my) { captionOwner = 0; emit('caption', '') } }, my === token ? 1200 : 0)
}
async function enPart(text: string, my: number, slow = false) {
  if (my !== token) return
  const w = await asset(`words/${text.toLowerCase().replace(/[^a-z]+/g, '-')}.mp3`)
  if (my !== token) return
  if (w && (await playUrl(w, my, slow ? 0.85 : 1)) !== 'failed') return // stronger time-stretching sounds warbled on phones
  return utter(text, 'en-US', slow || vol.slow ? 0.5 : 0.85, my)
}
export async function sayEn(text: string, slow = false) {
  const my = ++token; cancelTts()
  duck(true); await enPart(text, my, slow); if (my === token) duck(false)
}
export async function sayLetterName(l: string) {
  const my = ++token; cancelTts()
  duck(true)
  const f = await asset(`letters/${l}.mp3`)
  if (my !== token) return
  if (!f || (await playUrl(f, my)) === 'failed') await utter(LETTERS[l].name, 'en-US', 0.7, my)
  if (my === token) duck(false)
}
/** Is the isolated sound of this letter recorded (and approved)? Without it, sound questions are not scored. */
export const hasSound = (l: string) => asset(`phonemes/${segSound(l)}.mp3`).then((f) => !!f)
/** Isolated sound of a letter or grapheme (qu) from /audio/phonemes/<sound id>.mp3 (c and k share k.mp3). Never
 *  synthesised from a spelling ("sssss" comes out as "ess ess ess"): without a clip, the key word ("sun") is played as a
 *  demonstration and the result is 'failed'. */
export async function sayLetterSound(l: string, withWord = false): Promise<PlayStatus> {
  const my = ++token; cancelTts()
  duck(true)
  const f = await asset(`phonemes/${segSound(l)}.mp3`)
  if (my !== token) return 'cancelled'
  const st: PlayStatus = f ? await playUrl(f, my) : 'failed'
  if (my !== token) return 'cancelled'
  if (st === 'failed' || (withWord && st === 'ended')) { if (st === 'ended') await wait(350); await enPart(LETTERS[l[0]].word, my) }
  if (my === token) duck(false)
  return my === token ? st : 'cancelled'
}
/** Segmented blending: each sound with a pause (onStep lights segment i of segments(word): quiz = qu|i|z), the sounds
 *  again closer together, then the natural whole word. A segment without a recorded sound is only lit (no spelled-out
 *  TTS), and the closer pass is skipped. */
export async function blendWord(word: string, onStep: (i: number) => void) {
  const my = ++token; cancelTts()
  duck(true)
  const segs = segments(word)
  const clips = await Promise.all(segs.map((g) => asset(`phonemes/${segSound(g)}.mp3`)))
  for (const gap of [300, 60]) {
    for (let i = 0; i < segs.length; i++) {
      if (my !== token) return
      onStep(i)
      const f = clips[i]
      if (!f || (await playUrl(f, my)) === 'failed') await wait(450)
      await wait(gap)
    }
    if (!clips.every(Boolean)) break // the closer pass only makes sense with every sound recorded
  }
  if (my !== token) return
  onStep(-1); await wait(150)
  await enPart(word, my)
  if (my === token) duck(false)
}
export const waitMs = wait
// spoken game instructions: once per game per app launch (the speaker button still repeats the prompt)
const introsHeard = new Set<string>()
export const firstIntro = (game: string) => (introsHeard.has(game) ? false : (introsHeard.add(game), true))

// ---------- WebAudio (sfx + music) ----------
let ac: AudioContext | null = null
let musicGain: GainNode | null = null
let ducked = false
function ctx() {
  if (!ac) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (C) ac = new C() }
  // iOS leaves the context 'interrupted' after a call, lock screen or app switch
  if (ac && ac.state !== 'running' && enabled) ac.resume().catch(() => { /* needs a tap */ })
  return ac
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden && ac) ctx() })
const baseMusic = () => vol.music * 0.12 * (ducked ? 0.25 : 1)
function duck(on: boolean) { ducked = on; if (musicGain && ac) musicGain.gain.setTargetAtTime(baseMusic(), ac.currentTime, 0.15) }
function tone(freq: number, t0: number, dur: number, type: OscillatorType, gain: number, dest?: AudioNode) {
  const a = ctx(); if (!a) return
  const o = a.createOscillator(), g = a.createGain()
  o.type = type; o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g); g.connect(dest || a.destination); try { o.start(t0); o.stop(t0 + dur + 0.05) } catch { /* context not running yet */ }
}
export type Sfx = 'tap' | 'good' | 'coin' | 'pop' | 'cheer' | 'whoosh' | 'oops' | 'munch' | 'splash' | 'buy' | 'sparkle'
export function sfx(name: Sfx) {
  const a = ctx(); if (!a || !enabled || vol.sfx <= 0) return
  const t = a.currentTime, v = vol.sfx * 0.25
  const seq = (notes: number[], step: number, type: OscillatorType = 'sine', dur = 0.18) => notes.forEach((n, i) => tone(n, t + i * step, dur, type, v))
  switch (name) {
    case 'tap': tone(520, t, 0.08, 'sine', v); break
    case 'good': seq([523, 659, 784], 0.09); break
    case 'coin': seq([988, 1319], 0.08, 'triangle', 0.2); break
    case 'pop': tone(700, t, 0.07, 'sine', v); tone(1000, t + 0.03, 0.07, 'sine', v * 0.7); break
    case 'cheer': seq([523, 659, 784, 1047, 1319], 0.08, 'triangle', 0.25); break
    case 'whoosh': tone(300, t, 0.2, 'sine', v * 0.5); tone(450, t + 0.08, 0.2, 'sine', v * 0.4); break
    case 'oops': seq([392, 349], 0.12, 'sine', 0.22); break // soft, descending but gentle
    case 'munch': tone(220, t, 0.06, 'triangle', v); tone(200, t + 0.1, 0.06, 'triangle', v); break
    case 'splash': tone(400, t, 0.12, 'sine', v * 0.5); tone(600, t + 0.05, 0.12, 'sine', v * 0.4); break
    case 'buy': seq([784, 988, 1175], 0.07, 'triangle'); break
    case 'sparkle': seq([1319, 1568, 1976, 2349], 0.06, 'sine', 0.2); break
  }
}
let musicTimer: number | undefined
function startMusic() {
  const a = ctx(); if (!a || musicGain) return
  musicGain = a.createGain(); musicGain.gain.value = baseMusic(); musicGain.connect(a.destination)
  const scale = [262, 294, 330, 392, 440, 523, 587]
  let i = 0
  const step = () => {
    if (!ac || !musicGain) return
    if (vol.music > 0 && enabled && !document.hidden) {
      const t = ac.currentTime
      tone(scale[(i * 3 + (i >> 2)) % scale.length] , t, 1.4, 'sine', 0.5, musicGain)
      if (i % 4 === 0) tone(scale[(i / 4) % 3] / 2, t, 2.4, 'triangle', 0.4, musicGain)
    }
    i++
  }
  step(); musicTimer = window.setInterval(step, 1100)
}
export function stopMusicForTests() { if (musicTimer) clearInterval(musicTimer) }

// ---------- optional microphone: records locally, plays back locally, never uploaded or analysed ----------
export type RecResult = 'played' | 'denied' | 'failed' | 'cancelled'
/** Record up to `maxMs` (or until `stop` fires), then play it back once. Nothing leaves the device and nothing is judged.
 *  `cancel` (skip, leaving the step) ends everything at once, also while the permission prompt is still open.
 *  The microphone track is always released and the recording URL revoked, whatever happens. */
export async function recordAndPlayback(o: { maxMs: number; cancel: AbortSignal; stop: AbortSignal; onRecording?: () => void }): Promise<RecResult> {
  let stream: MediaStream | null = null, url = '', au: HTMLAudioElement | null = null
  const aborted = (sig: AbortSignal) => new Promise<void>((r) => (sig.aborted ? r() : sig.addEventListener('abort', () => r(), { once: true })))
  try {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }) }
    catch (e) { return o.cancel.aborted ? 'cancelled' : (e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'failed' }
    if (o.cancel.aborted) return 'cancelled' // the child skipped while the permission prompt was open
    const rec = new MediaRecorder(stream); const chunks: BlobPart[] = []
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
    const stopped = new Promise<void>((r) => { rec.onstop = () => r(); rec.onerror = () => r() })
    rec.start(); o.onRecording?.()
    await Promise.race([wait(o.maxMs), aborted(o.stop), aborted(o.cancel)])
    if (rec.state !== 'inactive') rec.stop()
    await Promise.race([stopped, wait(1500)])
    stream.getTracks().forEach((t) => t.stop()); stream = null
    if (o.cancel.aborted) return 'cancelled'
    if (!chunks.length) return 'failed'
    url = URL.createObjectURL(new Blob(chunks)); au = new Audio(url); au.volume = Math.min(1, vol.narr || 1)
    const a = au
    const played = new Promise<RecResult>((r) => { a.onended = () => r('played'); a.onerror = () => r('failed'); a.play().catch(() => r('failed')) })
    return await Promise.race([played, aborted(o.cancel).then((): RecResult => 'cancelled'), wait(o.maxMs + 4000).then((): RecResult => 'failed')])
  } catch { return o.cancel.aborted ? 'cancelled' : 'failed' }
  finally {
    stream?.getTracks().forEach((t) => t.stop())
    if (au) { au.pause(); au.removeAttribute('src') }
    if (url) URL.revokeObjectURL(url)
  }
}
