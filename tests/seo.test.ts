import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

import { summarize } from "../app/utils/summarize.ts";
import { localizedRoutes } from "../data/locales.ts";
import { pageTitleTemplate, seoPageRoutes, standaloneSeoTitlePages } from "../data/seo.ts";
import { seoSchema } from "../schemas/seo.ts";

const seoFiles = ["content/seo.yml", "content/en/seo.yml"];
const readSeo = async (file: string) => {
  return seoSchema.parse(parse(await readFile(path.join(process.cwd(), file), "utf8")));
};

test("every indexable page has an SEO entry in both languages", async () => {
  assert.deepEqual(Object.keys(seoSchema.shape).sort(), Object.keys(seoPageRoutes).sort());
  assert.deepEqual(Object.values(seoPageRoutes).sort(), Object.values(localizedRoutes).map(({ pl }) => pl).sort());

  for (const file of seoFiles) {
    for (const [key, entry] of Object.entries(await readSeo(file))) {
      assert.ok(entry.tytul.trim(), `${file}: ${key} needs a title`);
    }
  }
});

test("every page title names the brand exactly once and fits in search results", async () => {
  const entries = (await Promise.all(seoFiles.map(readSeo))).flatMap((seo) => Object.entries(seo));

  for (const [key, entry] of entries) {
    const standalone = (standaloneSeoTitlePages as readonly string[]).includes(key);
    const title = standalone ? entry.tytul : pageTitleTemplate.replace("%s", entry.tytul);

    assert.equal(title.match(/TERMOSPEC/gi)?.length, 1, `${key}: ${title}`);
    assert.ok(title.length <= 70, `${key} is too long: ${title}`);
  }
});

test("the title template is not set in nuxt.config, where client navigation drops it", async () => {
  assert.doesNotMatch(await readFile(path.join(process.cwd(), "nuxt.config.ts"), "utf8"), /titleTemplate/);
});

test("every catalogue page has its own title and description made from its copy", async () => {
  for (const file of ["content/catalogue.yml", "content/en/catalogue.yml"]) {
    const { categories } = parse(await readFile(path.join(process.cwd(), file), "utf8")) as {
      categories: Array<{ label: string; description?: string[]; groups?: Array<{ label: string; description?: string[] }> }>;
    };
    const branches = categories.flatMap((category) => [category, ...(category.groups ?? [])]);
    const descriptions = branches.flatMap((branch) => {
      return branch.description?.length ? [summarize(branch.description)] : [];
    });

    assert.equal(new Set(branches.map((branch) => branch.label)).size, branches.length);
    assert.equal(new Set(descriptions).size, descriptions.length);
    for (const { label } of branches) {
      assert.ok(pageTitleTemplate.replace("%s", label).length <= 70, `${label} is too long`);
    }
    for (const description of descriptions) {
      assert.ok(description.length > 50 && description.length <= 160, description);
      assert.match(description, /[.!?…]$/);
    }
  }
});

test("a search description keeps whole sentences and does not stop at an abbreviation", () => {
  const long = "Bardzo długi ciąg dalszy opisu, ".repeat(6);

  assert.equal(summarize(["Krótki opis."]), "Krótki opis.");
  assert.equal(summarize(["Opis i\u00a0zakres\n usług."]), "Opis i\u00a0zakres usług.");
  assert.equal(summarize(["Pierwsze zdanie.", `Drugie zdanie: ${long}`]), "Pierwsze zdanie.");
  assert.match(summarize([`Sterowniki, np. Siemens. ${long}`]), /^Sterowniki, np\. Siemens\.$/);
  assert.match(summarize([long]), /^Bardzo.*\p{L}…$/u);
  assert.equal(summarize([`${"a".repeat(150)} i w dalszym ciągu`]), `${"a".repeat(150)}…`);
});
