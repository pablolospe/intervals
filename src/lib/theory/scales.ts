import type { Lang } from "@/lib/i18n";
import { formatSpelling, mod12, spellPitchOnLetter, spellingToPitchClass, type LetterIndex, type NoteSpelling } from "./notes";

export type ScaleType = "major" | "natural_minor" | "harmonic_minor" | "melodic_minor";
export type StepLabel = "T" | "S" | "T+S";

export interface ScaleDef {
  id: ScaleType;
  name: Record<Lang, string>;
  /** Consecutive steps in semitones (7 steps -> 8 notes including octave). */
  steps: readonly number[];
  stepLabels: readonly StepLabel[];
  level: 1 | 2 | 3 | 4;
}

export const SCALES: readonly ScaleDef[] = [
  {
    id: "major",
    name: { es: "Mayor", en: "Major" },
    steps: [2, 2, 1, 2, 2, 2, 1],
    stepLabels: ["T", "T", "S", "T", "T", "T", "S"],
    level: 1,
  },
  {
    id: "natural_minor",
    name: { es: "Menor natural", en: "Natural minor" },
    steps: [2, 1, 2, 2, 1, 2, 2],
    stepLabels: ["T", "S", "T", "T", "S", "T", "T"],
    level: 2,
  },
  {
    id: "harmonic_minor",
    name: { es: "Menor armónica", en: "Harmonic minor" },
    steps: [2, 1, 2, 2, 1, 3, 1],
    stepLabels: ["T", "S", "T", "T", "S", "T+S", "S"],
    level: 3,
  },
  {
    id: "melodic_minor",
    name: { es: "Menor melódica", en: "Melodic minor" },
    steps: [2, 1, 2, 2, 2, 2, 1],
    stepLabels: ["T", "S", "T", "T", "T", "T", "S"],
    level: 4,
  },
];

export function getScale(id: ScaleType): ScaleDef {
  const def = SCALES.find((s) => s.id === id);
  if (!def) throw new Error(`Unknown scale type: ${id}`);
  return def;
}

export interface ScaleNote {
  degree: number; // 1..8
  midi: number;
  spelling: NoteSpelling;
  name: string;
}

export interface BuiltScale {
  def: ScaleDef;
  tonic: NoteSpelling;
  notes: ScaleNote[];
}

/** Build an 8-note ascending scale with exact diatonic letter spelling (each letter once). */
export function buildScale(tonic: NoteSpelling, rootMidi: number, type: ScaleType, lang: Lang = "es"): BuiltScale {
  const def = getScale(type);
  const rootPc = spellingToPitchClass(tonic);
  const notes: ScaleNote[] = [];

  let offset = 0;
  for (let i = 0; i <= def.steps.length; i++) {
    const letter = ((tonic.letter + i) % 7) as LetterIndex;
    const spelling = i === 0 || i === 7 ? tonic : spellPitchOnLetter(letter, mod12(rootPc + offset));
    notes.push({
      degree: i + 1,
      midi: rootMidi + offset,
      spelling,
      name: formatSpelling(spelling, lang),
    });
    if (i < def.steps.length) offset += def.steps[i];
  }

  return { def, tonic, notes };
}

export interface StepDiagnosis {
  stepIndex: number; // 0..6 (between note i and note i+1)
  expectedSemitones: number;
  actualSemitones: number;
  expectedLabel: StepLabel;
  actualLabel: string;
  ok: boolean;
  expectedNoteName: string;
}

export function semitonesToStepLabel(semitones: number): string {
  if (semitones === 1) return "S";
  if (semitones === 2) return "T";
  if (semitones === 3) return "T+S";
  return `${semitones}st`;
}

/** Compare a user's 8-note scale attempt against the expected scale and diagnose each step. */
export function diagnoseScaleAttempt(scale: BuiltScale, attemptMidis: readonly number[]): {
  allCorrect: boolean;
  noteCorrect: boolean[];
  steps: StepDiagnosis[];
} {
  const noteCorrect = scale.notes.map((n, i) => attemptMidis[i] === n.midi);
  const steps: StepDiagnosis[] = scale.def.steps.map((expectedSemitones, i) => {
    const from = attemptMidis[i];
    const to = attemptMidis[i + 1];
    const actualSemitones = from !== undefined && to !== undefined ? to - from : NaN;
    const ok = actualSemitones === expectedSemitones && noteCorrect[i + 1];
    return {
      stepIndex: i,
      expectedSemitones,
      actualSemitones,
      expectedLabel: scale.def.stepLabels[i],
      actualLabel: Number.isFinite(actualSemitones) ? semitonesToStepLabel(actualSemitones) : "—",
      ok,
      expectedNoteName: scale.notes[i + 1].name,
    };
  });
  return {
    allCorrect: noteCorrect.every(Boolean),
    noteCorrect,
    steps,
  };
}
