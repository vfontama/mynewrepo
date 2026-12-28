/** Lower case without accents, so "Acibadem" finds "Acıbadem" and "Koc" finds "Koç". */
export const fold = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase();

const words = (s: string) =>
  fold(s).split(/\s+/).map((w) => w.replace(/^[,.?!'"’“”]+|[,.?!'"’“”]+$/g, '')).filter(Boolean);

/** True when every typed word appears somewhere in the text, in any order. */
export const hasAllWords = (text: string, query: string) => {
  const where = fold(text);
  return words(query).every((w) => where.includes(w));
};

// Words people add that don't say which part of the body they mean.
const general = new Set([
  'a', 'an', 'and', 'best', 'care', 'clinic', 'disease', 'doctor', 'doctors', 'for', 'hospital', 'hospitals', 'i', 'in', 'my', 'need',
  'of', 'operation', 'or', 'pain', 'problem', 'problems', 'specialist', 'surgeon', 'surgery', 'the', 'treatment', 'with',
]);
const singular = (w: string) => (w.length > 3 ? w.replace(/s$/, '') : w);

/** How many of the typed words start a word in the text. General words count only when nothing else was typed. */
export const wordScore = (text: string, query: string) => {
  const typed = words(query);
  const telling = typed.filter((w) => !general.has(w));
  const parts = words(text).flatMap((w) => [w, ...w.split('-')]);
  return (telling.length ? telling : typed).filter((w) => parts.some((p) => p.startsWith(w) || singular(p) === singular(w))).length;
};
