import assert from "node:assert/strict";
import test from "node:test";
import {
  backgroundAlphas,
  clampBackgroundOpacity,
} from "../src/backgroundOpacity.ts";

test("100 percent keeps the current panel alphas", () => {
  assert.deepEqual(backgroundAlphas(100), {
    chrome: 0.42,
    surface: 0.55,
    surfaceStrong: 0.86,
  });
});

test("15 percent scales every panel alpha", () => {
  assert.deepEqual(backgroundAlphas(15), {
    chrome: 0.42 * 0.15,
    surface: 0.55 * 0.15,
    surfaceStrong: 0.86 * 0.15,
  });
});

test("invalid percentages are corrected before scaling", () => {
  assert.equal(clampBackgroundOpacity(undefined), 100);
  assert.equal(clampBackgroundOpacity("nope"), 100);
  assert.equal(clampBackgroundOpacity(0), 15);
  assert.equal(clampBackgroundOpacity(140), 100);
  assert.deepEqual(backgroundAlphas(0).chrome, 0.42 * 0.15);
});
