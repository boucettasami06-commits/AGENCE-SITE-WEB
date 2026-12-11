/** Bruitages du film de la page d'accueil, fabriqués à la volée (aucun fichier son, aucune voix). */

export type Sfx = "tick" | "click" | "pop" | "whoosh" | "stamp" | "chime" | "rise";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

/** À appeler depuis un clic : les navigateurs n'autorisent le son qu'après un geste. */
export function enableSound() {
  if (typeof window === "undefined") return false;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return false;
  ctx ??= new AC();
  if (!master) {
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  void ctx.resume();
  return true;
}

export function disableSound() {
  void ctx?.suspend();
}

function tone(type: OscillatorType, from: number, to: number, dur: number, vol: number, delay = 0) {
  if (!ctx || !master) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, from: number, to: number, q = 1.2) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export function play(name: Sfx) {
  if (!ctx || ctx.state !== "running") return;
  switch (name) {
    case "tick":
      noise(0.03, 0.12, 3200 + Math.random() * 900, 2400, 3);
      break;
    case "click":
      noise(0.035, 0.22, 2600, 1200, 2);
      tone("sine", 760, 320, 0.06, 0.12);
      break;
    case "pop":
      tone("sine", 420 + Math.random() * 60, 900, 0.1, 0.14);
      break;
    case "whoosh":
      noise(0.42, 0.16, 280, 2600, 0.9);
      break;
    case "stamp":
      tone("sine", 150, 52, 0.2, 0.5);
      noise(0.07, 0.25, 900, 300, 1);
      break;
    case "rise":
      tone("triangle", 392, 784, 0.32, 0.1);
      break;
    case "chime":
      tone("sine", 880, 880, 0.55, 0.11);
      tone("sine", 1318.5, 1318.5, 0.6, 0.09, 0.09);
      tone("sine", 1760, 1760, 0.7, 0.05, 0.18);
      break;
  }
}
