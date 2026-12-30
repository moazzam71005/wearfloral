/** Lower case without accents, so "bareeze" finds "Bareezé". */
function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** True when every word of the query appears somewhere in the fields, in any order. */
export function matchesSearch(fields: string[], query: string): boolean {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  const text = normalise(fields.join(" "));
  return words.every((word) => text.includes(word));
}
