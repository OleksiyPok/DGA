// The application: loads the data, applies the settings and connects the modules by events.
import { APP_VERSION } from "../core/config.js";
import { EventTypes } from "../core/event-types.js";

export function createApp({ bus, config, langLoader, store, ui, utils, developer, lookup }) {
  // A key that types a character (not a shortcut, not Enter, Tab, arrows...)
  const isTypingKey = (e) => e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && (!e.altKey || e.getModifierState("AltGraph"));
  const isEditable = (el) => !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

  // The field is the only one on the page: when it is empty, typing anywhere goes to it
  function focusEmptyField(event) {
    const input = ui.elements.wordInput;
    if (!input || input.value || document.activeElement === input || isEditable(document.activeElement)) return;
    if (!isTypingKey(event)) return;
    input.focus({ preventScroll: true });
  }

  // F1 opens the help window (and not the help of the browser); Esc closes the open window
  function handleKeyControls(event) {
    const anyWindowOpen = ui.isAppHelpModalOpen() || ui.isSettingsModalOpen() || ui.isAboutModalOpen();

    if (event.key === "F1") {
      event.preventDefault();
      if (!anyWindowOpen) bus.emit(EventTypes.UI_HELP_MODAL_OPEN);
      return;
    }

    // Ctrl + , opens the settings. The physical key (code) is used, so it works in every keyboard layout
    if (event.code === "Comma" && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      if (!anyWindowOpen) bus.emit(EventTypes.UI_SETTINGS_MODAL_OPEN);
      return;
    }

    if (event.key === "Escape") {
      if (ui.isMenuOpen()) ui.closeMenu();
      else if (ui.isAboutModalOpen()) bus.emit(EventTypes.UI_ABOUT_MODAL_CLOSE);
      else if (ui.isAppHelpModalOpen()) bus.emit(EventTypes.UI_HELP_MODAL_CLOSE);
      else if (ui.isSettingsModalOpen()) bus.emit(EventTypes.UI_SETTINGS_MODAL_CLOSE);
      else {
        bus.emit(EventTypes.MIC_ABORT);
        ui.clearWord();
      }
      return;
    }

    if (!anyWindowOpen && !ui.isMenuOpen()) focusEmptyField(event);
  }

  async function init() {
    const appCfg = await config.load();
    utils.setDebug(appCfg.developerMode);

    store.setDefaultActive(appCfg);
    ui.setDeveloperVisibility(appCfg);

    const versionEl = document.getElementById("version");
    if (versionEl) versionEl.textContent = `version: ${APP_VERSION}`;
    developer.init(appCfg);

    await langLoader.loadAll(config.UI_LANGS);
    const { raw, merged } = store.loadSettingsFromLocal(ui.elements);
    store.setSettings(merged);
    ui.applySettingsToUI(merged, { raw });
    store.saveSettings(merged, ui.elements);

    bus.on(EventTypes.APP_INIT, () => {
      ui.init();
      lookup.init();
    });

    bus.on(EventTypes.SETTINGS_APPLY_TO_UI, ({ saveFromUI }) => {
      const s = ui.readSettingsFromUI();
      store.setSettings(s);
      ui.applyVisibility(s);
      if (saveFromUI) store.saveSettings(s, ui.elements);
    });

    bus.on(EventTypes.UI_TRANSLATE, ({ lang }) => ui.updateUILabels(lang));

    bus.on(EventTypes.SETTINGS_RESET, () => {
      const defaults = store.getDefaultActive();
      store.setSettings(defaults);
      store.saveSettings(defaults, ui.elements);
      ui.applySettingsToUI(defaults, { raw: defaults });
    });

    window.addEventListener("pagehide", () => bus.emit(EventTypes.APP_CLOSED));
    document.addEventListener("keydown", handleKeyControls);

    bus.emit(EventTypes.APP_INIT);
  }

  return { init };
}
