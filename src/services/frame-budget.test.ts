import { expect, it } from "vitest";
import { nextBudget } from "./frame-budget";

it.each([
  // budget, frame time in ms, next budget
  ["grows after a frame in time", 200, 17, 220],
  ["grows on a 120 Hz screen", 200, 8, 220],
  ["halves after a late frame", 200, 33, 100],
  ["never drops below the least", 70, 200, 64],
  ["never grows above the most", 1000, 17, 1024],
])("%s", (_name, budget, frameTime, expected) => {
  expect(nextBudget(budget, frameTime)).toBe(expected);
});
