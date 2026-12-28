/** Small game sounds made on the spot with Web Audio: no files to download. They start after the first touch. */
type SoundName = "pick" | "drop" | "snap" | "catch" | "golden" | "bad" | "level" | "win" | "lose";

type Note = [freq: number, start: number, duration: number, type?: OscillatorType, gain?: number, toFreq?: number];

const SOUNDS: Record<SoundName, Note[]> = {
  pick: [[420, 0, 0.07, "sine", 0.14, 620]],
  drop: [[300, 0, 0.09, "sine", 0.12, 200]],
  snap: [[660, 0, 0.07, "triangle", 0.18], [990, 0.06, 0.14, "triangle", 0.16]],
  catch: [[720, 0, 0.09, "sine", 0.16, 1080]],
  golden: [[784, 0, 0.08, "triangle", 0.15], [988, 0.07, 0.08, "triangle", 0.15], [1319, 0.14, 0.22, "triangle", 0.15]],
  bad: [[220, 0, 0.22, "triangle", 0.2, 110]],
  level: [[523, 0, 0.1], [659, 0.09, 0.1], [784, 0.18, 0.2]],
  win: [[523, 0, 0.13], [659, 0.12, 0.13], [784, 0.24, 0.13], [1047, 0.36, 0.5]],
  lose: [[392, 0, 0.18, "sine", 0.14], [330, 0.17, 0.18, "sine", 0.14], [262, 0.34, 0.35, "sine", 0.14]],
};

const STORAGE_KEY = "jogos-som";

class Sfx {
  private ctx: AudioContext | null = null;
  enabled = readPreference();

  setEnabled(on: boolean) {
    this.enabled = on;
    try {
      localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
    } catch {
      // no storage: the choice lasts until the app closes
    }
  }

  /** Call inside a touch or click: browsers only allow sound after one. */
  unlock() {
    try {
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  play(name: SoundName) {
    const ctx = this.ctx;
    if (!this.enabled || !ctx) return;
    const t0 = ctx.currentTime + 0.01;
    for (const [freq, start, duration, type = "sine", gain = 0.14, toFreq] of SOUNDS[name]) {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0 + start);
      if (toFreq) osc.frequency.exponentialRampToValueAtTime(toFreq, t0 + start + duration);
      amp.gain.setValueAtTime(0.0001, t0 + start);
      amp.gain.exponentialRampToValueAtTime(gain, t0 + start + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + start + duration);
      osc.connect(amp).connect(ctx.destination);
      osc.start(t0 + start);
      osc.stop(t0 + start + duration + 0.03);
    }
  }
}

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    return true;
  }
}

export const sfx = new Sfx();
