import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

import { withPolishTypography } from "../app/utils/typography.ts";
import { anchorIn, englishAnchors } from "../data/anchors.ts";
import { localeOfPath, localizedLinks, localizedRoutes, pageOfPath, pathInLocale } from "../data/locales.ts";
import { en } from "../data/messages/en.ts";
import { pl } from "../data/messages/pl.ts";
import { searchQuickLinks } from "../data/search.ts";
import { serviceLayoutSlugs } from "../data/services.ts";
import { pairValues, polishRemains, readContent } from "./helpers/locale-content.ts";

// Texts built from arguments are checked with sample values.
const resolved = (messages: unknown): unknown => {
  if (typeof messages === "function") return messages(3, 5);
  if (Array.isArray(messages)) return messages.map(resolved);
  if (messages && typeof messages === "object") {
    return Object.fromEntries(Object.entries(messages).map(([key, value]) => [key, resolved(value)]));
  }
  return messages;
};

test("each address leads to the same page in the other language and back", () => {
  for (const [page, routes] of Object.entries(localizedRoutes)) {
    assert.equal(pageOfPath(routes.pl), page);
    assert.equal(pageOfPath(`${routes.en}/`), page);
    assert.equal(pathInLocale(routes.pl, "en"), routes.en);
    assert.equal(pathInLocale(routes.en, "pl"), routes.pl);
    assert.equal(localeOfPath(routes.pl), "pl");
    assert.equal(localeOfPath(routes.en), "en");
  }

  assert.equal(localeOfPath("/en/unknown"), "en");
  assert.equal(localeOfPath("/energia"), "pl");
  assert.equal(pathInLocale("/en/unknown", "pl"), "/");
  assert.equal(pageOfPath("/produkty/wentylatory/"), "products");
  assert.equal(pathInLocale("/produkty/wentylatory/", "en"), "/en/products/fans");
  assert.equal(pathInLocale("/en/products/fans", "pl"), "/produkty/wentylatory");
  assert.equal(pathInLocale("/en/products/fans", "en"), "/en/products/fans");
  assert.equal(pathInLocale("/produkty/unknown", "en"), "/en/products");
  assert.deepEqual([localizedLinks.pl.contact, localizedLinks.en.contact], ["/#kontakt", "/en#contact"]);
});

test("every Polish anchor has one English anchor", async () => {
  const { categories } = await readContent("catalogue.yml") as {
    categories: Array<{ slug: string; entries?: Array<{ id: string }>; groups?: Array<{ slug: string; entries?: Array<{ id: string }> }> }>;
  };
  const anchors = [
    ...serviceLayoutSlugs,
    ...categories.flatMap((category) => [category, ...(category.groups ?? [])]).flatMap((branch) => {
      return [branch.slug, ...(branch.entries ?? []).map((entry) => entry.id)];
    }),
  ];

  for (const anchor of anchors) {
    assert.ok(englishAnchors[anchor], `data/anchors.ts has no English anchor for ${anchor}`);
    assert.equal(anchorIn("pl", anchorIn("en", anchor)!), anchor);
  }
  assert.equal(new Set(Object.values(englishAnchors)).size, Object.keys(englishAnchors).length);
});

test("interface texts exist in both languages, without Polish in English", () => {
  const pairs = pairValues(
    { messages: resolved(pl), search: searchQuickLinks.pl },
    { messages: resolved(en), search: searchQuickLinks.en },
  );

  for (const { path: at, pl: polish, en: english } of pairs) {
    assert.ok(typeof polish === "string" && polish.trim(), `${at}: missing Polish text`);
    assert.ok(typeof english === "string" && english.trim(), `${at}: missing English text`);
    if (at !== "messages.language.switchTo") {
      assert.equal(polishRemains(english), undefined, `${at}: ${english}`);
    }
  }
});

test("Polish interface texts keep one-letter words with the next word", () => {
  // Screen-reader, e-mail and tab texts are not laid out, so they keep ordinary spaces.
  const plain = new RegExp(`^(?:${[
    "common.headquartersAlt", "seo.ogImageAlt", "footer.navigation", "services.metalImageAlt",
    "search.*", "home.heading", "home.hero.*", "contact.mail.*", "about.pageLabel",
    "concession.opensInNewTab", "catalogue.searchLabel", "catalogue.breadcrumb",
    "catalogue.familiesIn", "catalogue.types.*",
  ].join("|")})$`);

  for (const { path: at, pl: text } of pairValues(resolved(pl), resolved(pl))) {
    if (!plain.test(at)) {
      assert.equal(text, withPolishTypography(text), at);
    }
  }
});

test("components take their texts and links from the language files", async () => {
  const files = (await readdir(path.join(process.cwd(), "app"), { recursive: true }))
    .filter((file) => file.endsWith(".vue"))
    // Studio tools stay Polish; the other two sections are not shown on the site.
    .filter((file) => !/ProductJsonImporter|studio-login|HomePartners|HomeProcess/.test(file));

  for (const file of files) {
    const source = (await readFile(path.join(process.cwd(), "app", file), "utf8"))
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");

    assert.doesNotMatch(source, /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/, `${file}: Polish text in a component`);
    assert.doesNotMatch(source, /(?:\sto|href)="\/(?!\/)/, `${file}: link without a language`);
  }
});
