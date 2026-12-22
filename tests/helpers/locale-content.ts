import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

const contentRoot = path.join(process.cwd(), "content");

export const readContent = async (file: string): Promise<unknown> => {
  return parse(await readFile(path.join(contentRoot, file), "utf8"));
};

// Every Polish content file that has an English file of the same name in `content/en/`.
export const translatedFiles = [
  "home.yml",
  "about.yml",
  "catalogue.yml",
  "dofinansowania.yml",
  "koncesja.yml",
  "rodo.yml",
  "seo.yml",
  "services/obrobka-metali-skrawaniem-i-laserem.yml",
  "services/projektowanie-systemow-klimatyzacji-i-wentylacji.yml",
  "services/remonty-urzadzen-chlodniczych.yml",
  "services/serwis-24-7.yml",
  "services/uslugi-spawalnicze-i-konstrukcje-stalowe.yml",
];

export interface TextPair {
  path: string;
  pl: unknown;
  en: unknown;
}

// Walks both records together and returns each pair of values; a missing key, an extra
// key or a different number of items is returned as a pair with `undefined`.
export const pairValues = (pl: unknown, en: unknown, at = ""): TextPair[] => {
  if (pl && en && typeof pl === "object" && typeof en === "object") {
    const keys = [...new Set([...Object.keys(pl), ...Object.keys(en)])];

    return keys.flatMap((key) => pairValues(
      (pl as Record<string, unknown>)[key],
      (en as Record<string, unknown>)[key],
      at ? `${at}.${key}` : key,
    ));
  }

  return [{ path: at, pl, en }];
};

const months: Array<[number, RegExp]> = [
  [1, /\b(?:stycznia|January)\b/g], [2, /\b(?:lutego|February)\b/g], [3, /\b(?:marca|March)\b/g],
  [4, /\b(?:kwietnia|April)\b/g], [5, /\b(?:maja|May)\b/g], [6, /\b(?:czerwca|June)\b/g],
  [7, /\b(?:lipca|July)\b/g], [8, /\b(?:sierpnia|August)\b/g], [9, /\b(?:września|September)\b/g],
  [10, /\b(?:października|October)\b/g], [11, /\b(?:listopada|November)\b/g], [12, /\b(?:grudnia|December)\b/g],
];

// Figures of a text without the notation of its language, sorted, because the word
// order differs: "1 846 390,00 PLN" and "PLN 1,846,390.00" both give ["1846390.00"].
export const figures = (text: string, locale: "pl" | "en") => {
  const plain = months
    .reduce((value, [number, name]) => value.replace(name, String(number)), text)
    .replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g, (_, day, month, year) => `${+day} ${+month} ${year}`);
  const normalized = locale === "pl"
    ? plain.replace(/(?<=\d)[ \u00a0](?=\d{3}(?!\d))(?<!\d{4} )/g, "").replace(/(?<=\d),(?=\d)/g, ".")
    : plain.replace(/(?<=\d),(?=\d{3}(?!\d))/g, "");

  return (normalized.match(/\d+(?:\.\d+)?/g) ?? []).sort();
};

const properNames = [
  "Żorach", "Żory", "Wodzisław", "Górnicza", "Górniczej", "Śląskie", "Śląski", "Pszów", "RDOŚ", "Środowiska",
  "#FunduszeEuropejskie",
];

const polishWords = /\b(?:oraz|jest|dla|przez|firma|firmy|usługi|produkty|agregat\w*|chłodn\w*|parownik\w*|wentylator\w*|zobacz|strona|przemysł\w*|górnic\w*|dokumenty|koncesja|szkic|wersja|zapytanie|umowa|projektu|lub|nie|się)\b/i;

export const polishRemains = (text: string) => {
  const withoutNames = properNames.reduce((value, name) => value.replaceAll(name, ""), text);

  return withoutNames.match(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„]/)?.[0] ?? withoutNames.match(polishWords)?.[0];
};
