import { midiToFrequency } from "./music-math";

export interface Adsr {
  attack: number; // s
  decay: number; // s
  sustain: number; // 0..1 of peak
  release: number; // s
}

export interface EnvelopePoint {
  time: number; // absolute, seconds
  value: number;
}

export const RHODES_ADSR: Adsr = { attack: 0.008, decay: 0.7, sustain: 0.35, release: 0.35 };

/**
 * Piecewise-linear ADSR. Returns breakpoints from `start`; the note is held for
 * `duration` seconds and then released. Linear segments make the level at release exact.
 */
export function planEnvelope(adsr: Adsr, start: number, duration: number, peak = 1): EnvelopePoint[] {
  const attackEnd = start + adsr.attack;
  const decayEnd = attackEnd + adsr.decay;
  const sus = adsr.sustain * peak;
  const end = start + Math.max(duration, adsr.attack);

  let levelAtEnd: number;
  if (end <= attackEnd) levelAtEnd = peak * ((end - start) / adsr.attack);
  else if (end < decayEnd) levelAtEnd = peak + (sus - peak) * ((end - attackEnd) / adsr.decay);
  else levelAtEnd = sus;

  const pts: EnvelopePoint[] = [{ time: start, value: 0 }];
  if (end > attackEnd) pts.push({ time: attackEnd, value: peak });
  if (end > decayEnd) pts.push({ time: decayEnd, value: sus });
  pts.push({ time: end, value: levelAtEnd });
  pts.push({ time: end + adsr.release, value: 0 });
  return pts;
}

export interface SequenceNote {
  /** MIDI pitch, or `null` for a rest. */
  midi: number | null;
  beats: number;
}

export interface ScheduledNote {
  midi: number;
  start: number; // seconds from sequence start
  duration: number; // seconds
}

/** Lay notes back to back at `bpm`. Sounding length is slightly shorter than the slot (legato gap). */
export function planSequence(notes: SequenceNote[], bpm: number, articulation = 0.92): ScheduledNote[] {
  const beat = 60 / bpm;
  let t = 0;
  const out: ScheduledNote[] = [];
  for (const n of notes) {
    const slot = n.beats * beat;
    if (n.midi !== null) out.push({ midi: n.midi, start: t, duration: slot * articulation });
    t += slot;
  }
  return out;
}

export interface SynthOptions {
  adsr?: Adsr;
  volume?: number;
}

export interface ChordOptions {
  when?: number;
  duration?: number;
  /** Seconds between consecutive notes when arpeggiating (0 = block chord). */
  arpeggioDelay?: number;
  velocity?: number;
}

export interface ProgressionStep {
  midis: readonly number[];
  beats: number;
}

/**
 * Warm electric-piano voice: triangle + sine (+ soft octave) -> lowpass whose cutoff
 * closes over the note -> ADSR gain -> master. All timing on the hardware clock.
 */
export class SynthEngine {
  private readonly master: GainNode;
  private readonly adsr: Adsr;
  /** Scheduled/sounding voices, so a new playback can cut the previous one. */
  private readonly active = new Set<{ gain: GainNode; oscs: OscillatorNode[] }>();

  constructor(private readonly ctx: BaseAudioContext, opts: SynthOptions = {}) {
    this.adsr = opts.adsr ?? RHODES_ADSR;
    this.master = ctx.createGain();
    this.master.gain.value = opts.volume ?? 0.4;
    this.master.connect(ctx.destination);
  }

