// The main page: the input of the word, the answer (de / het) and the history of the checked words.
import { EventTypes } from "../core/event-types.js";

export function createUiLookup(ctx) {
  const { bus, elements: E, view, utils } = ctx;

  const t = (key) => view.texts[key] || "";

  // The rule behind the answer: { source, detail, article } -> text (empty if there is no rule to tell)
  function ruleText(r) {
    const d = r.detail || {};
    switch (r.source) {
      case "dictionary":
        return r.article === "both" ? t("reasonBoth") : t("reasonDictionary");
      case "diminutive":
        return utils.fillTemplate(t("reasonDiminutive"), { suffix: "-" + d.suffix });
      case "compound":
        return utils.fillTemplate(t("reasonCompound"), { part: d.part, article: d.partArticle });
      case "suffix":
        return utils.fillTemplate(t("reasonSuffix"), { suffix: d.suffix, article: r.article });
      case "prefix":
        return utils.fillTemplate(t("reasonPrefix"), { suffix: d.suffix });
      case "default":
        return t("reasonDefault");
      default:
        return "";
    }
  }

  // The explanation of the answer. An answer of Woordenlijst.org has a rule only if the rules agree with it
  function reasonText(r) {
    if (r.source === "woordenlijst" && r.detail?.plural) return utils.fillTemplate(t("reasonPlural"), { plural: r.detail.plural, word: r.detail.lemmas.join(" / ") });
    if (r.source === "woordenlijst") return r.rule ? ruleText(r.rule) : "";
    return ruleText(r);
  }

  // No word yet: the block stays, with "de / het" in the colour of the placeholder of the input
  function showEmpty() {
    E.resultBlock.hidden = false;
    E.resultBlock.dataset.article = "none";
    E.resultBlock.dataset.empty = "true";
    const line = document.createElement("div");
    line.className = "result-line result-placeholder";
    line.textContent = "de / het";
    E.resultLines.replaceChildren(line);
    E.resultSuggestions.replaceChildren();
    E.resultReason.textContent = "";
    E.resultHint.textContent = "";
    E.resultConfidence.textContent = "";
    E.resultStatus.textContent = "";
  }

  // The word is not on Woordenlijst.org: no article, only the close spellings that were found there
  function renderNotFound({ notFound, suggestions }) {
    E.resultBlock.dataset.article = "none";
    const line = document.createElement("div");
    line.className = "result-line";
    line.textContent = notFound;
    E.resultLines.replaceChildren(line);
    E.resultReason.textContent = utils.fillTemplate(t("notFoundWord"), { word: notFound });
    E.resultConfidence.textContent = "";
    E.resultStatus.textContent = "";
    const { state, items, failed } = suggestions;
    if (state === "searching") E.resultHint.textContent = t("suggestSearching");
    else if (items.length) E.resultHint.textContent = t("suggestFound");
    else E.resultHint.textContent = failed ? t("statusOffline") : t("suggestNone");
    E.resultSuggestions.replaceChildren(
      ...items.map((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item suggest-item";
        btn.dataset.word = item.word;
        const art = document.createElement("span");
        art.className = "history-article";
        art.textContent = item.article === "both" ? "de/het" : item.article;
        btn.append(art, " ", item.word);
        return btn;
      }),
    );
  }

  function render() {
    const answer = view.result;
    if (!answer) return showEmpty();
    E.resultBlock.hidden = false;
    delete E.resultBlock.dataset.empty;
    E.resultSuggestions.replaceChildren();
    if (answer.notFound) return renderNotFound(answer);
    if (!answer.result) {
      E.resultBlock.dataset.article = "none";
      E.resultLines.replaceChildren();
      E.resultReason.textContent = t("invalidWord");
      E.resultHint.textContent = "";
      E.resultConfidence.textContent = "";
      E.resultStatus.textContent = "";
      return;
    }
    const r = answer.result;
    E.resultBlock.dataset.article = r.article;
    // One line per article: "de word" / "het word" (two lines when both are possible)
    const articles = r.article === "both" ? ["de", "het"] : [r.article];
    E.resultLines.replaceChildren(
      ...articles.map((art) => {
        const line = document.createElement("div");
        line.className = "result-line";
        const a = document.createElement("span");
        a.className = "result-article";
        a.dataset.article = art;
        a.textContent = art;
        line.append(a, " ", r.word);
        return line;
      }),
    );
    E.resultReason.textContent = reasonText(r);
    E.resultHint.textContent = r.detail?.hint || "";
    E.resultConfidence.textContent = t("confidence" + r.confidence[0].toUpperCase() + r.confidence.slice(1));
    E.resultConfidence.dataset.level = r.confidence;
    E.resultStatus.textContent = answer.pending ? t("statusChecking") : answer.online === "missing" ? t("statusNotFound") : answer.online === "offline" ? t("statusOffline") : "";
  }

  function renderHistory(items) {
    E.historyBlock.hidden = !items.length;
    E.historyList.replaceChildren(
      ...items.map((item) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item";
        btn.dataset.article = item.article;
        btn.dataset.word = item.word;
        const art = document.createElement("span");
        art.className = "history-article";
        art.textContent = item.article === "both" ? "de/het" : item.article;
        btn.append(art, " ", item.word);
        li.append(btn);
        return li;
      }),
    );
  }

  function submit() {
    const word = E.wordInput.value;
    bus.emit(EventTypes.MIC_ABORT);
    E.wordInput.blur(); // closes the keyboard of a phone
    if (!word.trim()) {
      view.result = null;
      bus.emit(EventTypes.WORD_CLEAR);
      render();
      return;
    }
    bus.emit(EventTypes.WORD_SUBMIT, { word });
  }

  function clear() {
    E.wordInput.value = "";
    view.result = null;
    bus.emit(EventTypes.WORD_CLEAR);
    render();
  }

  function bind() {
    E.wordForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      submit();
    });
    E.historyClearBtn?.addEventListener("click", () => bus.emit(EventTypes.HISTORY_CLEAR));
    E.resultSuggestions?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-word]");
      if (!btn) return;
      E.wordInput.value = btn.dataset.word;
      submit();
    });
    E.historyList?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-word]");
      if (!btn) return;
      E.wordInput.value = btn.dataset.word;
      submit();
    });
    bus.on(EventTypes.WORD_RESULT, (answer) => {
      view.result = answer;
      render();
    });
    bus.on(EventTypes.HISTORY_CHANGED, ({ items }) => renderHistory(items));
    render();
  }

  return { bind, render, clear };
}
