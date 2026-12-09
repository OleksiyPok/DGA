// The online check: the article of a noun from Woordenlijst.org (Woordenlijst Nederlandse Taal, © Nederlandse Taalunie).
// The same request as in DGV: find_wordform, the answer is XML with <found_lemmata> entries.
// A noun has the part of speech "NOU-C(gender=n)": gender n -> "het", m / f / c -> "de".
import { LOOKUP_TIMEOUT_MS, LOOKUP_URL } from "../core/config.js";

const text = (node, name) => node.querySelector(`:scope > ${name}`)?.textContent.trim() || "";

// "NOU-C(gender=m,number=sg)" -> { part: "NOU-C", details: { gender: "m", number: "sg" } }
export function parsePartOfSpeech(value) {
  const [part, rest = ""] = String(value || "").split("(");
  const details = {};
  for (const pair of rest.replace(/\)$/, "").split(",")) {
    const [key, val] = pair.split("=");
    if (key && val) details[key.trim()] = val.trim();
  }
  return { part: part.trim(), details };
}

// "n" -> het; "m", "f", "c" -> de; "n/m" (both kinds) -> both; null when there is no gender
export function articleOfGender(gender) {
  const kinds = String(gender || "")
    .split(/[/|]/)
    .map((g) => g.trim())
    .filter(Boolean);
  if (!kinds.length) return null;
  const het = kinds.includes("n");
  const de = kinds.some((g) => g !== "n");
  if (het && de) return "both";
  return het ? "het" : "de";
}

// The answer from the XML: { article, hint } or null. Only the nouns written like the searched word are read.
// hint = the meaning of every article when the word has both ("de bal (voorwerp) / het bal (danspartij)"), else "".
export function parseAnswer(xml, query) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Bad XML");
  const wanted = String(query).toLowerCase();
  const senses = []; // { article, lemma, gloss }
  for (const node of doc.querySelectorAll(":root > found_lemmata")) {
    const { part, details } = parsePartOfSpeech(text(node, "lemma_part_of_speech"));
    const lemma = text(node, "lemma");
    if (!part.startsWith("NOU") || lemma.toLowerCase() !== wanted) continue;
    const article = articleOfGender(details.gender);
    if (article) senses.push({ article, lemma, gloss: text(node, "gloss") });
  }
  if (!senses.length) return parseForm(doc, wanted);
  const articles = new Set(senses.map((x) => x.article));
  const article = articles.size > 1 || articles.has("both") ? "both" : [...articles][0];
  const hint =
    article === "both" && senses.every((x) => x.gloss && x.article !== "both")
      ? senses.map((x) => `${x.article} ${x.lemma} (${x.gloss})`).join(" / ")
      : "";
  return { article, hint };
}

// The word is not a noun of its own (e.g. a plural: "huizen"): the nouns it is a form of ("huis").
// -> { article, hint, lemma, form: true } or null
function parseForm(doc, wanted) {
  const nouns = [];
  for (const node of doc.querySelectorAll(":root > found_lemmata")) {
    const { part, details } = parsePartOfSpeech(text(node, "lemma_part_of_speech"));
    const lemma = text(node, "lemma");
    const article = articleOfGender(details.gender);
    if (part.startsWith("NOU") && article && lemma.toLowerCase() !== wanted && !nouns.some((n) => n.lemma === lemma && n.article === article)) nouns.push({ article, lemma });
  }
  if (!nouns.length) return null;
  const articles = new Set(nouns.map((n) => n.article));
  const article = articles.size > 1 || articles.has("both") ? "both" : [...articles][0];
  const lemmas = [...new Set(nouns.map((n) => n.lemma))];
  return { article, hint: "", lemma: lemmas[0], lemmas, form: true };
}

export function createWoordenlijst() {
  // Resolves with { article }, { missing: true } (the site answered: no such noun) or null (no network); never rejects
  async function lookup(word, { signal } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
    signal?.addEventListener("abort", () => controller.abort(), { once: true });
    try {
      const url = `${LOOKUP_URL}?${new URLSearchParams({ database: "gig_pro_wrdlst", wordform: word, paradigm: "false", diminutive: "false" })}`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseAnswer(await res.text(), word) || { missing: true };
    } catch (err) {
      console.warn("Woordenlijst.org is not available:", err?.message || err);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return { lookup };
}
