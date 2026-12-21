// Each tap specifies its start and decay in seconds, pitch in Hz, and level.
// The quieter second tap gives opening and closing gestures opposite contours.
const cues = {
  tap:       [[0, 415, 0.068, 0.112]],
  tick:      [[0, 740, 0.046, 0.066]],
  home:      [[0, 330, 0.126, 0.106], [0.011, 494, 0.090, 0.042]],
  expand:    [[0, 440, 0.075, 0.085], [0.036, 587, 0.094, 0.070]],
  collapse:  [[0, 523, 0.058, 0.069], [0.030, 392, 0.080, 0.078]],
  preview:   [[0, 370, 0.110, 0.084], [0.040, 554, 0.150, 0.062]],
  silk:      [[0, 880, 0.092, 0.036]],
  swing:     [[0, 620, 0.055, 0.062], [0.045, 930, 0.085, 0.044]],
  confirm:   [[0, 523, 0.120, 0.074], [0.070, 784, 0.180, 0.060]],
  signature: [[0, 494, 0.045, 0.045], [1.55, 659, 0.064, 0.042]],
};

const muteKey = "seavik_sound_muted";
const buffers = new Map();
let context;
let current;
let speech;
let muted = false;

export function isSoundEnabled() {
  if (typeof window === "undefined") return true;
  try {
    muted = window.localStorage.getItem(muteKey) === "true";
  } catch {
    // Keep the in-memory preference when storage is unavailable.
  }
  return !muted;
}

function fadeOut() {
  if (!current) return;
  const { gain, source } = current;
  const now = context.currentTime;
  gain.gain.setTargetAtTime(0, now, 0.004);
  source.stop(now + 0.025);
  current = null;
}

export function setSoundEnabled(enabled) {
  if (typeof window === "undefined") return;
  muted = !enabled;
  try {
    window.localStorage.setItem(muteKey, String(muted));
  } catch {}
  if (muted) {
    fadeOut();
    if (speech) {
      const currentVoice = speech;
      window.speechSynthesis.cancel();
      currentVoice.onend?.();
    }
  }
}

function addTap(samples, rate, [start, pitch, duration, level]) {
  const offset = Math.round(start * rate);
  const count = Math.floor(duration * rate);
  for (let i = 0; i < count; i++) {
    const t = i / rate;
    const u = i / count;
    // A brief pitch bend and faster-decaying overtones soften the attack.
    const phase = 2 * Math.PI * pitch * (t + 0.0012 * (1 - Math.exp(-t / 0.006)));
    const body = Math.sin(phase) + 0.33 * Math.sin(2.64 * phase) * Math.exp(-9 * u)
      + 0.14 * Math.sin(4.13 * phase) * Math.exp(-16 * u);
    const envelope = Math.min(1, t / 0.002, (count - 1 - i) / (rate * 0.005)) * Math.exp(-5.5 * u);
    samples[offset + i] += level * envelope * body;
  }
}

// Filtered noise follows the changing pressure of a stroke, with silence at both ends.
function addStroke(samples, rate, start, duration, level) {
  const offset = Math.round(rate * start);
  const count = Math.floor(rate * duration);
  let seed = 37, low = 0, high = 0;
  for (let i = 0; i < count; i++) {
    const u = i / count;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += 0.12 * (noise - low);
    high += 0.49 * (noise - high);
    samples[offset + i] += level * (high - low) * Math.sin(Math.PI * u) ** 2;
  }
}

function bufferFor(name) {
  if (buffers.has(name)) return buffers.get(name);
  const taps = cues[name];
  const duration = Math.max(
    name === "swing" ? 0.35 : 0,
    ...taps.map(([start, , length]) => start + length),
  );
  const rate = 24000;
  const buffer = context.createBuffer(1, Math.ceil(rate * duration) + 1, rate);
  const samples = buffer.getChannelData(0);
  for (const tap of taps) addTap(samples, rate, tap);
  if (name === "signature") {
    // Monogram curves, underline and final tap follow the three autograph paths.
    addStroke(samples, rate, 0.02, 0.43, 0.033);
    addStroke(samples, rate, 0.31, 0.47, 0.029);
    addStroke(samples, rate, 0.66, 0.42, 0.032);
    addStroke(samples, rate, 1.12, 0.38, 0.038);
  } else if (name === "preview") {
    addStroke(samples, rate, 0, 0.135, 0.022);
  } else if (name === "swing") {
    // Crisp subtle silk snap followed by a soft aerodynamic swoosh
    addStroke(samples, rate, 0.015, 0.09, 0.038);
    addStroke(samples, rate, 0.09, 0.24, 0.024);
  }
  buffers.set(name, buffer);
  return buffer;
}

function play(name) {
  if (typeof window === "undefined" || !isSoundEnabled() || document.hidden || speech) return;
  try {
    // Create audio only after an interaction, never during page load.
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!context || context.state === "closed") context = new AudioContext();
    if (context.state !== "running") context.resume().catch(() => {});

    const now = context.currentTime;
    if (current && now - current.start < 0.04) return;
    fadeOut();
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = bufferFor(name);
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (current?.source === source) current = null;
    };
    source.start();
    current = { source, gain, start: now };
  } catch {
    // Audio restrictions should never block an interaction.
  }
}

export const playSoftClick = () => play("tap");
export const playTickClick = () => play("tick");
export const playHomeSound = () => play("home");
export const playExpandSound = () => play("expand");
export const playCollapseSound = () => play("collapse");
export const playPreviewSound = () => play("preview");
export const playSilkCatch = () => play("silk");
export const playSwingSound = () => play("swing");
export const playConfirmation = () => play("confirm");
export const playSignatureSound = () => play("signature");

export function playNamePronunciation(onEnd) {
  if (typeof window === "undefined" || !isSoundEnabled() || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  try {
    fadeOut();
    if (speech) window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance("Mao Seavik");
    voice.lang = "en-US";
    voice.rate = 0.94;
    voice.volume = 0.72;
    const finish = () => {
      clearTimeout(timeout);
      if (speech !== voice) return;
      speech = null;
      onEnd?.();
    };
    // Some systems never report completion if a voice is unavailable.
    const timeout = setTimeout(finish, 5000);
    voice.onend = voice.onerror = finish;
    speech = voice;
    window.speechSynthesis.speak(voice);
  } catch {
    speech = null;
    onEnd?.();
  }
}