  /** Schedule one note at absolute context time `when`. Returns the time the sound has fully ended. */
  playNote(midi: number, when: number, duration: number, velocity = 0.8, releaseOverride?: number): number {
    const { ctx } = this;
    const adsr = releaseOverride !== undefined ? { ...this.adsr, release: releaseOverride } : this.adsr;
    const freq = midiToFrequency(midi);
    const points = planEnvelope(adsr, when, duration, velocity);
    const stopAt = points[points.length - 1].time + 0.05;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(points[0].value, points[0].time);
    for (const p of points.slice(1)) gain.gain.linearRampToValueAtTime(p.value, p.time);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(Math.min(freq * 8, 9000), when);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2, 400), when + 0.6);

    const voices: [OscillatorType, number, number][] = [
      ["triangle", 1, 1],
      ["sine", 1, 0.6],
      ["sine", 2, 0.15],
    ];
    const voice = { gain, oscs: [] as OscillatorNode[] };
    this.active.add(voice);
    for (const [type, mult, level] of voices) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq * mult;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(filter);
      osc.start(when);
      osc.stop(stopAt);
      voice.oscs.push(osc);
    }
    voice.oscs[0].onended = () => this.active.delete(voice);
    filter.connect(gain).connect(this.master);
    return stopAt;
  }

  /** Silence everything scheduled or sounding, with a short fade to avoid clicks. */
  stopAll(): void {
    const now = this.ctx.currentTime;
    for (const { gain, oscs } of this.active) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.03);
      for (const o of oscs) {
        try {
          o.stop(now + 0.04);
        } catch {
          /* already stopped */
        }
      }
    }
    this.active.clear();
  }

  /** Play a sequence starting at `startAt` (default: now + small lead). Returns total length in seconds. */
  playSequence(notes: SequenceNote[], bpm = 90, startAt = this.ctx.currentTime + 0.05): number {
    const plan = planSequence(notes, bpm);
    for (let i = 0; i < plan.length; i++) {
      const n = plan[i];
      const next = plan[i + 1];
      if (next && next.midi === n.midi) {
        // Damper cut before re-striking the same pitch so repeated notes articulate clearly.
        const gap = next.start - n.start;
        const fastRelease = Math.min(0.035, gap * 0.2);
        const dur = Math.max(0.02, Math.min(n.duration, gap - fastRelease - 0.015));
        this.playNote(n.midi, startAt + n.start, dur, 0.8, fastRelease);
      } else {
        this.playNote(n.midi, startAt + n.start, n.duration);
      }
    }
    const last = plan[plan.length - 1];
    return last ? last.start + last.duration + this.adsr.release : 0;
  }

  /** Play multiple MIDI notes simultaneously (block) or arpeggiated. Returns total length in seconds. */
  playChord(midis: readonly number[], opts: ChordOptions = {}): number {
    if (midis.length === 0) return 0;
    const when = opts.when ?? this.ctx.currentTime + 0.05;
    const duration = opts.duration ?? 1.4;
    const arpeggioDelay = opts.arpeggioDelay ?? 0;
    const baseVelocity = opts.velocity ?? 0.85;
    // Scale velocity gently by sqrt(N) so polyphonic chords stay warm without clipping.
    const perVoice = baseVelocity / Math.sqrt(midis.length);

    let maxEnd = when;
    for (let i = 0; i < midis.length; i++) {
      const noteStart = when + i * arpeggioDelay;
      const noteDur = Math.max(0.15, duration - i * arpeggioDelay * 0.35);
      const end = this.playNote(midis[i], noteStart, noteDur, perVoice);
      if (end > maxEnd) maxEnd = end;
    }
    return Math.max(0, maxEnd - when);
  }

  /** Play a sequence of chords back-to-back on the hardware clock. Returns total length in seconds. */
  playProgression(
    steps: readonly ProgressionStep[],
    bpm = 80,
    startAt = this.ctx.currentTime + 0.05,
    articulation = 0.94,
  ): number {
    if (steps.length === 0) return 0;
    const beat = 60 / bpm;
    let t = 0;
    for (const step of steps) {
      const slot = step.beats * beat;
      if (step.midis.length > 0) {
        this.playChord(step.midis, {
          when: startAt + t,
          duration: slot * articulation,
          velocity: 0.82,
        });
      }
      t += slot;
    }
    return t + this.adsr.release;
  }
}
