import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const css = await readFile(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "../app/assets/css/main.css"),
  "utf8",
);

// `clamp(min rem, fixed px + vw, max rem)` on a 1920 px screen, as the visitor sees it.
const sizeOnScreen = (value: string, zoom: number) => {
  const match = value.match(/^clamp\(([\d.]+)rem, ([\d.]+)px \+ ([\d.]+)vw, ([\d.]+)rem\)$/);
  assert.ok(match, `${value}: text in vw alone does not react to the browser zoom`);

  const [min = 0, fixed = 0, fluid = 0, max = 0] = match.slice(1).map(Number);
  const width = 1920 / zoom;
  const rem = Math.max(16, width / 120);
  return zoom * Math.min(max * rem, Math.max(min * rem, fixed + (fluid * width) / 100));
};

test("text reacts to the browser zoom on a desktop", () => {
  const sizes = [...css.matchAll(/@utility (type-[a-z]+) \{[^}]*?font-size: ([^;]+);/g)]
    .map(([, name = "", value = ""]) => ({ name, value }));
  assert.equal(sizes.length, 6);

  for (const { name, value } of sizes) {
    const normal = sizeOnScreen(value, 1);
    assert.ok(sizeOnScreen(value, 0.75) < normal * 0.92, `${name}: 75%`);
    assert.ok(sizeOnScreen(value, 1.25) > normal * 1.08, `${name}: 125%`);
    assert.ok(sizeOnScreen(value, 1.5) > normal * 1.18, `${name}: 150%`);
  }
});
