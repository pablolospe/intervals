import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MAJOR_TONICS,
  TRIADS,
  type NoteSpelling,
  type TriadQuality,
} from "@/lib/theory";
import { safeStorage } from "./safe-storage";
import type { Score } from "./trainer-store";

export type ChordLevel = 1 | 2 | 3;

/** Consecutive right answers needed on the highest unlocked level to unlock the next one. */
export const CHORD_UNLOCK_STREAK = 10;

export interface ChordTarget {
  rootMidi: number;
  rootSpelling: NoteSpelling;
  quality: TriadQuality;
}

export type ChordQualityStat = { correct: number; total: number };

const ALL_QUALITIES: readonly TriadQuality[] = ["major", "minor", "diminished", "augmented"];

export function enabledForLevel(level: ChordLevel): Record<TriadQuality, boolean> {
  return {
    major: true,
    minor: true,
    diminished: level >= 2,
    augmented: level >= 3,
  };
}

/** True when all triad qualities required by `level` are currently active. */
export function qualifiesForUnlock(level: ChordLevel, enabled: Record<TriadQuality, boolean>): boolean {
  const req = enabledForLevel(level);
  return ALL_QUALITIES.every((q) => !req[q] || enabled[q]);
}

const emptyStats = (): Score => ({ correct: 0, total: 0, streak: 0 });
const emptyByQuality = (): Record<TriadQuality, ChordQualityStat> => ({
  major: { correct: 0, total: 0 },
  minor: { correct: 0, total: 0 },
  diminished: { correct: 0, total: 0 },
  augmented: { correct: 0, total: 0 },
});

export interface ChordState {
  // Persisted
  level: ChordLevel;
  unlockedLevel: ChordLevel;
  unlockStreak: number;
  enabled: Record<TriadQuality, boolean>;
  stats: Score;
  byQuality: Record<TriadQuality, ChordQualityStat>;

  // Transient (kept across in-app navigation, cleared on reload)
  target: ChordTarget | null;
  answer: TriadQuality | null;
  checked: boolean;
  justUnlocked: ChordLevel | null;

  setLevel: (level: ChordLevel) => void;
  toggleQuality: (q: TriadQuality) => void;
  newChord: (rng?: () => number) => ChordTarget;
  guess: (q: TriadQuality) => boolean;
  giveUp: (rng?: () => number) => ChordTarget | null;
  resetProgress: () => void;
}

type PersistedChords = Pick<ChordState, "level" | "unlockedLevel" | "unlockStreak" | "enabled" | "stats" | "byQuality">;

const isCount = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;
const isLevel = (n: unknown): n is ChordLevel => n === 1 || n === 2 || n === 3;

function sanitize(raw: unknown): Partial<PersistedChords> {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Partial<PersistedChords> = {};
  if (isLevel(p.unlockedLevel)) out.unlockedLevel = p.unlockedLevel;
  if (isLevel(p.level)) out.level = p.level;
  if (isCount(p.unlockStreak)) out.unlockStreak = p.unlockStreak;
  if (p.enabled && typeof p.enabled === "object") {
    const e = p.enabled as Partial<Record<TriadQuality, unknown>>;
    const candidate: Record<TriadQuality, boolean> = {
      major: Boolean(e.major),
      minor: Boolean(e.minor),
      diminished: Boolean(e.diminished),
      augmented: Boolean(e.augmented),
    };
    const count = ALL_QUALITIES.filter((q) => candidate[q]).length;
    if (count >= 2) out.enabled = candidate;
  }
  const st = p.stats as Score | undefined;
  if (st && isCount(st.correct) && isCount(st.total) && isCount(st.streak)) {
    out.stats = { correct: st.correct, total: st.total, streak: st.streak };
  }
  if (p.byQuality && typeof p.byQuality === "object") {
    const bq = emptyByQuality();
    const rawBq = p.byQuality as Partial<Record<TriadQuality, ChordQualityStat>>;
    for (const q of ALL_QUALITIES) {
      const s = rawBq[q];
      if (s && isCount(s.correct) && isCount(s.total) && s.correct <= s.total) {
        bq[q] = { correct: s.correct, total: s.total };
      }
    }
    out.byQuality = bq;
  }
  return out;
}

