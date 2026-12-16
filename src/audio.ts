// Audio: Hebrew narration + English speech (browser speechSynthesis), optional recorded assets, synthesized SFX + gentle music.
import { LETTERS } from './data'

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

// ---------- recorded-asset support (optional files in /public/audio) ----------
const assetCache = new Map<string, Promise<string | null>>()
function asset(path: string): Promise<string | null> {
  if (!assetCache.has(path)) {
    const url = `${import.meta.env.BASE_URL}audio/${path}`
    assetCache.set(path, fetch(url, { method: 'HEAD' }).then((r) => (r.ok && (r.headers.get('content-type') || '').startsWith('audio') ? url : null)).catch(() => null))
  }
  return assetCache.get(path)!
}
export async function recordedPhonemes(): Promise<string[]> {
  const out: string[] = []
  for (const l of Object.keys(LETTERS)) if (await asset(`phonemes/${l}.mp3`)) out.push(l)
  return out
}
let current: HTMLAudioElement | null = null
function playUrl(url: string, my: number, rate = 1): Promise<void> {
  return new Promise((res) => {
    const a = new Audio(url); current = a; a.volume = Math.min(1, vol.narr); a.playbackRate = rate
    a.onended = () => res(); a.onerror = () => res()
    a.play().catch(() => res())
    const t = setInterval(() => { if (my !== token) { a.pause(); clearInterval(t); res() } }, 100)
    a.addEventListener('ended', () => clearInterval(t))
  })
}

function utter(text: string, lang: 'he-IL' | 'en-US', rate: number, my: number, pitch = 1.05): Promise<void> {
  return new Promise((res) => {
    if (!synth || !enabled || vol.narr <= 0) return res()
    const u = new SpeechSynthesisUtterance(text)
    const v = lang === 'he-IL' ? heVoice() : enVoice()
    u.lang = lang; if (v) u.voice = v
    u.rate = rate; u.pitch = pitch; u.volume = Math.min(1, vol.narr)
    let done = false
    const fin = () => { if (!done) { done = true; res() } }
    u.onend = fin; u.onerror = fin
    setTimeout(fin, 1500 + text.length * 180 / rate) // some browsers never fire 'end'
    if (my !== token) return res()
    synth.speak(u)
  })
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export function enableAudio() {
  enabled = true
  ctx()
  try { if (synth) { synth.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u) } } catch { /* ignore */ }
  startMusic()
}
export const audioEnabled = () => enabled
export function stopSpeaking() { token++; try { synth?.cancel() } catch { /* */ } current?.pause(); duck(false) }

// ---------- public speaking API ----------
export async function sayHe(text: string, opts: { caption?: boolean } = {}) {
  const my = ++token; try { synth?.cancel() } catch { /* */ }
  if (opts.caption !== false) emit('caption', text)
  duck(true)
  await utter(text, 'he-IL', 0.92, my)
  if (my === token) { duck(false); setTimeout(() => emit('caption', ''), 1200) }
}
async function enPart(text: string, my: number, slow = false) {
  if (my !== token) return
  const w = await asset(`words/${text.toLowerCase().replace(/[^a-z]+/g, '-')}.mp3`)
  if (w) return playUrl(w, my, slow ? 0.75 : 1)
  return utter(text, 'en-US', slow || vol.slow ? 0.5 : 0.85, my)
}
export async function sayEn(text: string, slow = false) {
  const my = ++token; try { synth?.cancel() } catch { /* */ }
  duck(true); await enPart(text, my, slow); if (my === token) duck(false)
}
export async function sayLetterName(l: string) {
  const my = ++token; try { synth?.cancel() } catch { /* */ }
  duck(true)
  const f = await asset(`letters/${l}.mp3`)
  if (f) await playUrl(f, my); else await utter(LETTERS[l].name, 'en-US', 0.7, my)
  if (my === token) duck(false)
}
/** Isolated phoneme. Uses a real recording when present at /audio/phonemes/<l>.mp3; otherwise a respelled TTS fallback. */
export async function sayLetterSound(l: string, withWord = false) {
  const my = ++token; try { synth?.cancel() } catch { /* */ }
  duck(true)
  const f = await asset(`phonemes/${l}.mp3`)
  if (f) await playUrl(f, my)
  else await utter(LETTERS[l].sound, 'en-US', 0.45, my, 0.9)
  if (withWord && my === token) { await wait(350); await enPart(LETTERS[l].word, my) }
  if (my === token) duck(false)
}
/** Segmented blending: sounds one by one (calls onStep for highlighting), then whole word. */
export async function blendWord(word: string, onStep: (i: number) => void) {
  const my = ++token; try { synth?.cancel() } catch { /* */ }
  duck(true)
  for (let i = 0; i < word.length; i++) {
    if (my !== token) return
    onStep(i)
    const f = await asset(`phonemes/${word[i]}.mp3`)
    if (f) await playUrl(f, my); else await utter(LETTERS[word[i]].sound, 'en-US', 0.45, my, 0.9)
    await wait(250)
  }
  onStep(-1); await wait(150)
  await enPart(word, my, true)
  if (my === token) duck(false)
}
export const waitMs = wait

// ---------- WebAudio (sfx + music) ----------
let ac: AudioContext | null = null
let musicGain: GainNode | null = null
let ducked = false
function ctx() {
  if (!ac) { const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (C) ac = new C() }
  if (ac && ac.state === 'suspended') ac.resume()
  return ac
}
const baseMusic = () => vol.music * 0.12 * (ducked ? 0.25 : 1)
function duck(on: boolean) { ducked = on; if (musicGain && ac) musicGain.gain.setTargetAtTime(baseMusic(), ac.currentTime, 0.15) }
function tone(freq: number, t0: number, dur: number, type: OscillatorType, gain: number, dest?: AudioNode) {
  const a = ctx(); if (!a) return
  const o = a.createOscillator(), g = a.createGain()
  o.type = type; o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g); g.connect(dest || a.destination); o.start(t0); o.stop(t0 + dur + 0.05)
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
export async function recordAndPlayback(ms = 2500): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const rec = new MediaRecorder(stream); const chunks: BlobPart[] = []
    rec.ondataavailable = (e) => chunks.push(e.data)
    const done = new Promise<void>((r) => (rec.onstop = () => r()))
    rec.start(); await wait(ms); rec.stop(); await done
    stream.getTracks().forEach((t) => t.stop())
    const url = URL.createObjectURL(new Blob(chunks)); const au = new Audio(url)
    await new Promise<void>((r) => { au.onended = () => r(); au.onerror = () => r(); au.play().catch(() => r()) })
    URL.revokeObjectURL(url); return true
  } catch { return false }
}
