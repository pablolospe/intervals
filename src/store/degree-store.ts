import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MAJOR_TONICS,
  type HarmonicDegree,
  type NoteSpelling,
} from "@/lib/theory";
import { safeStorage } from "./safe-storage";
import type { Score } from "./trainer-store";

export type DegreeLevel = 1 | 2 | 3 | 4;

/** Consecutive right progressions needed on the highest unlocked level to unlock the next one. */
export const DEGREE_UNLOCK_STREAK = 5;

export interface DegreeTarget {
  tonicMidi: number;
  tonicSpelling: NoteSpelling;
  degrees: HarmonicDegree[];
  /** Beats per chord slot (e.g. [4,4,4,4] in levels 1-3, or [1,1,2,1,1,2] in level 4). */
  beats: number[];
}

const ALL_DEGREES: readonly HarmonicDegree[] = ["I", "IV", "V"];

/** Comfortable keys for voice-led progressions around C4 (MIDI 57..65). */
const KEY_POOL: readonly { tonicMidi: number; tonicSpelling: NoteSpelling }[] = MAJOR_TONICS.filter(
  (t) => t.level <= 2,
).map((t) => {
  let midi = t.midi;
  while (midi > 65) midi -= 12;
  while (midi < 57) midi += 12;
  return { tonicMidi: midi, tonicSpelling: t.spelling };
});

const emptyStats = (): Score => ({ correct: 0, total: 0, streak: 0 });

export function slotCountForLevel(level: DegreeLevel): number {
  return level === 4 ? 6 : 4;
}

export function beatsForLevel(level: DegreeLevel): number[] {
  // Level 4: 2 measures of 4/4 -> negra · negra · blanca (1 + 1 + 2 = 4) x 2 = 6 chords.
  return level === 4 ? [1, 1, 2, 1, 1, 2] : [4, 4, 4, 4];
}

function generateDegrees(level: DegreeLevel, rng: () => number): HarmonicDegree[] {
  const count = slotCountForLevel(level);
  const out: HarmonicDegree[] = [];

  for (let i = 0; i < count; i++) {
    if (i === 0 && (level === 1 || level === 2)) {
      out.push("I");
      continue;
    }
    if (level === 1 && i === count - 1) {
      out.push("I");
      continue;
    }
    // Avoid repeating the exact same degree 3 times in a row so every sequence has harmonic movement.
    const prev = out[i - 1];
    const choices =
      level === 1 && i > 0
        ? ALL_DEGREES.filter((d) => d !== prev)
        : out[i - 1] === out[i - 2] && prev
          ? ALL_DEGREES.filter((d) => d !== prev)
          : ALL_DEGREES;
    out.push(choices[Math.floor(rng() * choices.length)]);
  }

  // Ensure at least 2 distinct degrees appear.
  if (new Set(out).size < 2) {
    out[Math.min(1, count - 1)] = out[0] === "V" ? "IV" : "V";
  }
  return out;
}

export interface DegreeState {
  // Persisted
  level: DegreeLevel;
  unlockedLevel: DegreeLevel;
  playCadenceFirst: boolean;
  showChordNames: boolean;
  stats: Score;

  // Transient
  target: DegreeTarget | null;
  answer: (HarmonicDegree | null)[];
  cursor: number;
  checked: boolean;
  justUnlocked: DegreeLevel | null;

  setLevel: (level: DegreeLevel) => void;
  setPlayCadenceFirst: (v: boolean) => void;
  setShowChordNames: (v: boolean) => void;
  newProgression: (rng?: () => number) => DegreeTarget;
  setCursor: (i: number) => void;
  pick: (degree: HarmonicDegree) => void;
  clear: () => void;
  check: () => boolean;
  giveUp: (rng?: () => number) => DegreeTarget | null;
  resetProgress: () => void;
}

type PersistedDegrees = Pick<
  DegreeState,
  "level" | "unlockedLevel" | "playCadenceFirst" | "showChordNames" | "stats"
>;

const isCount = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
const isLevel = (n: unknown): n is DegreeLevel => n === 1 || n === 2 || n === 3 || n === 4;

function sanitize(raw: unknown): Partial<PersistedDegrees> {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Partial<PersistedDegrees> = {};
  if (isLevel(p.unlockedLevel)) out.unlockedLevel = p.unlockedLevel;
  if (isLevel(p.level)) out.level = p.level;
  if (typeof p.playCadenceFirst === "boolean") out.playCadenceFirst = p.playCadenceFirst;
  if (typeof p.showChordNames === "boolean") out.showChordNames = p.showChordNames;
  const st = p.stats as Score | undefined;
  if (st && isCount(st.correct) && isCount(st.total) && isCount(st.streak)) {
    out.stats = { correct: st.correct, total: st.total, streak: st.streak };
  }
  return out;
}

