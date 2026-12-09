// The check of a word: the offline answer at once, then (if it is not certain) the online one.
// Listens to WORD_SUBMIT, answers with WORD_RESULT; keeps the history of the checked words.
import { HISTORY_KEY } from "../core/config.js";
import { EventTypes } from "../core/event-types.js";
import { spellingVariants } from "./suggest.js";

const SUGGEST_PARALLEL = 6;
const SUGGEST_SHOWN = 5;

export function createLookup({ bus, store, articles, woordenlijst }) {
  let history = [];
  let requestId = 0;

  function loadHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      history = Array.isArray(raw) ? raw.filter((i) => i && typeof i.word === "string" && ["de", "het", "both"].includes(i.article)) : [];
    } catch {
      history = [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {}
  }

  const limit = () => Number(store.getSettings().historySize) || 10;

  function emitHistory() {
    history = history.slice(0, limit());
    saveHistory();
    bus.emit(EventTypes.HISTORY_CHANGED, { items: history.slice() });
  }

  // Only the words that are known go to the history: not a bare guess (a misspelled or unknown word), and not a word that was not found
  function remember(result) {
    if (!result || result.confidence === "low") return;
    history = [{ word: result.word, article: result.article }, ...history.filter((i) => i.word !== result.word)];
    emitHistory();
  }

  // The nouns that are written close to the word: from the dictionary of the program or confirmed by Woordenlijst.org
  async function suggest(word, id) {
    const candidates = spellingVariants(word);
    const found = new Map();
    const queue = [];
    for (const [order, variant] of candidates.entries()) {
      const local = articles.lookup(variant);
      if (local?.source === "dictionary") found.set(local.word, { word: local.word, article: local.article, order });
      else queue.push({ variant, order });
    }
    let next = 0;
    let failed = 0;
    const worker = async () => {
      while (next < queue.length && id === requestId) {
        const { variant, order } = queue[next++];
        const reply = await woordenlijst.lookup(variant);
        if (!reply) failed++;
        else if (!reply.missing && reply.article) {
          const name = reply.form ? reply.lemma : variant;
          if (!found.has(name)) found.set(name, { word: name, article: reply.article, order });
        }
      }
    };
    await Promise.all(Array.from({ length: SUGGEST_PARALLEL }, worker));
    const items = [...found.values()].sort((a, b) => a.order - b.order).slice(0, SUGGEST_SHOWN);
    return { items, failed: queue.length > 0 && failed === queue.length };
  }

  async function check(input) {
    const id = ++requestId;
    const offline = articles.lookup(input);
    if (!offline) {
      bus.emit(EventTypes.WORD_RESULT, { result: null, pending: false });
      return;
    }
    const useOnline = store.getSettings().onlineLookup === "on";
    bus.emit(EventTypes.WORD_RESULT, { result: offline, pending: useOnline });
    if (!useOnline) return remember(offline);

    const reply = await woordenlijst.lookup(offline.word);
    if (id !== requestId) return; // a newer word has been sent
    const state = reply?.missing ? "missing" : reply ? "found" : "offline";
    // The site has no such noun and the program only guesses: no article is given, the close spellings are looked for
    if (state === "missing" && offline.confidence !== "high") {
      bus.emit(EventTypes.WORD_RESULT, { result: null, notFound: offline.word, suggestions: { state: "searching", items: [], failed: false } });
      const { items, failed } = await suggest(offline.word, id);
      if (id !== requestId) return;
      bus.emit(EventTypes.WORD_RESULT, { result: null, notFound: offline.word, suggestions: { state: "done", items, failed } });
      return;
    }
    let online = reply?.missing ? null : reply;
    // Woordenlijst lists rare senses too ("boek" is also "de boek"): a word of the dictionary with one article keeps it
    if (online?.article === "both" && !online.form && offline.source === "dictionary" && offline.article !== "both") online = { article: offline.article, hint: "" };
    if (online?.form) {
      // A form of another noun (a plural): the answer is about the noun itself
      const result = {
        ...offline,
        word: online.lemma,
        article: online.article,
        source: "woordenlijst",
        confidence: "high",
        detail: { plural: offline.word, lemmas: online.lemmas },
        rule: null,
      };
      bus.emit(EventTypes.WORD_RESULT, { result, pending: false, online: state });
      remember(result);
      return;
    }
    const ruleBased = ["diminutive", "compound", "suffix", "prefix"].includes(offline.source) && offline.article === online?.article;
    const result = online
      ? {
          ...offline,
          article: online.article,
          source: "woordenlijst",
          confidence: "high",
          detail: online.hint ? { hint: online.hint } : offline.source === "dictionary" ? offline.detail : {},
          rule: ruleBased ? { source: offline.source, detail: offline.detail, article: offline.article } : null,
        }
      : offline;
    bus.emit(EventTypes.WORD_RESULT, { result, pending: false, online: state });
    remember(result);
  }

  function init() {
    loadHistory();
    bus.on(EventTypes.WORD_SUBMIT, ({ word } = {}) => check(word));
    bus.on(EventTypes.WORD_CLEAR, () => {
      requestId++;
    });
    bus.on(EventTypes.HISTORY_CLEAR, () => {
      history = [];
      emitHistory();
    });
    bus.on(EventTypes.SETTINGS_SAVE, emitHistory);
    emitHistory();
  }

  return { init };
}
