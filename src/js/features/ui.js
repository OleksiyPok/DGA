// The page: connects the ui-*.js modules, the controls of the settings and the events of the bus.
import { EventTypes } from "../core/event-types.js";
import { createHelp } from "./help.js";
import { closeLiveLists } from "./live-select.js";
import { createUiMirrors } from "./ui-mirrors.js";
import { createUiLabels } from "./ui-labels.js";
import { createUiLookup } from "./ui-lookup.js";
import { cacheElements, createUiContext } from "./ui-elements.js";
import { createModalHistory, createModals } from "./modals.js";
import { createTheme } from "./theme.js";
import { createAppMenu } from "./app-menu.js";

export function createUI({ bus, store, config, langLoader, utils }) {
  const ctx = createUiContext({ bus, store, config, utils, langLoader });
  cacheElements(ctx);
  // The texts changed: the theme, the menu, the copies of the controls and the answer follow
  ctx.onLabelsUpdated = (texts) => {
    theme.updateLabels(texts);
    appMenu.updateTexts(texts);
    mirrors.sync();
    lookup.render();
  };
  const { elements } = ctx;

  const mirrors = createUiMirrors();
  const theme = createTheme(ctx);
  const help = createHelp(ctx);
  const appMenu = createAppMenu({ bus, getTexts: (lang) => langLoader.getTexts(lang) });
  const labels = createUiLabels(ctx);
  const lookup = createUiLookup(ctx);
  const settingsWindow = createModals({ elements, mirrors });
  theme.renderThemeSelectOptions();

  const modalHistory = createModalHistory({
    isAnyOpen: () => help.isAppHelpModalOpen() || settingsWindow.isSettingsModalOpen() || appMenu.isAboutOpen(),
    closeAll: () => {
      appMenu.closeAbout();
      help.closeHelpModal();
      closeLiveLists();
      settingsWindow.closeSettingsModal();
    },
  });
  const { updateUILabels, showAlert } = labels;

  const setSelect = (select, value, fallback) => {
    if (!select) return;
    const v = String(value ?? "");
    select.value = Array.from(select.options).some((o) => o.value === v) ? v : fallback;
  };

  // Hides / shows the history and the rules (settings "show")
  function applyVisibility(s) {
    elements.historyBlock?.classList.toggle("setting-off", s.showHistory === false);
    elements.rulesBlock?.classList.toggle("setting-off", s.showRules === false);
  }

  // The settings go to the page (when the app starts, and after "Reset defaults")
  function applySettingsToUI(s, { raw = {} } = {}) {
    setSelect(elements.uiLangSelect, s.uiLang, "nl");
    setSelect(elements.onlineSelect, s.onlineLookup, "on");
    setSelect(elements.historySelect, s.historySize, "10");
    if (elements.showHistoryCheck) elements.showHistoryCheck.checked = s.showHistory !== false;
    if (elements.showRulesCheck) elements.showRulesCheck.checked = s.showRules !== false;
    applyVisibility(s);
    theme.applyThemeFromSettings({ thema: raw.thema ?? s.thema });
    updateUILabels(elements.uiLangSelect?.value || s.uiLang || store.getDefaultActive().uiLang);
  }

  // The settings from the page (a value that is not in the list is replaced by the saved one or the default)
  function readSettingsFromUI() {
    const current = store.getSettings();
    const defaults = store.getDefaultActive();
    const allowedOpt = (sel, val) => sel && Array.from(sel.options).some((opt) => String(opt.value) === String(val));
    const pick = (sel, key) => (allowedOpt(sel, sel?.value) ? sel.value : (current[key] ?? defaults[key]));
    return {
      uiLang: config.UI_LANGS.includes(elements.uiLangSelect?.value) ? pick(elements.uiLangSelect, "uiLang") : current.uiLang || defaults.uiLang,
      onlineLookup: pick(elements.onlineSelect, "onlineLookup"),
      historySize: parseInt(pick(elements.historySelect, "historySize"), 10),
      showHistory: elements.showHistoryCheck ? elements.showHistoryCheck.checked : current.showHistory !== false,
      showRules: elements.showRulesCheck ? elements.showRulesCheck.checked : current.showRules !== false,
      thema: theme.getThemaFromSelects() || current.thema || defaults.thema,
    };
  }

  function setDeveloperVisibility(appCfg) {
    if (elements.developerPanel) elements.developerPanel.style.display = appCfg?.developerMode ? "" : "none";
  }

  function bindHandlers() {
    const E = elements;
    lookup.bind();
    E.micBtn?.addEventListener("click", () => bus.emit(EventTypes.MIC_TOGGLE));
    E.resetSettingsBtn?.addEventListener("click", () => bus.emit(EventTypes.SETTINGS_RESET));
    mirrors.attach();
    E.helpAppBtn?.addEventListener("click", () => bus.emit(EventTypes.UI_HELP_MODAL_OPEN));
    E.helpAppCloseBtn?.addEventListener("click", () => bus.emit(EventTypes.UI_HELP_MODAL_CLOSE));
    E.settingsAppBtn?.addEventListener("click", () => bus.emit(EventTypes.UI_SETTINGS_MODAL_OPEN));
    E.settingsAppCloseBtn?.addEventListener("click", () => bus.emit(EventTypes.UI_SETTINGS_MODAL_CLOSE));
    E.helpAppModal?.addEventListener("click", (e) => {
      if (e.target === E.helpAppModal) bus.emit(EventTypes.UI_HELP_MODAL_CLOSE);
    });
    E.settingsAppModal?.addEventListener("click", (e) => {
      if (e.target === E.settingsAppModal) bus.emit(EventTypes.UI_SETTINGS_MODAL_CLOSE);
    });
    bus.on(EventTypes.UI_HELP_MODAL_OPEN, () => {
      help.loadHelpContent();
      help.openHelpModal();
      modalHistory.opened();
    });
    bus.on(EventTypes.UI_HELP_MODAL_CLOSE, () => {
      help.closeHelpModal();
      modalHistory.closed();
    });
    bus.on(EventTypes.UI_SETTINGS_MODAL_OPEN, () => {
      settingsWindow.openSettingsModal();
      modalHistory.opened();
    });
    bus.on(EventTypes.UI_ABOUT_MODAL_OPEN, () => {
      appMenu.openAbout();
      modalHistory.opened();
    });
    bus.on(EventTypes.UI_ABOUT_MODAL_CLOSE, () => {
      appMenu.closeAbout();
      modalHistory.closed();
    });
    bus.on(EventTypes.UI_SETTINGS_MODAL_CLOSE, () => {
      closeLiveLists();
      settingsWindow.closeSettingsModal();
      modalHistory.closed();
    });
    E.uiLangSelect?.addEventListener("change", (e) => {
      bus.emit(EventTypes.UI_TRANSLATE, { lang: e.target.value });
      bus.emit(EventTypes.SETTINGS_APPLY_TO_UI, { saveFromUI: true });
    });
    const onThemaChange = () => {
      theme.applyThemeFromSelects();
      bus.emit(EventTypes.SETTINGS_APPLY_TO_UI, { saveFromUI: true });
    };
    E.themaSelect?.addEventListener("change", onThemaChange);
    E.themaModeSelect?.addEventListener("change", onThemaChange);
    E.themaModeBtn?.addEventListener("click", () => {
      theme.nextThemaMode();
      onThemaChange();
    });
    [E.onlineSelect, E.historySelect, E.showHistoryCheck, E.showRulesCheck].forEach((sel) => sel?.addEventListener("change", () => bus.emit(EventTypes.SETTINGS_APPLY_TO_UI, { saveFromUI: true })));
  }

  function init() {
    appMenu.init();
    bindHandlers();
    elements.wordInput?.focus({ preventScroll: true });
  }

  return {
    elements,
    updateUILabels,
    showAlert,
    clearWord: lookup.clear,
    applySettingsToUI,
    applyVisibility,
    readSettingsFromUI,
    setDeveloperVisibility,
    isAppHelpModalOpen: help.isAppHelpModalOpen,
    isSettingsModalOpen: settingsWindow.isSettingsModalOpen,
    isAboutModalOpen: appMenu.isAboutOpen,
    isMenuOpen: appMenu.isMenuOpen,
    closeMenu: appMenu.closeMenu,
    init,
  };
}
