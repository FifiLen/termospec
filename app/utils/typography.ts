const NBSP = "\u00a0";

// A one-letter Polish word ("w", "z", "i"…) preceded by the start of the text,
// whitespace or an opening bracket/quote, and followed by a space.
const ONE_LETTER_WORD = /(?<=^|[\s(„"])([aiouwz]) +(?=\S)/giu;

// Keeps one-letter words on the same line as the word that follows them.
export const bindOneLetterWords = (text: string) => text.replace(ONE_LETTER_WORD, `$1${NBSP}`);

// Applies the rule to every text of a content record at render time, so the
// Studio files keep ordinary spaces. Links and file paths stay unchanged, because
// uploaded file names can contain spaces.
export const withPolishTypography = <T>(value: T): T => {
  if (typeof value === "string") {
    return (/^(?:\/|#|https?:)/.test(value) ? value : bindOneLetterWords(value)) as T;
  }

  if (Array.isArray(value)) {
    return value.map((item) => withPolishTypography(item)) as T;
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withPolishTypography(item)]),
    ) as T;
  }

  return value;
};
