import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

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
