import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";

import {
  accessibilityBootScript,
  accessibilityRootAttributes,
} from "../app/composables/useAccessibilityPreferences.ts";
import { scaleFontSize, scaleLineHeight } from "../postcss/text-scale.mjs";

const runBootScript = (saved: string | null, prefersContrast = false) => {
  const dataset: Record<string, string> = {};

  vm.runInNewContext(accessibilityBootScript, {
    localStorage: { getItem: () => saved },
    matchMedia: () => ({ matches: prefersContrast }),
    document: { documentElement: { dataset } },
  });

  return dataset;
};

test("the script in <head> sets the same attributes as the accessibility panel", () => {
  const off = { highContrast: false, underlineLinks: false, textSpacing: false, reduceMotion: false };

  for (const preferences of [
    { ...off, textSize: "default" as const },
    { ...off, textSize: "large" as const, highContrast: true },
    { ...off, textSize: "largest" as const, underlineLinks: true },
    { textSize: "largest" as const, highContrast: true, underlineLinks: true, textSpacing: true, reduceMotion: true },
  ]) {
    const expected = Object.fromEntries(
      Object.entries(accessibilityRootAttributes(preferences)).filter(([, value]) => value),
    );

    assert.deepEqual({ ...runBootScript(JSON.stringify(preferences)) }, expected);
  }
});

test("the script in <head> survives missing, older and damaged settings", () => {
  assert.deepEqual({ ...runBootScript(null) }, {});
  assert.deepEqual({ ...runBootScript(null, true) }, { accessibilityContrast: "high" });
  assert.deepEqual({ ...runBootScript('{"textSize":"large"}', true) }, { accessibilityTextSize: "large" });
  assert.deepEqual({ ...runBootScript("{") }, {});
});

test("every absolute font size follows the text-size setting exactly once", () => {
  assert.equal(scaleFontSize("clamp(1rem,1.15vw,1.38rem)"), "calc(clamp(1rem,1.15vw,1.38rem) * var(--text-scale))");
  assert.equal(scaleFontSize("var(--text-sm)"), "calc(var(--text-sm) * var(--text-scale))");
  assert.equal(scaleFontSize("clamp(2rem,2.3vw,2.75rem)"), "calc(clamp(2rem,2.3vw,2.75rem) * var(--heading-scale))");
  assert.equal(scaleFontSize("var(--text-4xl)"), "calc(var(--text-4xl) * var(--heading-scale))");

  for (const value of ["inherit", "0.92em", "100%", scaleFontSize("1rem")]) {
    assert.equal(scaleFontSize(value), value);
  }

  assert.equal(scaleLineHeight("calc(var(--spacing) * 7)"), "calc(calc(var(--spacing) * 7) * var(--text-scale))");
  assert.equal(scaleLineHeight("1.6"), "1.6");
});
