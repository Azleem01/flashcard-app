export type Grade = "hard" | "good" | "easy";

export interface SM2State {
  interval: number;
  easeFactor: number;
  repetitions: number;
}

export interface SM2Result extends SM2State {
  nextReviewDue: Date;
}

const MIN_EASE = 1.3;
const EASY_BONUS = 1.3;
const EASE_HARD_PENALTY = 0.15;
const EASE_EASY_BONUS = 0.15;

const STEP_1_DAYS = 1;
const STEP_2_DAYS = 6;

export function applySM2(current: SM2State, grade: Grade): SM2Result {
  let { interval, easeFactor, repetitions } = current;

  switch (grade) {
    case "hard":
      repetitions = 0;
      interval = STEP_1_DAYS;
      easeFactor = Math.max(MIN_EASE, easeFactor - EASE_HARD_PENALTY);
      break;

    case "good":
      repetitions += 1;
      if (repetitions === 1) {
        interval = STEP_1_DAYS;
      } else if (repetitions === 2) {
        interval = STEP_2_DAYS;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      break;

    case "easy":
      repetitions += 1;
      if (repetitions === 1) {
        interval = STEP_1_DAYS;
      } else if (repetitions === 2) {
        interval = STEP_2_DAYS;
      } else {
        interval = Math.round(interval * easeFactor * EASY_BONUS);
      }
      easeFactor = easeFactor + EASE_EASY_BONUS;
      break;
  }

  const nextReviewDue = new Date();
  nextReviewDue.setDate(nextReviewDue.getDate() + interval);
  nextReviewDue.setHours(0, 0, 0, 0);

  return { interval, easeFactor, repetitions, nextReviewDue };
}

export const DEFAULT_SM2_STATE: SM2State = {
  interval: 0,
  easeFactor: 2.5,
  repetitions: 0,
};
