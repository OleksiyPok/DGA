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

// The article from the XML answer: only the nouns written like the searched word are read
export function parseAnswer(xml, query) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Bad XML");
  const wanted = String(query).toLowerCase();
  const found = new Set();
  for (const node of doc.querySelectorAll(":root > found_lemmata")) {
    const { part, details } = parsePartOfSpeech(text(node, "lemma_part_of_speech"));
    if (!part.startsWith("NOU") || text(node, "lemma").toLowerCase() !== wanted) continue;
    const article = articleOfGender(details.gender);
    if (article) found.add(article);
  }
  if (found.has("both") || found.size === 2) return "both";
  return found.size ? [...found][0] : null;
}

export function createWoordenlijst() {
  // Resolves with { article } or null (not found, no network); never rejects
  async function lookup(word, { signal } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
    signal?.addEventListener("abort", () => controller.abort(), { once: true });
    try {
      const url = `${LOOKUP_URL}?${new URLSearchParams({ database: "gig_pro_wrdlst", wordform: word, paradigm: "false", diminutive: "false" })}`;
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const article = parseAnswer(await res.text(), word);
      return article ? { article } : null;
    } catch (err) {
      console.warn("Woordenlijst.org is not available:", err?.message || err);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return { lookup };
}