export const useDegrees = create<DegreeState>()(
  persist(
    (set, get) => {
      const draw = (rng: () => number = Math.random): DegreeTarget => {
        const { level } = get();
        const key = KEY_POOL[Math.floor(rng() * KEY_POOL.length)];
        const degrees = generateDegrees(level, rng);
        const beats = beatsForLevel(level);
        const target: DegreeTarget = {
          tonicMidi: key.tonicMidi,
          tonicSpelling: key.tonicSpelling,
          degrees,
          beats,
        };
        const answer = Array<HarmonicDegree | null>(degrees.length).fill(null);
        // Level 1 pre-fills slot 1 with I to anchor the ear.
        let cursor = 0;
        if (level === 1) {
          answer[0] = "I";
          cursor = 1;
        }
        set({ target, answer, cursor, checked: false, justUnlocked: null });
        return target;
      };

      return {
        level: 1,
        unlockedLevel: 1,
        playCadenceFirst: true,
        showChordNames: true,
        stats: emptyStats(),

        target: null,
        answer: Array<HarmonicDegree | null>(4).fill(null),
        cursor: 0,
        checked: false,
        justUnlocked: null,

        setLevel: (level) => {
          if (level > get().unlockedLevel) return;
          set({
            level,
            target: null,
            answer: Array<HarmonicDegree | null>(slotCountForLevel(level)).fill(null),
            cursor: 0,
            checked: false,
            justUnlocked: null,
          });
        },

        setPlayCadenceFirst: (playCadenceFirst) => set({ playCadenceFirst }),
        setShowChordNames: (showChordNames) => set({ showChordNames }),

        newProgression: draw,

        setCursor: (cursor) => {
          const { target, checked } = get();
          if (target && !checked && cursor >= 0 && cursor < target.degrees.length) {
            set({ cursor });
          }
        },

        pick: (degree) => {
          const { target, checked, answer, cursor } = get();
          if (!target || checked) return;
          const next = answer.slice();
          next[cursor] = degree;
          const nextEmpty = next.findIndex((a, i) => a === null && i > cursor);
          const anyEmpty = next.findIndex((a) => a === null);
          set({
            answer: next,
            cursor: nextEmpty >= 0 ? nextEmpty : anyEmpty >= 0 ? anyEmpty : cursor,
          });
        },

        clear: () => {
          const { target, level } = get();
          if (!target) return;
          const answer = Array<HarmonicDegree | null>(target.degrees.length).fill(null);
          let cursor = 0;
          if (level === 1) {
            answer[0] = "I";
            cursor = 1;
          }
          set({ answer, cursor });
        },

        check: () => {
          const { target, answer, checked, stats, level, unlockedLevel } = get();
          if (!target || checked || answer.some((a) => a === null)) return false;
          const ok = target.degrees.every((d, i) => answer[i] === d);
          const nextStreak = ok ? stats.streak + 1 : 0;
          const shouldUnlock = ok && level === unlockedLevel && unlockedLevel < 4 && nextStreak >= DEGREE_UNLOCK_STREAK;
          const nextUnlocked = shouldUnlock ? ((unlockedLevel + 1) as DegreeLevel) : unlockedLevel;

          set({
            checked: true,
            unlockedLevel: nextUnlocked,
            justUnlocked: shouldUnlock ? nextUnlocked : null,
            stats: {
              correct: stats.correct + (ok ? 1 : 0),
              total: stats.total + 1,
              streak: nextStreak,
            },
          });
          return ok;
        },

        giveUp: (rng) => {
          const { target, stats } = get();
          if (!target) return null;
          set({
            stats: {
              correct: stats.correct,
              total: stats.total + 1,
              streak: 0,
            },
          });
          return draw(rng);
        },

        resetProgress: () =>
          set({
            level: 1,
            unlockedLevel: 1,
            playCadenceFirst: true,
            showChordNames: true,
            stats: emptyStats(),
            target: null,
            answer: Array<HarmonicDegree | null>(4).fill(null),
            cursor: 0,
            checked: false,
            justUnlocked: null,
          }),
      };
    },
    {
      name: "burpears:degrees",
      version: 1,
      storage: safeStorage,
      skipHydration: true,
      partialize: (s): PersistedDegrees => ({
        level: s.level,
        unlockedLevel: s.unlockedLevel,
        playCadenceFirst: s.playCadenceFirst,
        showChordNames: s.showChordNames,
        stats: s.stats,
      }),
      migrate: (persisted) => persisted as PersistedDegrees,
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
    },
  ),
);
