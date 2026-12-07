export const MAX_CAPTION = 40;
export function clampCaption(v: string) {
  const s = v.normalize("NFC");
  const parts = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment)
    : Array.from(s);
  const g = parts.slice(0, MAX_CAPTION);
  return { text: g.join(""), count: g.length };
}
