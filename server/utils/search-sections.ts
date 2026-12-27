
// The site search index is generated from the same sources the pages render
// (Studio collections and the remaining `data/*.ts` modules), so published
// Studio edits reach the search without a hand-maintained mirror.

type Locale = "pl" | "en";

// Page names, addresses and connecting words of the generated entries.
const searchCopy = {
  pl: {
    routes: {
      home: "/", about: "/o-firmie", services: "/uslugi", products: "/produkty",
      funding: "/dofinansowania", privacy: "/rodo", concession: "/koncesja",
    },
    anchors: { scope: "zakres", contact: "kontakt", history: "historia" },
    home: "Strona główna",
    homeLead: "Termospec – systemy chłodzenia i wentylacji dla przemysłu, górnictwa oraz infrastruktury technicznej.",
    scope: "Zakres działalności",
    scopeLead: "Rozwiązania techniczne dla wymagających instalacji.",
    contact: "Kontakt",
    phone: "Telefon",
    fax: "Faks",
    eDelivery: "Adres do doręczeń elektronicznych",
    about: "O firmie",
    profile: "Profil firmy",
    history: "Historia firmy",
    services: "Usługi",
    products: "Produkty",
    catalogueLead: "Katalog produktów Termospec:",
    funding: "Dofinansowania",
    privacy: "RODO",
    concession: "Koncesja",
  },
  en: {
    routes: {
      home: "/en", about: "/en/about", services: "/en/services", products: "/en/products",
      funding: "/en/eu-funding", privacy: "/en/privacy", concession: "/en/concession",
    },
    anchors: { scope: "scope", contact: "contact", history: "history" },
    home: "Home page",
    homeLead: "Termospec – cooling and ventilation systems for industry, mining and technical infrastructure.",
    scope: "What we do",
    scopeLead: "Engineering solutions for demanding installations.",
    contact: "Contact",
    phone: "Telephone",
    fax: "Fax",
    eDelivery: "Electronic delivery address",
    about: "About us",
    profile: "Company profile",
    history: "Company history",
    services: "Services",
    products: "Products",
    catalogueLead: "Termospec product catalogue:",
    funding: "EU funding",
    privacy: "Privacy notice (GDPR)",
    concession: "Concession",
  },
};

type SearchCopy = (typeof searchCopy)[Locale];

export interface SearchSection {
  id: string;
  title: string;
  titles: string[];
  level: number;
  content: string;
}

interface SearchCompany {
  legalName: string;
  address: { street: string; postalCode: string; city: string; country: string };
  phone: string;
  fax?: string;
  eDeliveryAddress?: string;
  email: string;
  serviceHotline: { label: string; phone: string };
  registry: { krs: string; nip: string; regon: string };
}

interface SearchService {
  slug: string;
  label: string;
  intro: string[];
  sections: Array<{ title?: string; paragraphs: string[]; points: string[] }>;
  machines: Array<{ title: string; description: string; specifications: Array<{ label: string; value: string }> }>;
  closing?: string;
  cta?: string;
}

interface SearchAbout {
  profile: {
    title: string;
    lead: string;
    intro: string;
    servicesIntro: string;
    specialties: string[];
    sections: Array<{ title: string; body: string }>;
  };
  metrics: Array<{ value: string; label: string }>;
  timeline: Array<{ year: string; title: string; body?: string }>;
}

interface SearchHeroSlide {
  title: string;
  lead: string;
}

interface SearchScopeItem {
  title: string;
  lead: string;
  points: string[];
}

interface SearchCatalogueEntry {
  id: string;
  label: string;
}

interface SearchCatalogueGroup {
  label: string;
  slug: string;
  note?: string;
  description?: string[];
  specs?: Array<{ label: string; value: string }>;
  entries?: SearchCatalogueEntry[];
}

interface SearchCatalogueCategory {
  label: string;
  slug: string;
  note?: string;
  description?: string[];
  specs?: Array<{ label: string; value: string }>;
  entries?: SearchCatalogueEntry[];
  groups?: SearchCatalogueGroup[];
}

interface SearchProduct {
  title: string;
  category: string;
  // Records without an authored sheet carry only the title and category.
  lead?: string;
  shortDescription?: string;
  applications?: string[];
  features?: string[];
  cataloguePlacement: { entryId: string };
}

interface SearchFunding {
  title: string;
  projects: Array<{
    name: string;
    eyebrow?: string;
    paragraphs: Array<{ text: string; emphasis: boolean }>;
    sections: Array<{ title?: string; paragraphs: string[]; bullets: string[] }>;
    facts: Array<{ label: string; value: string }>;
  }>;
}

