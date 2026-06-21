import { describe, it, expect } from "vitest";
import { applySM2, DEFAULT_SM2_STATE, type SM2State } from "./sm2";

const fresh = (): SM2State => ({ ...DEFAULT_SM2_STATE });

describe("SM-2: Hard", () => {
  it("resets repetitions to 0 and interval to 1", () => {
    const result = applySM2({ interval: 10, easeFactor: 2.5, repetitions: 5 }, "hard");
    expect(result.repetitions).toBe(0);
    expect(result.interval).toBe(1);
  });

  it("decreases ease_factor by 0.15", () => {
    const result = applySM2({ ...fresh(), easeFactor: 2.5 }, "hard");
    expect(result.easeFactor).toBeCloseTo(2.35);
  });

  it("floors ease_factor at 1.3", () => {
    const result = applySM2({ ...fresh(), easeFactor: 1.3 }, "hard");
    expect(result.easeFactor).toBe(1.3);

    const result2 = applySM2({ ...fresh(), easeFactor: 1.35 }, "hard");
    expect(result2.easeFactor).toBeCloseTo(1.3);
  });
});

describe("SM-2: Good — fixed steps", () => {
  it("rep 1 → interval 1", () => {
    const result = applySM2(fresh(), "good");
    expect(result.repetitions).toBe(1);
    expect(result.interval).toBe(1);
  });

  it("rep 2 → interval 6", () => {
    const state: SM2State = { interval: 1, easeFactor: 2.5, repetitions: 1 };
    const result = applySM2(state, "good");
    expect(result.repetitions).toBe(2);
    expect(result.interval).toBe(6);
  });

  it("rep 3+ uses interval × ease_factor", () => {
    const state: SM2State = { interval: 6, easeFactor: 2.5, repetitions: 2 };
    const result = applySM2(state, "good");
    expect(result.repetitions).toBe(3);
    expect(result.interval).toBe(Math.round(6 * 2.5)); // 15
  });

  it("does not change ease_factor", () => {
    const result = applySM2({ ...fresh(), easeFactor: 2.5 }, "good");
    expect(result.easeFactor).toBeCloseTo(2.5);
  });
});

describe("SM-2: Easy", () => {
  it("rep 1 → interval 1, ease bumped", () => {
    const result = applySM2(fresh(), "easy");
    expect(result.repetitions).toBe(1);
    expect(result.interval).toBe(1);
    expect(result.easeFactor).toBeCloseTo(2.65);
  });

  it("rep 2 → interval 6", () => {
    const state: SM2State = { interval: 1, easeFactor: 2.5, repetitions: 1 };
    const result = applySM2(state, "easy");
    expect(result.repetitions).toBe(2);
    expect(result.interval).toBe(6);
  });

  it("rep 3+ uses interval × ease_factor × 1.3", () => {
    const state: SM2State = { interval: 6, easeFactor: 2.5, repetitions: 2 };
    const result = applySM2(state, "easy");
    expect(result.interval).toBe(Math.round(6 * 2.5 * 1.3)); // 20
    expect(result.easeFactor).toBeCloseTo(2.65);
  });
});

describe("SM-2: next_review_due", () => {
  it("is today + interval days at midnight", () => {
    const result = applySM2(fresh(), "good"); // interval = 1
    const expected = new Date();
    expected.setDate(expected.getDate() + 1);
    expected.setHours(0, 0, 0, 0);
    expect(result.nextReviewDue.toDateString()).toBe(expected.toDateString());
    expect(result.nextReviewDue.getHours()).toBe(0);
  });
});
