// Tiny synthesized sound effects (no audio files). Starts after the first tap.
let ctx = null, master = null, amb = null;
const prefs = (() => { try { return JSON.parse(localStorage.getItem('kapi_prefs') || '{}'); } catch (e) { return {}; } })();
export const settings = { sound: prefs.sound ?? true, big: prefs.big ?? false };
export function saveSettings() { try { localStorage.setItem('kapi_prefs', JSON.stringify(settings)); } catch (e) { } applyText(); if (master) master.gain.value = settings.sound ? 0.5 : 0; musicVol(); }
export function applyText() { document.documentElement.classList.toggle('bigtext', !!settings.big); }
applyText();

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = ctx.createGain(); master.gain.value = settings.sound ? 0.5 : 0; master.connect(ctx.destination);
  ambience();
  if (want && !cur) music(want.name, want.o);   /* a track asked for before the first tap starts now */
}
function tone(f, d = 0.08, type = 'sine', v = 0.15, when = 0, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.1, v = 0.08, when = 0, f0 = 1200, f1 = 0, q = 1, type = 'bandpass') {
  if (!ctx) return;
  const t = ctx.currentTime + when, len = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, len, ctx.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = b; const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + d + 0.02);
}
// a voiced syllable: oscillator through a vowel filter, with pitch glide and a little vibrato
function syl(f, d, { type = 'sawtooth', v = 0.06, slide = 1, formant = 900, q = 3, vib = 0, when = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + when, o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib; lg.gain.value = f * 0.04; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.02); }
  fl.type = 'bandpass'; fl.frequency.value = formant; fl.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
}
const rnd = (a, b) => a + Math.random() * (b - a);
// character voices, one syllable per call (called while dialogue types out)
const VOICE = {
  // capybara: soft squeaky whistle-chirps and a little purr
  capy: p => { if (Math.random() < 0.25) syl(110 * p, 0.12, { type: 'triangle', v: 0.100, formant: 400, q: 1, vib: 28 }); else syl(rnd(620, 820) * p, rnd(0.06, 0.1), { type: 'sine', v: 0.140, slide: rnd(1.15, 1.4), formant: 1500, q: 0.8 }); },
  // monkey: "hoo / ha" hoots that bend upward
  monkey: p => { const hoo = Math.random() < 0.6; syl(rnd(260, 340) * p, rnd(0.1, 0.15), { type: 'sawtooth', v: 0.140, slide: hoo ? 1.5 : 0.8, formant: hoo ? 500 : 1000, q: 4 }); },
  // robot: quantized square chirps
  robot: p => { const f = [523, 659, 784, 1047][Math.floor(Math.random() * 4)] * p * 0.7; tone(f, 0.045, 'square', 0.07); tone(f * 1.5, 0.03, 'square', 0.03, 0.04); },
  // bunny: tiny high squeaks
  bunny: p => syl(rnd(1100, 1400) * p * 0.8, 0.05, { type: 'sine', v: 0.120, slide: 0.75, formant: 2200, q: 0.7 }),
  narr: () => tone(rnd(480, 540), 0.035, 'triangle', 0.07),
};
export const sfx = {
  blip: (pitch = 1) => VOICE.capy(pitch),
  /* 28 Nov: a desk phone ring (two short trills); ringing(true/false) keeps it going */
  ring: () => { for (let b = 0; b < 2; b++) for (let i = 0; i < 10; i++) { tone(i % 2 ? 480 : 440, 0.045, 'square', 0.14, b * 0.55 + i * 0.04); tone(i % 2 ? 960 : 880, 0.045, 'sine', 0.09, b * 0.55 + i * 0.04); } },
  voice: (kind = 'capy', pitch = 1) => (VOICE[kind] || VOICE.capy)(pitch),
  click: () => { noise(0.04, 0.12, 0, 2400, 0, 6); tone(1200, 0.03, 'sine', 0.04); },
  pop: () => { tone(520, 0.12, 'sine', 0.13, 0, 2.2); tone(1040, 0.06, 'sine', 0.04, 0.05); },
  good: () => { [784, 988, 1175, 1568].forEach((f, i) => { tone(f, 0.25, 'triangle', 0.09, i * 0.07); tone(f * 2, 0.18, 'sine', 0.025, i * 0.07 + 0.01); }); noise(0.4, 0.03, 0.2, 6000, 9000, 2, 'highpass'); },
  bad: () => { tone(330, 0.22, 'sine', 0.13, 0, 0.6); tone(220, 0.3, 'triangle', 0.08, 0.12, 0.7); },
  whoosh: () => noise(0.35, 0.12, 0, 300, 3000, 1.5),
  type: () => noise(0.025, 0.05, 0, 3000, 0, 4),
  step: () => noise(0.05, 0.05, 0, 500, 0, 2, 'lowpass'),
  boom: () => { noise(0.9, 0.35, 0, 600, 40, 1, 'lowpass'); tone(70, 0.8, 'sine', 0.3, 0, 0.45); tone(48, 0.9, 'triangle', 0.2, 0.05, 0.6); },   /* 28 Nov: the superhero landing */
  hit: () => { noise(0.18, 0.2, 0, 900, 120, 1, 'lowpass'); tone(160, 0.2, 'sine', 0.15, 0, 0.5); },
  lose: () => [523, 494, 466, 392].forEach((f, i) => tone(f, 0.45, 'triangle', 0.08, i * 0.28, 0.98)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.11)),
  // a low, uneasy sting for a cliffhanger: two beating bass notes, a rumble, then two dissonant stabs
  suspense: () => { tone(55, 4.5, 'triangle', 0.16); tone(58, 4.5, 'triangle', 0.12); noise(3.5, 0.06, 0, 160, 60, 1, 'lowpass'); [0.9, 1.9].forEach((w, i) => { tone(233 - i * 12, 0.9, 'sawtooth', 0.05, w, 0.97); tone(247 - i * 12, 0.9, 'sawtooth', 0.05, w, 0.97); }); tone(110, 2.2, 'sine', 0.1, 2.6, 0.5); },
};
// quiet room tone: soft filtered noise + a very gentle chord now and then
function ambience() {
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
  amb = ctx.createGain(); amb.gain.value = 0.05; src.connect(f); f.connect(amb); amb.connect(master); src.start();
  // calm: slow pentatonic music box. tense (Game 3): low pulse + minor stabs that speed up a little.
  const tense = /g3/.test(location.pathname);
  if (!tense) {
    const sc = [262, 294, 330, 392, 440, 523, 587]; const chords = [[131, 196], [110, 165], [147, 220], [98, 147]]; let k = 0;
    setInterval(() => { if (!settings.sound || cur) return; chords[k % 4].forEach(n => tone(n, 3.5, 'sine', 0.02)); for (let i = 0; i < 4; i++) tone(sc[(k * 2 + i * 3) % 7] * (Math.random() < 0.3 ? 2 : 1), 1.4, 'triangle', 0.012, 0.6 + i * 0.9); k++; }, 4200);
    return;
  }
  amb.gain.value = 0.03; let b = 0;
  const bass = [110, 110, 103.8, 98];
  setInterval(() => { if (!settings.sound || cur) return; const n = bass[Math.floor(b / 8) % 4]; tone(n, 0.18, 'sawtooth', 0.035); if (b % 2) tone(n * 2, 0.08, 'square', 0.012); if (b % 8 === 0) [220, 261.6, 311.1].forEach((f, i) => tone(f * (b % 16 ? 1 : 1.06), 0.5, 'triangle', 0.014, i * 0.04)); b++; }, 260);
}

