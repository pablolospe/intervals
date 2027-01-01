import { beforeEach, describe, expect, it } from "vitest";
import { CHORD_UNLOCK_STREAK, useChords } from "./chord-store";

describe("chord-store", () => {
  beforeEach(() => {
    useChords.getState().resetProgress();
  });

  it("starts at level 1 with major and minor enabled", () => {
    const s = useChords.getState();
    expect(s.level).toBe(1);
    expect(s.unlockedLevel).toBe(1);
    expect(s.enabled).toEqual({ major: true, minor: true, diminished: false, augmented: false });
  });

  it("never lets fewer than 2 qualities remain enabled", () => {
    useChords.getState().toggleQuality("minor");
    expect(useChords.getState().enabled.minor).toBe(true);

    useChords.getState().toggleQuality("diminished");
    expect(useChords.getState().enabled.diminished).toBe(true);
    useChords.getState().toggleQuality("minor");
    expect(useChords.getState().enabled.minor).toBe(false);
  });

  it("records correct and incorrect guesses and updates per-quality stats", () => {
    const target = useChords.getState().newChord(() => 0); // major
    expect(target.quality).toBe("major");
    expect(useChords.getState().guess("major")).toBe(true);
    expect(useChords.getState().stats).toEqual({ correct: 1, total: 1, streak: 1 });
    expect(useChords.getState().byQuality.major).toEqual({ correct: 1, total: 1 });

    useChords.getState().newChord(() => 0.99); // minor
    expect(useChords.getState().guess("major")).toBe(false);
    expect(useChords.getState().stats).toEqual({ correct: 1, total: 2, streak: 0 });
  });

  it("unlocks level 2 after CHORD_UNLOCK_STREAK consecutive right answers", () => {
    for (let i = 0; i < CHORD_UNLOCK_STREAK; i++) {
      const t = useChords.getState().newChord(() => 0);
      useChords.getState().guess(t.quality);
    }
    expect(useChords.getState().unlockedLevel).toBe(2);
    expect(useChords.getState().justUnlocked).toBe(2);

    useChords.getState().setLevel(2);
    expect(useChords.getState().level).toBe(2);
    expect(useChords.getState().enabled.diminished).toBe(true);
  });

  it("does not advance unlock progress when a required quality for the level is disabled", () => {
    for (let i = 0; i < CHORD_UNLOCK_STREAK; i++) {
      const t = useChords.getState().newChord(() => 0);
      useChords.getState().guess(t.quality);
    }
    expect(useChords.getState().unlockedLevel).toBe(2);
    useChords.getState().setLevel(2);
    // Disable diminished on level 2 -> should NOT unlock level 3
    useChords.getState().toggleQuality("diminished");
    for (let i = 0; i < CHORD_UNLOCK_STREAK; i++) {
      const t = useChords.getState().newChord(() => 0);
      useChords.getState().guess(t.quality);
    }
    expect(useChords.getState().unlockedLevel).toBe(2);
    expect(useChords.getState().unlockStreak).toBe(0);
  });

  it("giveUp counts as a miss, resets streak, and draws a new chord", () => {
    const first = useChords.getState().newChord(() => 0);
    useChords.getState().guess(first.quality);
    expect(useChords.getState().stats.streak).toBe(1);

    useChords.getState().newChord(() => 0);
    useChords.getState().giveUp(() => 0.99);
    expect(useChords.getState().stats).toEqual({ correct: 1, total: 2, streak: 0 });
  });
});
