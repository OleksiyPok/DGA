// Texts of the page (by the selected interface language).
import { EventTypes } from "../core/event-types.js";

export function createUiLabels(ctx) {
  const { bus, langLoader, elements, view } = ctx;

  // The texts of the page; then ctx.onLabelsUpdated(texts) (the theme, the menu and the answer follow)
  function updateUILabels(lang) {
    const texts = langLoader.getTexts(lang);
    if (!texts) return;
    view.texts = texts;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && texts[key]) el.textContent = texts[key];
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key && texts[key]) el.title = texts[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && texts[key]) el.placeholder = texts[key];
    });
    const setText = (el, text) => {
      if (el && text) el.textContent = text;
    };
    setText(elements.settingsTitle, texts.settingsTitle);
    setText(elements.helpTitle, texts.helpBtnTitle);
    [
      [elements.helpAppBtn, texts.helpBtnTitle],
      [elements.settingsAppBtn, texts.settingsTitle],
      [elements.settingsAppCloseBtn, texts.closeBtnTitle],
      [elements.helpAppCloseBtn, texts.closeBtnTitle],
      [elements.micBtn, texts.micBtnTitle],
      [elements.historyClearBtn, texts.historyClearTitle],
    ].forEach(([el, text]) => {
      if (!el || !text) return;
      el.title = text;
      el.setAttribute("aria-label", text);
    });
    // Texts of the options of the on / off select
    const online = elements.onlineSelect;
    if (online) {
      Array.from(online.options).forEach((o) => {
        const text = texts[o.value === "on" ? "onlineOn" : "onlineOff"];
        if (text) o.textContent = text;
      });
    }
    // The field has no visible label: its name is the hint in it
    if (elements.wordInput && texts.wordLabel) {
      elements.wordInput.placeholder = texts.wordLabel;
      elements.wordInput.setAttribute("aria-label", texts.wordLabel);
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    ctx.onLabelsUpdated?.(texts);
    bus.emit(EventTypes.UI_TEXTS_UPDATE, { lang });
  }

  // Shows a window with a message (key = key in the UI texts); `detail` is added after it
  function showAlert(key, detail = "") {
    alert((view.texts[key] || key) + detail);
  }

  return { updateUILabels, showAlert };
}
