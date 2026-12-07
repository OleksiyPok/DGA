// The article finder (offline): the article of a Dutch noun by the dictionary and by the rules.
// lookup(input) -> { word, article: "de" | "het" | "both", source, confidence, detail }
//   source:     "dictionary" | "diminutive" | "compound" | "suffix" | "prefix" | "default"
//   confidence: "high" | "medium" | "low"
//   detail:     { suffix } | { part, partArticle } | { hint }
import { BOTH_WORDS, DE_WORDS, DIMINUTIVE_ENDINGS, GE_PREFIX, HET_WORDS, SUFFIX_RULES } from "./articles-data.js";

const MIN_COMPOUND_PART = 3;
const MIN_COMPOUND_HEAD = 2;
const ARTICLE_PREFIX = /^(de|het|'t|een)\s+/i;
const WORD_PATTERN = /^[\p{L}][\p{L}'’-]*$/u;

// "Café" -> "cafe": the dictionary is written without accents
const fold = (w) => w.normalize("NFD").replace(/[̀-ͯ]/g, "");

// The word as it is checked: trimmed, in lower case, without a leading article. null when it is not a single word.
export function normalizeWord(input) {
  let w = String(input ?? "").trim().toLowerCase();
  w = w.replace(ARTICLE_PREFIX, "").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
  return w && WORD_PATTERN.test(w) ? w : null;
}

export function createArticles() {
  const dictionary = new Map();
  for (const w of DE_WORDS) dictionary.set(fold(w), "de");
  for (const w of HET_WORDS) dictionary.set(fold(w), "het");

  const make = (word, article, source, confidence, detail = {}) => ({ word, article, source, confidence, detail });

  // The longest ending of the word that is a known noun: "voordeur" -> "deur"
  function findCompoundPart(key) {
    for (let start = MIN_COMPOUND_HEAD; start <= key.length - MIN_COMPOUND_PART; start++) {
      const part = key.slice(start);
      if (BOTH_WORDS[part]) continue;
      const article = dictionary.get(part);
      if (article) return { part, article };
    }
    return null;
  }

  function findSuffixRule(key) {
    let best = null;
    for (const rule of SUFFIX_RULES) {
      const [suffix, , , minLength] = rule;
      if (key.length >= minLength && key.endsWith(suffix) && (!best || suffix.length > best[0].length)) best = rule;
    }
    return best;
  }

  function lookup(input) {
    const word = normalizeWord(input);
    if (!word) return null;
    const key = fold(word);

    if (BOTH_WORDS[key]) return make(word, "both", "dictionary", "high", { hint: BOTH_WORDS[key] });

    const known = dictionary.get(key);
    if (known) return make(word, known, "dictionary", "high");

    // A diminutive (-je, -tje, ...) is always "het"
    const ending = DIMINUTIVE_ENDINGS.find((e) => key.length > e.length + 1 && key.endsWith(e));
    if (ending) return make(word, "het", "diminutive", "high", { suffix: ending });

    // A compound takes the article of its last part: "voordeur" -> de deur
    const compound = findCompoundPart(key);
    if (compound) return make(word, compound.article, "compound", "medium", { part: compound.part, partArticle: compound.article });

    const rule = findSuffixRule(key);
    if (rule) return make(word, rule[1], "suffix", rule[2], { suffix: "-" + rule[0] });

    if (key.length >= GE_PREFIX.minLength && key.startsWith(GE_PREFIX.prefix)) {
      return make(word, GE_PREFIX.article, "prefix", GE_PREFIX.confidence, { suffix: GE_PREFIX.prefix + "-" });
    }

    // Most Dutch nouns are "de"
    return make(word, "de", "default", "low");
  }

  return { lookup, normalizeWord };
}
