// Original two-voice miniature scores. Pitches are semitones above C3.
// No samples, network requests or audio context until the listener opts in.
export const songs = ["沿湖慢车", "趁灯还亮着", "猫的二重奏"] as const;
const scores = [
  {
    pulse: 0.39,
    bass: [0, -3, 5, 7, 0, -5, 5, 7],
    tune: [
      16, 19, 26, -1, 24, 19, 14, -1, 16, -1, 21, 19, 16, 12, -1, -1, 17, 21, 24, 26, 28, -1, 26,
      24, 19, 14, 16, 19, -1, -1, 14, -1, 16, 19, 26, -1, 28, 31, 26, -1, 24, -1, 19, 16, 14, 12,
      -1, -1, 17, 21, 28, -1, 26, 24, 21, 17, 19, 14, 23, -1, 24, -1, -1, -1,
    ],
  },
  {
    pulse: 0.29,
    bass: [-3, 2, 4, -3, 5, 2, 4, 4],
    tune: [
      21, -1, 24, 28, 26, 24, 21, 19, 17, 21, -1, 24, 26, -1, 21, -1, 16, 20, 23, -1, 28, 26, 23,
      20, 21, -1, -1, 16, 12, 16, 19, -1, 17, 21, 24, 28, -1, 24, 29, -1, 26, 21, 17, 21, 26, -1,
      24, 21, 20, -1, 23, 26, 28, 32, 28, -1, 23, 20, 16, -1, 21, -1, -1, -1,
    ],
  },
  {
    pulse: 0.335,
    bass: [5, 2, -2, 0, 5, 7, 0, 5],
    tune: [
      17, 21, 24, -1, 26, 24, 21, -1, 14, 17, 21, -1, 24, 21, 17, 16, 14, -1, 17, 21, 22, -1, 26,
      24, 19, 16, -1, 19, 24, 26, 28, -1, 29, 28, 26, -1, 24, 21, 17, -1, 19, 23, 26, 28, 31, -1,
      29, 26, 28, 24, 19, -1, 21, 19, 16, 12, 17, -1, 24, -1, 21, 17, -1, -1,
    ],
  },
];
export type SoundMode = "off" | "fx" | "all";
export type Sound = { mode: SoundMode; song: number; volume: number };
export const defaultSound: Sound = { mode: "all", song: 0, volume: 45 };
let preferences = defaultSound;
let audio: AudioContext | undefined, master: GainNode | undefined, music: GainNode | undefined;
let unavailable = false;
const listeners = new Set<() => void>();
export function subscribePlayback(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}
export function playbackState() {
  if (!window.AudioContext || unavailable) return "unavailable";
  return audio?.state === "running" ? "running" : "waiting";
}
function stateChanged() {
  if (audio?.state === "running") start();
  else if (music) halt();
  listeners.forEach((notify) => notify());
}
let timer = 0,
  next = 0,
  beat = 0;
