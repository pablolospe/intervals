import type { Lang } from "@/lib/i18n";
import { formatSpelling, mod12, spellPitchOnLetter, spellingToPitchClass, type LetterIndex, type NoteSpelling } from "./notes";

export type TriadQuality = "major" | "minor" | "diminished" | "augmented";

export interface TriadDef {
  id: TriadQuality;
  name: Record<Lang, string>;
  shortName: Record<Lang, string>;
  symbol: string;
  /** Semitones from root: [0, third, fifth]. */
  intervals: readonly [0, number, number];
  /** Stacked thirds in semitones: [lower, upper]. */
  thirds: readonly [number, number];
  feel: string;
  hook: string;
  emoji: string;
  level: 1 | 2 | 3;
}

export const TRIADS: readonly TriadDef[] = [
  {
    id: "major",
    name: { es: "Mayor", en: "Major" },
    shortName: { es: "Mayor", en: "Maj" },
    symbol: "",
    intervals: [0, 4, 7],
    thirds: [4, 3],
    feel: "Luminoso, estable, resuelto.",
    hook: "Final feliz de película.",
    emoji: "😀",
    level: 1,
  },
  {
    id: "minor",
    name: { es: "Menor", en: "Minor" },
    shortName: { es: "menor", en: "min" },
    symbol: "m",
    intervals: [0, 3, 7],
    thirds: [3, 4],
    feel: "Melancólico, íntimo.",
    hook: "Escena triste o reflexiva.",
    emoji: "😢",
    level: 1,
  },
  {
    id: "diminished",
    name: { es: "Disminuido", en: "Diminished" },
    shortName: { es: "Dism.", en: "dim" },
    symbol: "°",
    intervals: [0, 3, 6],
    thirds: [3, 3],
    feel: "Tenso, inestable, pide resolver.",
    hook: "Suspenso de cine mudo cuando aparece el villano.",
    emoji: "😱",
    level: 2,
  },
  {
    id: "augmented",
    name: { es: "Aumentado", en: "Augmented" },
    shortName: { es: "Aum.", en: "aug" },
    symbol: "+",
    intervals: [0, 4, 8],
    thirds: [4, 4],
    feel: "Flotante, extraño, sin piso.",
    hook: "Flashback o sueño (como el acorde inicial de «Oh! Darling»).",
    emoji: "🌀",
    level: 3,
  },
];

export function getTriad(id: TriadQuality): TriadDef {
  const def = TRIADS.find((t) => t.id === id);
  if (!def) throw new Error(`Unknown triad quality: ${id}`);
  return def;
}

/** Root-position triad MIDI pitches. */
export function buildTriadMidi(rootMidi: number, quality: TriadQuality): [number, number, number] {
  const { intervals } = getTriad(quality);
  return [rootMidi + intervals[0], rootMidi + intervals[1], rootMidi + intervals[2]];
}

/** Diatonically spelled triad notes (root, 3rd = letter+2, 5th = letter+4). */
export function spellTriad(root: NoteSpelling, quality: TriadQuality): [NoteSpelling, NoteSpelling, NoteSpelling] {
  const { intervals } = getTriad(quality);
  const rootPc = spellingToPitchClass(root);
  const thirdLetter = ((root.letter + 2) % 7) as LetterIndex;
  const fifthLetter = ((root.letter + 4) % 7) as LetterIndex;
  return [
    root,
    spellPitchOnLetter(thirdLetter, mod12(rootPc + intervals[1])),
    spellPitchOnLetter(fifthLetter, mod12(rootPc + intervals[2])),
  ];
}

export function formatTriadNotes(root: NoteSpelling, quality: TriadQuality, lang: Lang = "es"): string[] {
  return spellTriad(root, quality).map((s) => formatSpelling(s, lang));
}
