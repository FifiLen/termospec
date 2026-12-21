import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { filterCatalogueCategories } from "../app/utils/product-catalogue.ts";
import { bindOneLetterWords, withPolishTypography } from "../app/utils/typography.ts";

const contentDirectory = path.join(process.cwd(), "content");

test("one-letter words stay with the following word", () => {
  assert.equal(bindOneLetterWords("Praca w kopalni i w tunelu"), "Praca w\u00a0kopalni i\u00a0w\u00a0tunelu");
  assert.equal(bindOneLetterWords("Klimatyzacja\ni systemy (w tym OZE)"), "Klimatyzacja\ni\u00a0systemy (w\u00a0tym OZE)");
  assert.equal(bindOneLetterWords("Termospec Sp. z o.o."), "Termospec Sp. z\u00a0o.o.");
  assert.equal(bindOneLetterWords("moc 100 kW, oś X, TS-150"), "moc 100 kW, oś X, TS-150");
});

test("typography reaches nested content but leaves links alone", () => {
  const source = {
    title: "O firmie",
    order: 1,
    render: null,
    documents: [{ label: "Karta i opis", file: "/documents/karta i opis.pdf" }],
  };

  assert.deepEqual(withPolishTypography(source), {
    title: "O\u00a0firmie",
    order: 1,
    render: null,
    documents: [{ label: "Karta i\u00a0opis", file: "/documents/karta i opis.pdf" }],
  });
  assert.equal(source.title, "O firmie");
});

test("catalogue search matches labels with non-breaking spaces", () => {
  const categories = withPolishTypography([{
    number: "08",
    label: "Zbiorniki",
    slug: "zbiorniki",
    entries: [{ id: "skraplacze", label: "Skraplacze o mocy 10–4000 kW", kind: "description" as const }],
    groups: [],
  }]);

  assert.equal(filterCatalogueCategories(categories, "skraplacze o mocy").length, 1);
});

test("Polish content uses en dashes and ordinary spaces", async () => {
  const files = (await readdir(contentDirectory, { recursive: true }))
    .filter((file) => file.endsWith(".yml"));

  for (const file of files) {
    const lines = (await readFile(path.join(contentDirectory, file), "utf8")).split("\n");

    lines.forEach((line, index) => {
      const copy = line.replace(/^\s*- /, "");
      const place = `${file}:${index + 1}`;

      assert.ok(!copy.includes("—"), `${place}: em dash`);
      assert.ok(!/\S - \S/.test(copy), `${place}: hyphen used as a dash`);
      assert.ok(!copy.includes("\u00a0"), `${place}: hard spaces are added at render time`);
    });
  }
});
