import assert from "node:assert/strict";
import test from "node:test";

import { serviceLayoutSlugs } from "../data/services.ts";
import { buildSearchSections } from "../server/utils/search-sections.ts";
import { loadSearchSources } from "./helpers/search-sources.ts";

const pageRoutes = ["/", "/o-firmie", "/uslugi", "/produkty", "/dofinansowania", "/rodo", "/koncesja"];

test("generated search sections link only to existing routes and anchors", async () => {
  const sources = await loadSearchSources();
  // Each category and family is a page; its models are anchors on it.
  const cataloguePages = Object.fromEntries(sources.catalogue
    .flatMap((category) => [category, ...(category.groups ?? [])])
    .map((branch) => [`/produkty/${branch.slug}`, new Set((branch.entries ?? []).map((entry) => entry.id))]));
  const pageAnchors: Record<string, Set<string>> = {
    "/uslugi": new Set(serviceLayoutSlugs),
    "/": new Set(["zakres", "kontakt"]),
    "/o-firmie": new Set(["historia"]),
    ...cataloguePages,
  };

  const sections = buildSearchSections(sources);

  assert.ok(sections.length > 50, "the index should cover every page");
  const routes = [...pageRoutes, ...Object.keys(cataloguePages)];
  for (const route of routes) {
    assert.ok(sections.some((section) => section.id === route), `missing page entry: ${route}`);
  }

  for (const section of sections) {
    const [route, anchor] = section.id.split("#");

    assert.ok(routes.includes(route!), `unknown route: ${section.id}`);
    assert.ok(section.title.trim(), `empty title for ${section.id}`);
    if (anchor) {
      assert.ok(pageAnchors[route!]?.has(anchor), `unknown anchor: ${section.id}`);
    }
  }
});

test("published Studio content flows into the search index", async () => {
  const sources = await loadSearchSources();
  const company = sources.company!;
  const firstService = sources.services[0]!;

  const sections = buildSearchSections({
    ...sources,
    company: { ...company, phone: "+48 11 222 33 44" },
    services: [{ ...firstService, label: "Usługa po edycji w Studio" }, ...sources.services.slice(1)],
  });

  const contact = sections.find((section) => section.id === "/#kontakt");
  assert.match(contact?.content ?? "", /\+48 11 222 33 44/);
  assert.match(contact?.content ?? "", new RegExp(company.serviceHotline.phone.replace(/[+()]/g, "\\$&")));

  const service = sections.find((section) => section.id === `/uslugi#${firstService.slug}` && section.level === 2);
  assert.equal(service?.title, "Usługa po edycji w Studio");
  assert.ok(
    sections.some((section) => section.titles.includes("Usługa po edycji w Studio")),
    "sub-sections should carry the edited service label as breadcrumb",
  );
});

test("product entries carry the published product copy", async () => {
  const sources = await loadSearchSources();
  // No published product has its own copy at the moment, so the test supplies one.
  const product = { ...sources.products[0]!, lead: "Opis dodany w\nStudio." };

  const section = buildSearchSections({ ...sources, products: [product, ...sources.products.slice(1)] })
    .find((item) => item.id.endsWith(`#${product.cataloguePlacement.entryId}`));

  assert.ok(section, `missing product entry ${product.cataloguePlacement.entryId}`);
  assert.ok(section.content.includes(product.lead.replace(/\s+/g, " ").trim()));
});

test("company page entries follow the about record and the visible timeline", async () => {
  const sources = await loadSearchSources();
  const about = sources.about!;
  const timeline = [
    ...about.timeline,
    { year: "2099", title: "Etap poza osią czasu" },
  ];

  const sections = buildSearchSections({
    ...sources,
    about: {
      ...about,
      profile: { ...about.profile, title: "Nagłówek po edycji w Studio" },
      timeline,
    },
  });

  const page = sections.find((section) => section.id === "/o-firmie" && section.level === 1);
  assert.match(page?.content ?? "", /Nagłówek po edycji w Studio/);

  const history = sections.find((section) => section.id === "/o-firmie#historia");
  for (const milestone of timeline.slice(0, 5)) {
    assert.ok(history?.content.includes(milestone.title), `missing milestone ${milestone.title}`);
  }
  assert.ok(!history?.content.includes("Etap poza osią czasu"), "hidden milestones must not be indexed");

  const home = sections.find((section) => section.id === "/");
  for (const metric of about.metrics.slice(0, 3)) {
    assert.ok(home?.content.includes(metric.value), `missing hero figure ${metric.value}`);
  }
});

test("homepage scope cards in the index follow home.yml", async () => {
  const sources = await loadSearchSources();
  const [first, ...rest] = sources.scopeItems;

  const sections = buildSearchSections({
    ...sources,
    scopeItems: [{ ...first!, title: "Obszar po edycji w Studio", points: ["nowy punkt karty"] }, ...rest],
  });

  const card = sections.find((section) => section.id === "/#zakres" && section.title === "Obszar po edycji w Studio");
  assert.equal(card?.level, 3);
  assert.match(card?.content ?? "", /nowy punkt karty/);
  assert.equal(
    sections.filter((section) => section.id === "/#zakres" && section.level === 3).length,
    sources.scopeItems.length,
  );
});

test("page entries carry the SEO description from seo.yml", async () => {
  const sources = await loadSearchSources();

  const sections = buildSearchSections({
    ...sources,
    pageDescriptions: { ...sources.pageDescriptions, "/uslugi": "Opis SEO po edycji w Studio." },
  });

  const services = sections.find((section) => section.id === "/uslugi" && section.level === 1);
  assert.ok(services?.content.startsWith("Opis SEO po edycji w Studio."));
  assert.ok(
    sections.filter((section) => section.level > 1).every((section) => !section.content.includes("Opis SEO po edycji")),
    "only page-level entries get the SEO description",
  );
});

test("funding and RODO entries follow their Studio documents", async () => {
  const sources = await loadSearchSources();
  const funding = sources.funding!;
  const [firstProject, ...otherProjects] = funding.projects;

  const sections = buildSearchSections({
    ...sources,
    funding: {
      ...funding,
      projects: [
        { ...firstProject!, name: "Projekt po edycji w Studio" },
        ...otherProjects,
      ],
    },
    rodo: { ...sources.rodo!, items: [...sources.rodo!.items, "Nowy punkt klauzuli"] },
  });

  const projects = sections.filter((section) => section.id === "/dofinansowania" && section.level === 2);
  assert.equal(projects.length, funding.projects.length);
  assert.equal(projects[0]?.title, "Projekt po edycji w Studio");
  assert.ok(projects.every((section) => !/^[a-z0-9-]+$/.test(section.title)), "project entries need readable titles");

  const rodo = sections.find((section) => section.id === "/rodo");
  assert.match(rodo?.content ?? "", /Nowy punkt klauzuli/);
});
