const MAX_LENGTH = 160;

// A search-result description made from page copy: whole sentences that fit,
// or the first sentence cut at a word.
export const summarize = (paragraphs: string[]) => {
  // Non-breaking spaces stay; `plainSpaces` replaces them where a text is not laid out.
  const text = paragraphs.join(" ").replace(/[ \t\r\n]+/g, " ").trim();

  if (text.length <= MAX_LENGTH) {
    return text;
  }

  const sentences = text.split(/(?<=[.!?])(?<!\b(?:np|tzw|e\.g|i\.e)\.) (?=\p{Lu})/u);
  let description = "";

  for (const sentence of sentences) {
    const longer = description ? `${description} ${sentence}` : sentence;

    if (longer.length > MAX_LENGTH) break;
    description = longer;
  }

  // The cut also drops short words left at the end, such as "i", "w" or "for".
  return description || `${text.slice(0, MAX_LENGTH - 1).replace(/[\s,;:(–-]+\S*$/, "").replace(/(?:[\s,;:(–-]+\p{Ll}{1,3})+$/u, "")}…`;
};
