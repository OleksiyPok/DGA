// The spellings close to a word that is not found: one letter missing, extra or swapped, and the usual Dutch confusions (s/z, f/v, ei/ij ...).
// Only candidates: each one is checked in the dictionary of the program or on Woordenlijst.org before it is offered.
const VOWELS = "aeiou";
const SWAPS = [
  ["s", "z"],
  ["z", "s"],
  ["f", "v"],
  ["v", "f"],
  ["c", "k"],
  ["k", "c"],
  ["ei", "ij"],
  ["ij", "ei"],
  ["au", "ou"],
  ["ou", "au"],
  ["ch", "g"],
  ["g", "ch"],
  ["ie", "i"],
  ["i", "ie"],
  ["aa", "a"],
  ["a", "aa"],
  ["ee", "e"],
  ["e", "ee"],
  ["oo", "o"],
  ["o", "oo"],
  ["uu", "u"],
  ["u", "uu"],
];

export const MAX_VARIANTS = 30;

// The candidates in the order of likelihood, without the word itself
export function spellingVariants(word, limit = MAX_VARIANTS) {
  const w = String(word || "");
  const out = new Set();
  const add = (v) => {
    if (v && v !== w && v.length >= 2) out.add(v);
  };
  for (let i = 0; i < w.length; i++) add(w.slice(0, i) + w.slice(i + 1)); // one letter extra
  for (let i = 0; i < w.length - 1; i++) add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); // two letters swapped
  for (const [from, to] of SWAPS) {
    for (let at = w.indexOf(from); at !== -1; at = w.indexOf(from, at + 1)) add(w.slice(0, at) + to + w.slice(at + from.length));
  }
  for (let i = 0; i <= w.length; i++) for (const v of VOWELS) add(w.slice(0, i) + v + w.slice(i)); // one vowel missing
  for (let i = 0; i < w.length; i++) if (VOWELS.includes(w[i])) for (const v of VOWELS) add(w.slice(0, i) + v + w.slice(i + 1)); // another vowel
  return [...out].slice(0, limit);
}