/* ---------- 28 Nov: real music tracks (assets/music/*.mp3) ----------
   music('village')          loops a track, cross-fading from the one before (the built-in tune goes quiet)
   music(null)               fades the track out (the built-in tune comes back)
   sting('critical_attack')  plays a short one-off over everything, and dips the track under it
   A missing file just stays quiet. Volume follows the sound setting. */
/* 28 Nov: each page warms up its own tracks so they start without a delay */
const CACHE = {};
export function preloadMusic(names) { names.forEach(n => { if (!CACHE[n]) { const a = new Audio(base + n + '.mp3'); a.preload = 'auto'; a.load(); CACHE[n] = a; } }); }
sfx.preloadMusic = preloadMusic;
let cur = null, want = null; const VOL = 0.38, base = 'assets/music/';
const TRACK_VOL = { suit: 0.16, flying: 0.16, rain: 0.4, bank: 0.32, inside_the_booth: 0.32, livestream: 0.45 };
function musicVol() { if (cur) cur.a.volume = settings.sound ? cur.v : 0; }
function fade(a, to, ms, done) { const from = a.volume, t0 = performance.now(); const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) requestAnimationFrame(step); else done && done(); }; step(); }
export function music(name, o = {}) {
  if (cur && cur.name === name) return;
  want = name ? { name, o } : null;
  const old = cur; cur = null;
  if (old) fade(old.a, 0, o.fadeOut ?? 900, () => { old.a.pause(); });
  if (!name) { if (amb) amb.gain.value = 0.05; return; }
  const a = CACHE[name] || new Audio(base + name + '.mp3'); delete CACHE[name]; a.currentTime = 0; a.loop = o.loop ?? true; a.volume = 0; a.preload = 'auto';
  const v = (o.vol ?? TRACK_VOL[name] ?? VOL); cur = { name, a, v };
  if (amb) amb.gain.value = 0;
  a.onerror = () => { if (cur && cur.a === a) { cur = null; if (amb) amb.gain.value = 0.05; } };
  a.onended = () => { if (cur && cur.a === a) { cur = null; if (amb) amb.gain.value = 0.05; } };
  const p = a.play(); if (p && p.catch) p.catch(() => { if (cur && cur.a === a) cur = null; });   /* before the first tap: unlock() starts it */
  fade(a, settings.sound ? v : 0, o.fadeIn ?? 350);   /* 28 Nov: quicker start */
}
export function sting(name, vol = 0.8, maxS = 0) {
  if (!settings.sound) return; const a = new Audio(base + name + '.mp3'); a.volume = vol;
  if (maxS) setTimeout(() => fade(a, 0, 300, () => { a.pause(); a.onended && a.onended(); }), maxS * 1000);
  if (cur) { const c = cur; fade(c.a, c.v * 0.25, 250); a.onended = () => { if (cur === c && settings.sound) fade(c.a, c.v, 700); }; }
  const p = a.play(); if (p && p.catch) p.catch(() => { });
}
sfx.music = music; sfx.sting = sting;
let ringT = null;
export function ringing(on) { clearInterval(ringT); ringT = null; if (cur) fade(cur.a, settings.sound ? (on ? cur.v * 0.2 : cur.v) : 0, 300); if (on) { sfx.ring(); ringT = setInterval(() => sfx.ring(), 2400); } }
sfx.ringing = ringing;
/* 28 Nov: while someone is talking (text typing out), the music dips so the voice blips are heard */
let duckN = 0;
sfx.duck = on => { if (!cur) return; duckN = on ? 1 : 0; const c = cur; fade(c.a, settings.sound ? c.v * (on ? 0.45 : 1) : 0, on ? 150 : 500); };
/* 28 Nov: footsteps. walking(dt, moving) each frame from a game loop: a soft step every 0.32 s while moving */
let stepT = 0, stepK = 0;
export function walking(dt, moving, speed = 1) { if (!moving || !ctx || !settings.sound) { stepT = 0.12; return; } stepT -= dt * speed; if (stepT > 0) return; stepT = 0.32; stepK ^= 1;
  noise(0.07, 0.11, 0, stepK ? 700 : 560, 220, 1.2, 'lowpass'); tone(stepK ? 95 : 85, 0.06, 'sine', 0.08); }
sfx.walking = walking;
