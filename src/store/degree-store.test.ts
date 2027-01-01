import { beforeEach, describe, expect, it } from "vitest";
import { DEGREE_UNLOCK_STREAK, useDegrees } from "./degree-store";

describe("degree-store", () => {
  beforeEach(() => {
    useDegrees.getState().resetProgress();
  });

  it("level 1 generates 4 chords starting and ending on I and pre-fills slot 0", () => {
    const t = useDegrees.getState().newProgression(() => 0.5);
    expect(t.degrees).toHaveLength(4);
    expect(t.beats).toEqual([4, 4, 4, 4]);
    expect(t.degrees[0]).toBe("I");
    expect(t.degrees[3]).toBe("I");
    expect(useDegrees.getState().answer[0]).toBe("I");
    expect(useDegrees.getState().cursor).toBe(1);
  });

  it("fills slots sequentially via pick and grades correctly", () => {
    const t = useDegrees.getState().newProgression(() => 0.4);
    for (let i = 1; i < t.degrees.length; i++) {
      useDegrees.getState().pick(t.degrees[i]);
    }
    expect(useDegrees.getState().check()).toBe(true);
    expect(useDegrees.getState().stats).toEqual({ correct: 1, total: 1, streak: 1 });
  });

  it("unlocks levels up to level 4 (6 chords in negra-negra-blanca x2)", () => {
    for (let lv = 1; lv <= 3; lv++) {
      useDegrees.getState().setLevel(lv as 1 | 2 | 3);
      for (let i = 0; i < DEGREE_UNLOCK_STREAK; i++) {
        const t = useDegrees.getState().newProgression(() => 0.3);
        const startIdx = lv === 1 ? 1 : 0;
        for (let s = startIdx; s < t.degrees.length; s++) {
          useDegrees.getState().pick(t.degrees[s]);
        }
        useDegrees.getState().check();
      }
    }
    expect(useDegrees.getState().unlockedLevel).toBe(4);
    useDegrees.getState().setLevel(4);
    const t4 = useDegrees.getState().newProgression(() => 0.2);
    expect(t4.degrees).toHaveLength(6);
    expect(t4.beats).toEqual([1, 1, 2, 1, 1, 2]);
  });

  it("giveUp counts as miss and resets streak", () => {
    const t = useDegrees.getState().newProgression(() => 0.4);
    for (let i = 1; i < t.degrees.length; i++) useDegrees.getState().pick(t.degrees[i]);
    useDegrees.getState().check();
    expect(useDegrees.getState().stats.streak).toBe(1);

    useDegrees.getState().newProgression(() => 0.4);
    useDegrees.getState().giveUp(() => 0.7);
    expect(useDegrees.getState().stats).toEqual({ correct: 1, total: 2, streak: 0 });
  });
});
