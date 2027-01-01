import { beforeEach, describe, expect, it } from "vitest";
import { builtFromTarget, SCALE_UNLOCK_STREAK, useScales } from "./scale-store";

describe("scale-store", () => {
  beforeEach(() => {
    useScales.getState().resetProgress();
  });

  it("pre-fills the tonic as the first note when starting a scale", () => {
    const t = useScales.getState().newScale(() => 0); // C major
    expect(t.tonicMidi).toBe(60);
    expect(useScales.getState().attempt).toEqual([60]);
  });

  it("accepts 7 additional notes in order, allows popNote, and grades correctly", () => {
    const t = useScales.getState().newScale(() => 0); // C major: 60 62 64 65 67 69 71 72
    const expected = builtFromTarget(t).notes.map((n) => n.midi);
    useScales.getState().pushNote(62);
    useScales.getState().pushNote(63);
    useScales.getState().popNote();
    expect(useScales.getState().attempt).toEqual([60, 62]);

    for (const m of expected.slice(2)) useScales.getState().pushNote(m);
    expect(useScales.getState().attempt).toEqual(expected);
    expect(useScales.getState().check()).toBe(true);
    expect(useScales.getState().stats).toEqual({ correct: 1, total: 1, streak: 1 });
  });

  it("unlocks level 2 after SCALE_UNLOCK_STREAK consecutive right scales", () => {
    for (let i = 0; i < SCALE_UNLOCK_STREAK; i++) {
      const t = useScales.getState().newScale(() => 0);
      const expected = builtFromTarget(t).notes.map((n) => n.midi);
      for (const m of expected.slice(1)) useScales.getState().pushNote(m);
      useScales.getState().check();
    }
    expect(useScales.getState().unlockedLevel).toBe(2);
    expect(useScales.getState().justUnlocked).toBe(2);
  });

  it("records a miss and resets streak on wrong note", () => {
    useScales.getState().newScale(() => 0); // C major
    for (const m of [62, 63, 65, 67, 69, 71, 72]) useScales.getState().pushNote(m); // Eb instead of E
    expect(useScales.getState().check()).toBe(false);
    expect(useScales.getState().stats).toEqual({ correct: 0, total: 1, streak: 0 });
  });
});
