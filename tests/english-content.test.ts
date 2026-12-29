import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { parse } from "yaml";

import { hasProductContent, toProductFamily } from "../app/utils/product-catalogue.ts";
import { mergeProductTranslation } from "../app/utils/product-translation.ts";
import { englishAnchors } from "../data/anchors.ts";
import { pageOfPath, pathInLocale } from "../data/locales.ts";
import { productSchema } from "../schemas/product.ts";
import { localizeCompany } from "../server/utils/localize.ts";
import { buildSearchSections } from "../server/utils/search-sections.ts";
import { figures, pairValues, polishRemains, readContent, translatedFiles } from "./helpers/locale-content.ts";
import { loadSearchSources } from "./helpers/search-sources.ts";

const contentRoot = path.join(process.cwd(), "content");
const anchorField = /(?:^|\.)(?:slug|id|targetSlug)$/;
const linkField = /Link\.href$|action\.href$/;
const sharedField = /(?:^|\.)(?:number|kind|src|icon|position|presentation|emphasis|href)$/;
// `note` is an internal remark of the client, so the English catalogue leaves it out.
const internalField = /\.note$/;

const englishLink = (href: string) => {
  const [route, anchor] = href.split("#");

  assert.ok(pageOfPath(route!), `unknown link ${href}`);
  const page = pathInLocale(route!, "en");
  return anchor ? `${page}#${englishAnchors[anchor]}` : page;
};

test("every translated Polish file has an English counterpart", async () => {
  const files = (await readdir(contentRoot, { recursive: true })).filter((file) => file.endsWith(".yml"));
  const polish = files.filter((file) => !/^(?:en|products)\//.test(file) && file !== "company.yml");
  const english = files.filter((file) => file.startsWith("en/")).map((file) => file.slice(3));

  assert.deepEqual(polish.sort(), [...translatedFiles].sort());
  assert.deepEqual(english.sort(), [...translatedFiles].sort());
});

for (const file of translatedFiles) {
  test(`en/${file} matches the Polish structure, figures and links`, async () => {
    const pairs = pairValues(await readContent(file), await readContent(`en/${file}`));

    for (const { path: at, pl, en } of pairs) {
      const place = `${file}: ${at}`;

      if (internalField.test(at)) continue;

      assert.notEqual(pl, undefined, `${place}: only in English`);
      assert.notEqual(en, undefined, `${place}: not translated`);

      if (typeof pl !== "string" || typeof en !== "string") {
        assert.equal(en, pl, place);
        continue;
      }

      if (anchorField.test(at)) {
        assert.equal(en, englishAnchors[pl], place);
      } else if (linkField.test(at)) {
        assert.equal(en, englishLink(pl), place);
      } else if (sharedField.test(at) && !/[ąćęłńóśźż]/i.test(pl)) {
        assert.equal(en, pl, place);
      } else {
        assert.equal(Boolean(en.trim()), Boolean(pl.trim()), `${place}: empty text`);
        // "X Wydział" is written as "10th Commercial Division".
        assert.deepEqual(figures(en.replace("10th", ""), "en"), figures(pl, "pl"), `${place}: ${en}`);
        assert.equal(polishRemains(en), undefined, `${place}: ${en}`);
      }
    }
  });
}

test("key parameters in the English catalogue repeat figures from its descriptions", async () => {
  type Branch = { slug: string; description?: string[]; specs?: Array<{ value: string }>; groups?: Branch[] };
  const { categories } = await readContent("en/catalogue.yml") as { categories: Branch[] };
  // Sent by the client as a list of parameters (e-mail of 2026-12-29), not in the text.
  const listedByClient: Record<string, string[]> = { "heat-exchangers": ["160", "4000"] };

  for (const branch of categories.flatMap((category) => [category, ...(category.groups ?? [])])) {
    const source = new Set([
      ...figures((branch.description ?? []).join(" "), "en"),
      ...(listedByClient[branch.slug] ?? []),
    ]);

    for (const spec of branch.specs ?? []) {
      for (const figure of figures(spec.value, "en")) {
        assert.ok(source.has(figure), `${branch.slug}: ${figure} is not in the description`);
      }
    }
  }
});

test("every product with an authored sheet has a published, current English sheet", async () => {
  const directory = path.join(contentRoot, "products");

  for (const file of (await readdir(directory)).filter((name) => /\.(?:ya?ml|json)$/.test(name))) {
    const product = productSchema.parse(parse(await readFile(path.join(directory, file), "utf8")));

    if (product.status !== "published" || !hasProductContent(toProductFamily(product, product.title))) continue;

    const { entryId } = product.cataloguePlacement;
    const translation = JSON.parse(
      await readFile(path.join(contentRoot, `product-translations/en/${entryId}.json`), "utf8"),
    );

    assert.equal(translation.status, "published", entryId);
    // Throws when the structure, the figures or the Polish revision differ.
    const english = mergeProductTranslation(product, translation);
    for (const { path: at, en } of pairValues({}, english)) {
      if (typeof en === "string" && !/Slug$|entryId$|src$|file$|image$|heroImage$/i.test(at)) {
        assert.equal(polishRemains(en), undefined, `${entryId}: ${at}: ${en}`);
      }
    }
  }
});

test("company data keeps its figures and loses only the Polish words", async () => {
  const company = await readContent("company.yml") as Parameters<typeof localizeCompany>[0];
  const english = localizeCompany(company, "en");

  assert.deepEqual(localizeCompany(company, "pl"), company);
  assert.equal(english.phone, company.phone);
  assert.equal(english.email, company.email);
  assert.equal(english.serviceHotline.phone, company.serviceHotline.phone);
  assert.deepEqual(
    { ...english.registry, shareCapital: "" },
    { ...company.registry, shareCapital: "" },
  );
  assert.equal(english.registry.shareCapital, "PLN 100,000");
  assert.equal(english.fax, company.fax?.replace("wew.", "ext."));
  assert.equal(english.address.country, "Poland");
});

test("the English search index covers the same entries as the Polish one", async () => {
  const polish = buildSearchSections(await loadSearchSources());
  const english = buildSearchSections(await loadSearchSources("en"), "en");

  assert.equal(english.length, polish.length);
  english.forEach((section, index) => {
    const [route, anchor] = polish[index]!.id.split("#");
    const expected = englishLink(route!) + (anchor ? `#${englishAnchors[anchor]}` : "");

    assert.equal(section.id, expected);
    assert.equal(section.level, polish[index]!.level);
    assert.equal(polishRemains([section.title, ...section.titles, section.content].join(" ")), undefined, section.id);
  });
});
