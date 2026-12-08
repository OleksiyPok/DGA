// The main page: the input of the word, the answer (de / het) and the history of the checked words.
import { EventTypes } from "../core/event-types.js";

export function createUiLookup(ctx) {
  const { bus, elements: E, view, utils } = ctx;

  const t = (key) => view.texts[key] || "";

  // The explanation of the answer, by the source of it
  function reasonText(r) {
    const d = r.detail || {};
    switch (r.source) {
      case "dictionary":
        return r.article === "both" ? t("reasonBoth") : t("reasonDictionary");
      case "woordenlijst":
        return ""; // the answer of Woordenlijst.org needs no explanation
      case "diminutive":
        return utils.fillTemplate(t("reasonDiminutive"), { suffix: "-" + d.suffix });
      case "compound":
        return utils.fillTemplate(t("reasonCompound"), { part: d.part, article: d.partArticle });
      case "suffix":
        return utils.fillTemplate(t("reasonSuffix"), { suffix: d.suffix, article: r.article });
      case "prefix":
        return utils.fillTemplate(t("reasonPrefix"), { suffix: d.suffix });
      default:
        return t("reasonDefault");
    }
  }

  function showEmpty(message = "") {
    E.resultBlock.dataset.article = "none";
    E.resultArticle.textContent = "?";
    E.resultWord.textContent = "";
    E.resultReason.textContent = message || t("resultEmpty");
    E.resultHint.textContent = "";
    E.resultConfidence.textContent = "";
    E.resultConfidence.dataset.level = "";
    E.resultStatus.textContent = "";
  }

  function render() {
    const answer = view.result;
    if (!answer) return showEmpty();
    if (!answer.result) return showEmpty(t("invalidWord"));
    const r = answer.result;
    E.resultBlock.dataset.article = r.article;
    E.resultArticle.textContent = r.article === "both" ? "de / het" : r.article;
    E.resultWord.textContent = r.word;
    E.resultReason.textContent = reasonText(r);
    E.resultHint.textContent = r.detail?.hint || "";
    E.resultConfidence.textContent = t("confidence" + r.confidence[0].toUpperCase() + r.confidence.slice(1));
    E.resultConfidence.dataset.level = r.confidence;
    E.resultStatus.textContent = answer.pending ? t("statusChecking") : "";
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
    E.wordInput.focus();
  }

  function bind() {
    E.wordForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      submit();
    });
    E.clearBtn?.addEventListener("click", clear);
    E.historyClearBtn?.addEventListener("click", () => bus.emit(EventTypes.HISTORY_CLEAR));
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

  return { bind, render };
}