/** Root pool in C3..C4 (MIDI 48..60) so closed triads sit in a warm, clear piano register. */
const ROOT_POOL: readonly { rootMidi: number; rootSpelling: NoteSpelling }[] = MAJOR_TONICS.map((t) => {
  let midi = t.midi;
  while (midi > 60) midi -= 12;
  while (midi < 48) midi += 12;
  return { rootMidi: midi, rootSpelling: t.spelling };
});

export const useChords = create<ChordState>()(
  persist(
    (set, get) => {
      const draw = (rng: () => number = Math.random): ChordTarget => {
        const { enabled } = get();
        const pool = TRIADS.filter((t) => enabled[t.id]).map((t) => t.id);
        const safePool = pool.length >= 2 ? pool : (["major", "minor"] as TriadQuality[]);
        const quality = safePool[Math.floor(rng() * safePool.length)];
        const root = ROOT_POOL[Math.floor(rng() * ROOT_POOL.length)];
        const target: ChordTarget = {
          rootMidi: root.rootMidi,
          rootSpelling: root.rootSpelling,
          quality,
        };
        set({ target, answer: null, checked: false, justUnlocked: null });
        return target;
      };

      return {
        level: 1,
        unlockedLevel: 1,
        unlockStreak: 0,
        enabled: enabledForLevel(1),
        stats: emptyStats(),
        byQuality: emptyByQuality(),

        target: null,
        answer: null,
        checked: false,
        justUnlocked: null,

        setLevel: (level) => {
          if (level > get().unlockedLevel) return;
          set({
            level,
            unlockStreak: 0,
            enabled: enabledForLevel(level),
            target: null,
            answer: null,
            checked: false,
            justUnlocked: null,
          });
        },

        toggleQuality: (q) => {
          const { enabled, level, unlockStreak } = get();
          const next = { ...enabled, [q]: !enabled[q] };
          const activeCount = ALL_QUALITIES.filter((k) => next[k]).length;
          // At least 2 qualities must remain active to play.
          if (activeCount < 2) return;
          set({
            enabled: next,
            // Turning off a required quality for the current level resets unlock progress.
            unlockStreak: qualifiesForUnlock(level, next) ? unlockStreak : 0,
            target: null,
            answer: null,
            checked: false,
            justUnlocked: null,
          });
        },

        newChord: draw,

        guess: (q) => {
          const { target, checked, stats, byQuality, level, unlockedLevel, unlockStreak, enabled } = get();
          if (!target || checked) return false;
          const ok = q === target.quality;
          const nextStreak = ok ? stats.streak + 1 : 0;
          const eligible = level === unlockedLevel && unlockedLevel < 3 && qualifiesForUnlock(level, enabled);
          const nextUnlockStreak = eligible ? (ok ? unlockStreak + 1 : 0) : 0;
          const shouldUnlock = eligible && nextUnlockStreak >= CHORD_UNLOCK_STREAK;
          const nextUnlocked = shouldUnlock ? ((unlockedLevel + 1) as ChordLevel) : unlockedLevel;
          const prevQ = byQuality[target.quality];

          set({
            answer: q,
            checked: true,
            unlockedLevel: nextUnlocked,
            unlockStreak: shouldUnlock ? 0 : nextUnlockStreak,
            justUnlocked: shouldUnlock ? nextUnlocked : null,
            stats: {
              correct: stats.correct + (ok ? 1 : 0),
              total: stats.total + 1,
              streak: nextStreak,
            },
            byQuality: {
              ...byQuality,
              [target.quality]: {
                correct: prevQ.correct + (ok ? 1 : 0),
                total: prevQ.total + 1,
              },
            },
          });
          return ok;
        },

        giveUp: (rng) => {
          const { target, stats } = get();
          if (!target) return null;
          set({
            unlockStreak: 0,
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
            unlockStreak: 0,
            enabled: enabledForLevel(1),
            stats: emptyStats(),
            byQuality: emptyByQuality(),
            target: null,
            answer: null,
            checked: false,
            justUnlocked: null,
          }),
      };
    },
    {
      name: "burpears:chords",
      version: 1,
      storage: safeStorage,
      skipHydration: true,
      partialize: (s): PersistedChords => ({
        level: s.level,
        unlockedLevel: s.unlockedLevel,
        unlockStreak: s.unlockStreak,
        enabled: s.enabled,
        stats: s.stats,
        byQuality: s.byQuality,
      }),
      migrate: (persisted) => persisted as PersistedChords,
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
    },
  ),
);
