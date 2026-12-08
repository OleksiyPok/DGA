// The check of a word: the offline answer at once, then (if it is not certain) the online one.
// Listens to WORD_SUBMIT, answers with WORD_RESULT; keeps the history of the checked words.
import { HISTORY_KEY } from "../core/config.js";
import { EventTypes } from "../core/event-types.js";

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

  function remember(result) {
    history = [{ word: result.word, article: result.article }, ...history.filter((i) => i.word !== result.word)];
    emitHistory();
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

    let online = await woordenlijst.lookup(offline.word);
    if (id !== requestId) return; // a newer word has been sent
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
      bus.emit(EventTypes.WORD_RESULT, { result, pending: false });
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
    bus.emit(EventTypes.WORD_RESULT, { result, pending: false });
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
