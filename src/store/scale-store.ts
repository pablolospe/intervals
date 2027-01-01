import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  buildScale,
  diagnoseScaleAttempt,
  MAJOR_TONICS,
  type BuiltScale,
  type NoteSpelling,
  type ScaleType,
} from "@/lib/theory";
import { safeStorage } from "./safe-storage";
import type { Score } from "./trainer-store";

export type ScaleLevel = 1 | 2 | 3 | 4;

/** Consecutive right scales needed on the highest unlocked level to unlock the next one. */
export const SCALE_UNLOCK_STREAK = 5;

export interface ScaleTarget {
  tonicMidi: number;
  tonicSpelling: NoteSpelling;
  scaleType: ScaleType;
}

const MINOR_TONICS: readonly { midi: number; spelling: NoteSpelling }[] = [
  { midi: 57, spelling: { letter: 5, accidental: 0 } }, // La
  { midi: 64, spelling: { letter: 2, accidental: 0 } }, // Mi
  { midi: 62, spelling: { letter: 1, accidental: 0 } }, // Re
  { midi: 60, spelling: { letter: 0, accidental: 0 } }, // Do
  { midi: 67, spelling: { letter: 4, accidental: 0 } }, // Sol
];

const MINOR_TYPES: readonly ScaleType[] = ["natural_minor", "harmonic_minor", "melodic_minor"];

const emptyStats = (): Score => ({ correct: 0, total: 0, streak: 0 });

export interface ScaleState {
  // Persisted
  level: ScaleLevel;
  unlockedLevel: ScaleLevel;
  showPattern: boolean;
  showLabels: boolean;
  stats: Score;

  // Transient
  target: ScaleTarget | null;
  attempt: number[];
  checked: boolean;
  justUnlocked: ScaleLevel | null;

  setLevel: (level: ScaleLevel) => void;
  setShowPattern: (v: boolean) => void;
  setShowLabels: (v: boolean) => void;
  newScale: (rng?: () => number) => ScaleTarget;
  pushNote: (midi: number) => void;
  popNote: () => void;
  clearAttempt: () => void;
  check: () => boolean;
  giveUp: (rng?: () => number) => ScaleTarget | null;
  resetProgress: () => void;
}

type PersistedScales = Pick<ScaleState, "level" | "unlockedLevel" | "showPattern" | "showLabels" | "stats">;

const isCount = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
const isLevel = (n: unknown): n is ScaleLevel => n === 1 || n === 2 || n === 3 || n === 4;

function sanitize(raw: unknown): Partial<PersistedScales> {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Partial<PersistedScales> = {};
  if (isLevel(p.unlockedLevel)) out.unlockedLevel = p.unlockedLevel;
  if (isLevel(p.level)) out.level = p.level;
  if (typeof p.showPattern === "boolean") out.showPattern = p.showPattern;
  if (typeof p.showLabels === "boolean") out.showLabels = p.showLabels;
  const st = p.stats as Score | undefined;
  if (st && isCount(st.correct) && isCount(st.total) && isCount(st.streak)) {
    out.stats = { correct: st.correct, total: st.total, streak: st.streak };
  }
  return out;
}

export function builtFromTarget(target: ScaleTarget): BuiltScale {
  return buildScale(target.tonicSpelling, target.tonicMidi, target.scaleType, "es");
}

function poolForLevel(level: ScaleLevel): ScaleTarget[] {
  if (level <= 3) {
    return MAJOR_TONICS.filter((t) => t.level <= level).map((t) => ({
      tonicMidi: t.midi,
      tonicSpelling: t.spelling,
      scaleType: "major",
    }));
  }
  return MINOR_TONICS.flatMap((t) =>
    MINOR_TYPES.map((scaleType) => ({
      tonicMidi: t.midi,
      tonicSpelling: t.spelling,
      scaleType,
    })),
  );
}

export const useScales = create<ScaleState>()(
  persist(
    (set, get) => {
      const draw = (rng: () => number = Math.random): ScaleTarget => {
        const pool = poolForLevel(get().level);
        const picked = pool[Math.floor(rng() * pool.length)];
        set({
          target: picked,
          attempt: [picked.tonicMidi],
          checked: false,
          justUnlocked: null,
        });
        return picked;
      };

      return {
        level: 1,
        unlockedLevel: 1,
        showPattern: true,
        showLabels: true,
        stats: emptyStats(),

        target: null,
        attempt: [],
        checked: false,
        justUnlocked: null,

        setLevel: (level) => {
          if (level > get().unlockedLevel) return;
          set({ level, target: null, attempt: [], checked: false, justUnlocked: null });
        },

        setShowPattern: (showPattern) => set({ showPattern }),
        setShowLabels: (showLabels) => set({ showLabels }),

        newScale: draw,

        pushNote: (midi) => {
          const { target, checked, attempt } = get();
          if (!target || checked || attempt.length >= 8) return;
          // Ignore tapping the exact same note consecutively so double-taps don't spoil a slot.
          if (attempt[attempt.length - 1] === midi) return;
          set({ attempt: [...attempt, midi] });
        },

        popNote: () => {
          const { checked, attempt } = get();
          if (checked || attempt.length <= 1) return;
          set({ attempt: attempt.slice(0, -1) });
        },

        clearAttempt: () => {
          const { target, checked } = get();
          if (!target || checked) return;
          set({ attempt: [target.tonicMidi] });
        },

        check: () => {
          const { target, checked, attempt, stats, level, unlockedLevel } = get();
          if (!target || checked || attempt.length < 8) return false;
          const built = builtFromTarget(target);
          const diag = diagnoseScaleAttempt(built, attempt);
          const ok = diag.allCorrect;
          const nextStreak = ok ? stats.streak + 1 : 0;
          const shouldUnlock = ok && level === unlockedLevel && unlockedLevel < 4 && nextStreak >= SCALE_UNLOCK_STREAK;
          const nextUnlocked = shouldUnlock ? ((unlockedLevel + 1) as ScaleLevel) : unlockedLevel;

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
            showPattern: true,
            showLabels: true,
            stats: emptyStats(),
            target: null,
            attempt: [],
            checked: false,
            justUnlocked: null,
          }),
      };
    },
    {
      name: "burpears:scales",
      version: 1,
      storage: safeStorage,
      skipHydration: true,
      partialize: (s): PersistedScales => ({
        level: s.level,
        unlockedLevel: s.unlockedLevel,
        showPattern: s.showPattern,
        showLabels: s.showLabels,
        stats: s.stats,
      }),
      migrate: (persisted) => persisted as PersistedScales,
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
    },
  ),
);