interface SearchRodo {
  title: string;
  intro: string;
  items: string[];
}

interface SearchKoncesja {
  title: string;
  paragraphs: string[];
  documents: Array<{ label: string }>;
}

export interface SearchSources {
  funding: SearchFunding | null;
  rodo: SearchRodo | null;
  koncesja: SearchKoncesja | null;
  // SEO description of each page (`content/seo.yml`), keyed by route.
  pageDescriptions: Record<string, string>;
  about: SearchAbout | null;
  company: SearchCompany | null;
  services: SearchService[];
  heroSlides: SearchHeroSlide[];
  scopeItems: SearchScopeItem[];
  catalogue: SearchCatalogueCategory[];
  products: SearchProduct[];
}

// Match what the pages render: the homepage shows three company figures in the
// hero, /o-firmie the first five milestones.
const VISIBLE_HERO_FIGURES = 3;
const VISIBLE_MILESTONES = 5;

const text = (...parts: Array<string | undefined | null | false | string[]>) => {
  return parts
    .flat()
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .join(" ");
};

const section = (
  id: string,
  title: string,
  titles: string[],
  content: string,
): SearchSection => ({ id, title, titles, level: titles.length + 1, content });

const homeSections = (sources: SearchSources, copy: SearchCopy): SearchSection[] => {
  const { home, routes, anchors } = copy;
  const company = sources.company;
  const scopeItems = sources.scopeItems;

  return [
    section(routes.home, home, [], text(
      copy.homeLead,
      sources.heroSlides.map((slide) => text(slide.title, slide.lead)),
      (sources.about?.metrics ?? []).slice(0, VISIBLE_HERO_FIGURES).map((metric) => text(metric.value, metric.label)),
    )),
    section(`${routes.home}#${anchors.scope}`, copy.scope, [home], text(
      copy.scopeLead,
      scopeItems.map((item) => item.title),
    )),
    ...scopeItems.map((item) => section(
      `${routes.home}#${anchors.scope}`,
      item.title,
      [home, copy.scope],
      text(item.lead, item.points),
    )),
    ...(company
      ? [section(`${routes.home}#${anchors.contact}`, copy.contact, [home], text(
          company.legalName,
          `${company.address.street}, ${company.address.postalCode} ${company.address.city}, ${company.address.country}.`,
          `${copy.phone}: ${company.phone}.`,
          company.fax && `${copy.fax}: ${company.fax}.`,
          `E-mail: ${company.email}.`,
          company.eDeliveryAddress && `${copy.eDelivery}: ${company.eDeliveryAddress}.`,
          `${company.serviceHotline.label}: ${company.serviceHotline.phone}.`,
          `KRS ${company.registry.krs}, NIP ${company.registry.nip}, REGON ${company.registry.regon}.`,
        ))]
      : []),
  ];
};

const aboutSections = (about: SearchAbout | null, copy: SearchCopy): SearchSection[] => {
  const { about: page, profile: profileTitle } = copy;
  const route = copy.routes.about;

  if (!about) {
    return [section(route, page, [], "")];
  }

  const { profile } = about;
  const milestones = about.timeline.slice(0, VISIBLE_MILESTONES);

  return [
    section(route, page, [], text(profile.title, profile.lead)),
    section(route, profileTitle, [page], text(profile.intro, profile.servicesIntro, profile.specialties)),
    ...profile.sections.map((item) => section(route, item.title, [page, profileTitle], item.body)),
    ...(milestones.length
      ? [section(`${route}#${copy.anchors.history}`, copy.history, [page], text(
          milestones.map((item) => text(item.year, item.title, item.body)),
        ))]
      : []),
  ];
};

const serviceSections = (services: SearchService[], servicesIntro: string, copy: SearchCopy): SearchSection[] => {
  const page = copy.services;
  const route = copy.routes.services;

  return [
    section(route, page, [], text(
      servicesIntro,
      services.map((service) => service.label),
    )),
    ...services.flatMap((service) => {
      const anchor = `${route}#${service.slug}`;
      const untitled = service.sections.filter((item) => !item.title);
      const titled = service.sections.flatMap((item) => (item.title ? [{ ...item, title: item.title }] : []));

      return [
        section(anchor, service.label, [page], text(
          service.intro,
          untitled.map((item) => text(item.paragraphs, item.points)),
          service.closing,
          service.cta,
        )),
        ...titled.map((item) => section(anchor, item.title, [page, service.label], text(item.paragraphs, item.points))),
        ...service.machines.map((machine) => section(anchor, machine.title, [page, service.label], text(
          machine.description,
          machine.specifications.map((specification) => `${specification.label} ${specification.value}`),
        ))),
      ];
    }),
  ];
};

