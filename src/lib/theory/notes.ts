import type { Lang } from "@/lib/i18n";

/** Diatonic letter index: 0 = C/Do, 1 = D/Re, ..., 6 = B/Si. */
export type LetterIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface NoteSpelling {
  letter: LetterIndex;
  /** Semitone alteration: -2 = 𝄫, -1 = ♭, 0 = natural, +1 = ♯, +2 = 𝄪. */
  accidental: number;
}

const NATURAL_PC: readonly number[] = [0, 2, 4, 5, 7, 9, 11];

const LETTER_NAMES: Record<Lang, readonly string[]> = {
  es: ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"],
  en: ["C", "D", "E", "F", "G", "A", "B"],
};

const SHARP_NAMES: Record<Lang, readonly string[]> = {
  es: ["Do", "Do♯", "Re", "Re♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"],
  en: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"],
};

const FLAT_NAMES: Record<Lang, readonly string[]> = {
  es: ["Do", "Re♭", "Re", "Mi♭", "Mi", "Fa", "Sol♭", "Sol", "La♭", "La", "Si♭", "Si"],
  en: ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"],
};

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

export function spellingToPitchClass(s: NoteSpelling): number {
  return mod12(NATURAL_PC[s.letter] + s.accidental);
}

/**
 * Given a target diatonic letter and a desired pitch class (0..11),
 * returns the NoteSpelling with the minimal accidental in [-2..+2].
 */
export function spellPitchOnLetter(letter: LetterIndex, targetPc: number): NoteSpelling {
  const nat = NATURAL_PC[letter];
  let diff = mod12(targetPc - nat);
  if (diff > 6) diff -= 12;
  return { letter, accidental: diff };
}

export function formatAccidental(accidental: number): string {
  if (accidental === 0) return "";
  if (accidental === 1) return "♯";
  if (accidental === -1) return "♭";
  if (accidental === 2) return "𝄪";
  if (accidental === -2) return "𝄫";
  return accidental > 0 ? "♯".repeat(accidental) : "♭".repeat(-accidental);
}

export function formatSpelling(s: NoteSpelling, lang: Lang = "es"): string {
  return `${LETTER_NAMES[lang][s.letter]}${formatAccidental(s.accidental)}`;
}

export function formatMidiNote(midi: number, lang: Lang = "es", preferFlats = false, includeOctave = false): string {
  const n = Math.round(midi);
  const pc = mod12(n);
  const name = (preferFlats ? FLAT_NAMES : SHARP_NAMES)[lang][pc];
  return includeOctave ? `${name}${Math.floor(n / 12) - 1}` : name;
}

/** Standard major-key tonic spellings for all 12 pitch classes (prefers common key signatures). */
export const MAJOR_TONICS: readonly { midi: number; spelling: NoteSpelling; level: 1 | 2 | 3 }[] = [
  { midi: 60, spelling: { letter: 0, accidental: 0 }, level: 1 }, // Do
  { midi: 67, spelling: { letter: 4, accidental: 0 }, level: 1 }, // Sol
  { midi: 65, spelling: { letter: 3, accidental: 0 }, level: 1 }, // Fa
  { midi: 62, spelling: { letter: 1, accidental: 0 }, level: 2 }, // Re
  { midi: 69, spelling: { letter: 5, accidental: 0 }, level: 2 }, // La
  { midi: 58, spelling: { letter: 6, accidental: -1 }, level: 2 }, // Sib
  { midi: 63, spelling: { letter: 2, accidental: -1 }, level: 2 }, // Mib
  { midi: 64, spelling: { letter: 2, accidental: 0 }, level: 3 }, // Mi
  { midi: 59, spelling: { letter: 6, accidental: 0 }, level: 3 }, // Si
  { midi: 68, spelling: { letter: 5, accidental: -1 }, level: 3 }, // Lab
  { midi: 61, spelling: { letter: 1, accidental: -1 }, level: 3 }, // Reb
  { midi: 66, spelling: { letter: 3, accidental: 1 }, level: 3 }, // Fa#
];
