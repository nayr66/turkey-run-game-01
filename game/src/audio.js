// Tiny WebAudio sound effects for Gobble & Go: every sound is synthesized,
// so the game needs no audio files and works fully offline.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function blip(freq, dur, type = "square", gain = 0.05, slideTo = null) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === "suspended") ac.resume();
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export function sfxJump() {
  blip(320, 0.16, "square", 0.045, 620);
}

export function sfxFlap() {
  blip(210, 0.08, "triangle", 0.03, 300);
}

export function sfxCorn() {
  blip(880, 0.07, "sine", 0.05);
  setTimeout(() => blip(1320, 0.09, "sine", 0.05), 55);
}

export function sfxHit() {
  blip(160, 0.22, "sawtooth", 0.06, 70);
}

export function sfxGobble() {
  // A wobbly two-note gobble: the turkey's alarm call.
  blip(420, 0.09, "square", 0.05, 300);
  setTimeout(() => blip(460, 0.09, "square", 0.05, 310), 95);
  setTimeout(() => blip(500, 0.12, "square", 0.05, 280), 190);
}

export function sfxCloseOne() {
  blip(660, 0.08, "triangle", 0.05, 990);
}

export function sfxFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.16, "triangle", 0.055), i * 110));
}

export function sfxCaught() {
  [392, 330, 262, 196].forEach((f, i) => setTimeout(() => blip(f, 0.18, "sawtooth", 0.05), i * 130));
}