const productSections = (
  catalogue: SearchCatalogueCategory[],
  products: SearchProduct[],
  copy: SearchCopy,
): SearchSection[] => {
  const page = copy.products;
  const route = copy.routes.products;
  const productByEntry = new Map(products.map((product) => [product.cataloguePlacement.entryId, product]));
  // Categories and families have their own pages; a model is an anchor on one of them.
  const branchPath = (slug: string) => `${route}/${slug}`;
  const entrySection = (entry: SearchCatalogueEntry, branch: string, titles: string[]) => {
    const product = productByEntry.get(entry.id);

    return section(`${branchPath(branch)}#${entry.id}`, entry.label, titles, text(
      product?.title,
      product?.category,
      product?.lead,
      product?.shortDescription,
      product?.applications,
      product?.features,
    ));
  };

  return [
    section(route, page, [], text(
      copy.catalogueLead,
      catalogue.map((category) => category.label),
    )),
    ...catalogue.flatMap((category) => {
      const entries = category.entries ?? [];
      const groups = category.groups ?? [];

      return [
        section(branchPath(category.slug), category.label, [page], text(
          category.note,
          category.description ?? [],
          (category.specs ?? []).map((spec) => `${spec.label}: ${spec.value}`),
          groups.map((group) => group.label),
          entries.map((entry) => entry.label),
        )),
        ...entries.map((entry) => entrySection(entry, category.slug, [page, category.label])),
        ...groups.flatMap((group) => [
          section(branchPath(group.slug), group.label, [page, category.label], text(
            group.note,
            group.description ?? [],
            (group.specs ?? []).map((spec) => `${spec.label}: ${spec.value}`),
            (group.entries ?? []).map((entry) => entry.label),
          )),
          ...(group.entries ?? []).map((entry) => entrySection(entry, group.slug, [page, category.label, group.label])),
        ]),
      ];
    }),
  ];
};

const fundingSections = (funding: SearchFunding | null, copy: SearchCopy): SearchSection[] => {
  const page = copy.funding;
  const route = copy.routes.funding;

  return [
    section(route, page, [], funding?.title ?? ""),
    ...(funding?.projects ?? []).map((project) => section(
      route,
      project.name,
      [page],
      text(
        project.eyebrow,
        project.paragraphs.map((paragraph) => paragraph.text),
        project.sections.map((item) => text(item.title, item.paragraphs, item.bullets)),
        project.facts.map((fact) => (fact.value ? `${fact.label}: ${fact.value}` : fact.label)),
      ),
    )),
  ];
};

const rodoSections = (rodo: SearchRodo | null, copy: SearchCopy): SearchSection[] => [
  section(copy.routes.privacy, rodo?.title ?? copy.privacy, [], text(rodo?.intro, rodo?.items ?? [])),
];

const koncesjaSections = (koncesja: SearchKoncesja | null, copy: SearchCopy): SearchSection[] => [
  section(
    copy.routes.concession,
    koncesja?.title ?? copy.concession,
    [],
    text(koncesja?.paragraphs ?? [], (koncesja?.documents ?? []).map((document) => document.label)),
  ),
];

// Page-level entries start with the page's SEO description, which summarises the page.
const withPageDescription = (entry: SearchSection, description: string | undefined): SearchSection => {
  return entry.level === 1 && description
    ? { ...entry, content: text(description, entry.content) }
    : entry;
};

// `sources` must already be in the given language, with its own anchors.
export const buildSearchSections = (sources: SearchSources, locale: Locale = "pl"): SearchSection[] => {
  const copy = searchCopy[locale];

  return [
    ...homeSections(sources, copy),
    ...aboutSections(sources.about, copy),
    ...serviceSections(sources.services, sources.about?.profile.servicesIntro ?? "", copy),
    ...productSections(sources.catalogue, sources.products, copy),
    ...fundingSections(sources.funding, copy),
    ...rodoSections(sources.rodo, copy),
    ...koncesjaSections(sources.koncesja, copy),
  ].map((entry) => withPageDescription(entry, sources.pageDescriptions[entry.id]));
};
