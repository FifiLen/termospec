// English `#anchor` of every Polish one: page sections, services, catalogue categories,
// families and models. Used to build the English pages and by the language switcher.
// Every Polish anchor needs an entry here (checked in tests/locales.test.ts).
export const englishAnchors: Record<string, string> = {
  // Page sections
  zakres: "scope",
  kontakt: "contact",
  historia: "history",

  // Services
  "projektowanie-systemow-klimatyzacji-i-wentylacji": "air-conditioning-and-ventilation-design",
  "serwis-24-7": "service-24-7",
  "remonty-urzadzen-chlodniczych": "refrigeration-equipment-overhauls",
  "obrobka-metali-skrawaniem-i-laserem": "metalworking",
  "uslugi-spawalnicze-i-konstrukcje-stalowe": "welding-and-steel-structures",

  // Catalogue categories
  "agregaty-chlodnicze": "refrigeration-units",
  "chlodnice-powietrza": "air-coolers",
  "komory-zraszania": "spray-chambers",
  "wymienniki-ciepla": "heat-exchangers",
  parowniki: "evaporators",
  "chlodnice-wyparne-wody": "evaporative-water-coolers",
  "systemy-redukcji-cisnienia": "pressure-reduction-systems",
  "zbiorniki-cisnieniowe": "pressure-vessels",
  "systemy-sterownicze": "control-systems",
  wentylatory: "fans",
  inne: "other",

  // Catalogue families
  "agregaty-sprezarka-tlokowa": "reciprocating-compressor-units",
  "agregaty-sprezarka-srubowa": "screw-compressor-units",
  "agregaty-dwu-sprezarkowe": "twin-compressor-units",
  "agregaty-duzych-mocy": "high-capacity-units",
  "agregaty-malych-mocy": "low-capacity-units",
  "mobilne-urzadzenia-chlodnicze": "mobile-refrigeration-units",
  "parowniki-powietrza": "air-cooling-evaporators",
  "parowniki-wodne": "water-chilling-evaporators",

  // Catalogue models, series and offer lines
  "agregaty-tlokowe-ts-150": "reciprocating-ts-150",
  "agregaty-tlokowe-ts-200": "reciprocating-ts-200",
  "agregaty-tlokowe-ts-250": "reciprocating-ts-250",
  "agregaty-tlokowe-ts-300": "reciprocating-ts-300",
  "agregaty-tlokowe-ts-350": "reciprocating-ts-350",
  "agregaty-tlokowe-ts-400": "reciprocating-ts-400",
  "agregaty-srubowe-ts-300": "screw-ts-300",
  "agregaty-srubowe-ts-350": "screw-ts-350",
  "agregaty-srubowe-ts-400": "screw-ts-400",
  "agregaty-srubowe-ts-450": "screw-ts-450",
  "agregaty-srubowe-ts-500": "screw-ts-500",
  "agregaty-srubowe-ts-550": "screw-ts-550",
  "agregaty-srubowe-ts-600": "screw-ts-600",
  "agregaty-srubowe-ts-650": "screw-ts-650",
  "agregaty-srubowe-ts-700": "screw-ts-700",
  "agregaty-srubowe-ts-750": "screw-ts-750",
  "agregaty-srubowe-ts-800": "screw-ts-800",
  "agregaty-dwu-sprezarkowe-ts-500": "twin-compressor-ts-500",
  "agregaty-dwu-sprezarkowe-ts-600": "twin-compressor-ts-600",
  "agregaty-dwu-sprezarkowe-ts-700": "twin-compressor-ts-700",
  "agregaty-duzych-mocy-ts-990": "high-capacity-ts-990",
  "agregaty-duzych-mocy-ts-1200": "high-capacity-ts-1200",
  "agregaty-duzych-mocy-ts-2000": "high-capacity-ts-2000",
  "agregaty-duzych-mocy-ts-2500": "high-capacity-ts-2500",
  "agregaty-duzych-mocy-ts-3000": "high-capacity-ts-3000",
  "agregaty-malych-mocy-ts1-ts60": "low-capacity-ts1-ts60",
  "chlodnice-powietrza-cpo-30": "air-coolers-cpo-30",
  "chlodnice-powietrza-cpo-50": "air-coolers-cpo-50",
  "chlodnice-powietrza-cp-250": "air-coolers-cp-250",
  "chlodnice-powietrza-cp-300": "air-coolers-cp-300",
  "chlodnice-powietrza-cp-400": "air-coolers-cp-400",
  "chlodnice-powietrza-cp-500": "air-coolers-cp-500",
  "chlodnice-powietrza-inne-moce": "air-coolers-other-capacities",
  "parowniki-powietrza-ts-pb": "air-cooling-evaporators-ts-pb",
  "parowniki-wodne-ts-pp": "water-chilling-evaporators-ts-pp",
  "chlodnice-wyparne-wody-cww-200": "evaporative-water-coolers-cww-200",
  "chlodnice-wyparne-wody-cww-300": "evaporative-water-coolers-cww-300",
  "chlodnice-wyparne-wody-cww-450": "evaporative-water-coolers-cww-450",
  "chlodnice-wyparne-wody-inne-moce": "evaporative-water-coolers-other-capacities",
  "systemy-redukcji-cisnienia-zawory": "pressure-reduction-systems-valves",
  "systemy-redukcji-cisnienia-stacje": "pressure-reduction-systems-stations",
  "systemy-redukcji-cisnienia-podajnik-pompowy": "pressure-reduction-systems-pipe-feeder",
  "zbiorniki-cisnieniowe-skraplacze": "pressure-vessels-condensers",
  "zbiorniki-cisnieniowe-parowniki": "pressure-vessels-evaporators",
  "zbiorniki-cisnieniowe-wymienniki-ciepla": "pressure-vessels-heat-exchangers",
  "inne-punkty-klimatyzacyjne": "other-air-conditioning-points",
  "inne-tamy-wentylacyjne": "other-ventilation-stoppings",
  "inne-redukcja-siarkowodoru": "other-hydrogen-sulphide-reduction",
};

const polishAnchors = Object.fromEntries(
  Object.entries(englishAnchors).map(([polish, english]) => [english, polish]),
);

export const anchorIn = (locale: "pl" | "en", anchor: string): string | undefined => {
  return (locale === "en" ? englishAnchors : polishAnchors)[anchor];
};
