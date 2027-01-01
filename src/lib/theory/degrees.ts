import type { Lang } from "@/lib/i18n";
import { formatSpelling, mod12, spellPitchOnLetter, spellingToPitchClass, type LetterIndex, type NoteSpelling } from "./notes";

export type HarmonicDegree = "I" | "IV" | "V";

export interface DegreeDef {
  id: HarmonicDegree;
  roman: HarmonicDegree;
  label: Record<Lang, string>;
  role: string;
  emoji: string;
  /** Diatonic letter offset from tonic (0, 3, 4). */
  letterOffset: number;
  /** Semitone offset of the degree's root from tonic (0, 5, 7). */
  rootSemitones: number;
}

export const DEGREES: readonly DegreeDef[] = [
  {
    id: "I",
    roman: "I",
    label: { es: "Tónica (I)", en: "Tonic (I)" },
    role: "Casa · reposo, «ya llegué»",
    emoji: "🏠",
    letterOffset: 0,
    rootSemitones: 0,
  },
  {
    id: "IV",
    roman: "IV",
    label: { es: "Subdominante (IV)", en: "Subdominant (IV)" },
    role: "Paseo · se abre, se aleja un poco",
    emoji: "🚶",
    letterOffset: 3,
    rootSemitones: 5,
  },
  {
    id: "V",
    roman: "V",
    label: { es: "Dominante (V)", en: "Dominant (V)" },
    role: "Tensión · pide volver a casa",
    emoji: "🧲",
    letterOffset: 4,
    rootSemitones: 7,
  },
];

export interface VoicedChord {
  degree: HarmonicDegree;
  bass: number;
  upper: [number, number, number];
  all: [number, number, number, number];
}

/**
 * Smooth voice-led voicing for I, IV, V around `tonicMidi` (e.g. C4 = 60).
 * Keeps upper voices close together while giving a clear root in the bass:
 * - I:  bass 0 (-12), upper [4, 7, 12]  (E4, G4, C5)
 * - IV: bass 5 (-12), upper [5, 9, 12]  (F4, A4, C5)
 * - V:  bass 7 (-12), upper [2, 7, 11]  (D4, G4, B4)
 */
export function voiceLeadDegree(tonicMidi: number, degree: HarmonicDegree): VoicedChord {
  const bassBase = tonicMidi - 12;
  if (degree === "I") {
    const bass = bassBase;
    const upper: [number, number, number] = [tonicMidi + 4, tonicMidi + 7, tonicMidi + 12];
    return { degree, bass, upper, all: [bass, ...upper] };
  }
  if (degree === "IV") {
    const bass = bassBase + 5;
    const upper: [number, number, number] = [tonicMidi + 5, tonicMidi + 9, tonicMidi + 12];
    return { degree, bass, upper, all: [bass, ...upper] };
  }
  const bass = bassBase + 7;
  const upper: [number, number, number] = [tonicMidi + 2, tonicMidi + 7, tonicMidi + 11];
  return { degree, bass, upper, all: [bass, ...upper] };
}

/** Short cadence I - IV - V - I to establish the tonal center before a degrees exercise. */
export function buildCadence(tonicMidi: number): { midis: number[]; beats: number }[] {
  const order: [HarmonicDegree, number][] = [
    ["I", 1.5],
    ["IV", 1.5],
    ["V", 1.5],
    ["I", 2.5],
  ];
  return order.map(([deg, beats]) => ({
    midis: voiceLeadDegree(tonicMidi, deg).all,
    beats,
  }));
}

/** Real chord name for a degree in a major key (e.g. in Sol: I = Sol, IV = Do, V = Re). */
export function degreeChordName(tonic: NoteSpelling, degree: HarmonicDegree, lang: Lang = "es"): string {
  const def = DEGREES.find((d) => d.id === degree)!;
  const pc = mod12(spellingToPitchClass(tonic) + def.rootSemitones);
  const letter = ((tonic.letter + def.letterOffset) % 7) as LetterIndex;
  return formatSpelling(spellPitchOnLetter(letter, pc), lang);
}