let wind: AudioBufferSourceNode | undefined;
let outdoors = false;
function note(
  pitch: number,
  at: number,
  length: number,
  gain: number,
  wave: OscillatorType = "triangle",
  bus = master,
  bend = 0,
) {
  if (!audio || !bus) return;
  const osc = audio.createOscillator(),
    env = audio.createGain();
  osc.type = wave;
  const freq = 130.813 * 2 ** (pitch / 12);
  osc.frequency.setValueAtTime(freq, at);
  if (bend) osc.frequency.exponentialRampToValueAtTime(freq * 2 ** (bend / 12), at + length);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + Math.min(0.015, length / 5));
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(bus);
  osc.start(at);
  osc.stop(at + length + 0.005);
}
function schedule() {
  if (!audio || !music || audio.state !== "running") return;
  const part = scores[preferences.song];
  const now = audio.currentTime;
  if (next < now) next = now + 0.04;
  while (next < now + 0.64) {
    const i = beat % 64,
      pitch = part.tune[i],
      root = part.bass[Math.floor(i / 8)];
    if (i % 4 === 0) note(root + (i % 8 ? 7 : 0), next, part.pulse * 4, 0.105, "triangle", music);
    if (i % 2 === 1) note(root + [12, 19, 24, 19][i % 8 >> 1], next, 0.51, 0.028, "sine", music);
    if (pitch >= 0) {
      if (preferences.song === 2 && i % 2 === 0) {
        note(pitch - 12, next + part.pulse, 0.38, 0.037, "sine", music, 2);
        note(root - 9, next + 0.03, 0.15, 0.018, "triangle", music, -4);
      }
      note(pitch, next, part.pulse * 1.8, 0.044, "triangle", music);
      note(pitch + 12, next, 0.18, 0.008, "square", music);
      note(pitch, next + part.pulse * 1.5, 0.45, 0.014, "sine", music);
    }
    next += part.pulse;
    beat++;
  }
}
function halt() {
  clearInterval(timer);
  timer = 0;
  wind?.stop();
  wind = undefined;
  if (music && audio) {
    const old = music;
    old.gain.setTargetAtTime(0, audio.currentTime, 0.018);
    setTimeout(() => old.disconnect(), 110);
    music = undefined;
  }
}
// A document navigation rebuilds Web Audio. Continue on the same measure.
const measureKey = "nineu.measure.v1";
function start() {
  if (
    audio?.state !== "running" ||
    !master ||
    music ||
    preferences.mode !== "all" ||
    !preferences.volume ||
    document.hidden
  )
    return;
  music = audio.createGain();
  music.connect(master);
  if (outdoors) {
    const buffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() - 0.5) * 0.065;
    wind = audio.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 610;
    wind.connect(filter).connect(music);
    wind.start();
  }
  next = audio.currentTime + 0.06;
  schedule();
  timer = window.setInterval(schedule, 235);
}
// Try on entry, then retry on a gesture if the browser kept the context suspended.
export function listen() {
  if (document.hidden || preferences.mode === "off" || !preferences.volume || !window.AudioContext)
    return;
  if (!audio) {
    try {
      audio = new AudioContext();
      unavailable = false;
      audio.onstatechange = stateChanged;
    } catch {
      unavailable = true;
      stateChanged();
      return;
    }
    try {
      const [song, position] = JSON.parse(sessionStorage.getItem(measureKey) ?? "[]");
      if (song === preferences.song && Number.isInteger(position) && position >= 0 && position < 64)
        beat = position;
    } catch {}
    master = audio.createGain();
    master.gain.value = preferences.volume / 50;
    master.connect(audio.destination);
    stateChanged();
  }
  if (audio.state !== "running") void audio.resume().catch(() => {});
  start();
}
export function configure(sound: Sound, night: boolean) {
  if (
    !sound.volume ||
    preferences.mode !== sound.mode ||
    preferences.song !== sound.song ||
    night !== outdoors
  )
    halt();
  if (preferences.song !== sound.song) beat = 0;
  preferences = sound;
  outdoors = night;
  if (audio && master) {
    master.gain.setTargetAtTime(
      sound.mode === "off" ? 0 : sound.volume / 50,
      audio.currentTime,
      0.012,
    );
    if (sound.mode === "off" || !sound.volume) void audio.suspend().catch(() => {});
    else start();
  }
}
export function quiet() {
  if (audio && music) {
    const ahead = Math.max(
      0,
      Math.floor((next - audio.currentTime) / scores[preferences.song].pulse),
    );
    beat = (beat - ahead + 64) % 64;
    try {
      sessionStorage.setItem(measureKey, JSON.stringify([preferences.song, beat]));
    } catch {}
  }
  halt();
  if (audio) void audio.suspend().catch(() => {});
}
export function cue(
  name:
    | "tick"
    | "press"
    | "side"
    | "purr"
    | "wire"
    | "ring"
    | "found"
    | "jump"
    | "fault"
    | "spool"
    | "finish",
) {
  if (
    audio?.state !== "running" ||
    preferences.mode === "off" ||
    !preferences.volume ||
    document.hidden
  )
    return;
  const now = audio.currentTime;
  const play = (
    pitches: number[],
    speed: number,
    duration: number,
    level = 0.08,
    wave: OscillatorType = "triangle",
    bend = 0,
  ) => pitches.forEach((p, i) => note(p, now + i * speed, duration, level, wave, master, bend));
  switch (name) {
    case "tick":
      play([23], 0, 0.07, 0.04, "square", -3);
      break;
    case "press":
      play([7, 12], 0.028, 0.065, 0.065, "triangle", -5);
      break;
    case "side":
      play([28, 23, 17, 11, 5], 0.032, 0.096, 0.034, "sawtooth", -11);
      break;
    case "purr":
      play([18, 22], 0.105, 0.21, 0.095, "triangle", -6);
      break;
    case "wire":
      play([7, 19], 0.05, 0.115, 0.038, "square");
      break;
    case "ring":
      play([26, 31, 26, 31, 26, 31], 0.068, 0.134, 0.052, "square");
      break;
    case "found":
      play([16, 23, 28, 31], 0.064, 0.31);
      break;
    case "jump":
      play([12], 0, 0.09, 0.043, "square", 6);
      break;
    case "fault":
      play([5, 4, -2], 0.055, 0.16, 0.04, "sawtooth", -7);
      break;
    case "spool":
      play([2, -3, 2, -3], 0.056, 0.052, 0.04, "square", -9);
      break;
    case "finish":
      play([12, 16, 19, 26, 24, 31, 28], 0.102, 0.56, 0.115);
      break;
  }
}
