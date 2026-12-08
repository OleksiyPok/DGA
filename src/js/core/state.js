// Settings: current values, defaults and saving to localStorage
import { STORAGE_KEY } from "./config.js";
import { THEME_VALUES, resolveThemaKey } from "./theme-registry.js";
import { EventTypes } from "./event-types.js";

export function createState({ bus, config }) {
  const KEY = STORAGE_KEY;
  // Defaults come from config/config.json (store.setDefaultActive)
  let defaultsActive = {};
  let current = {};

  function readStorage() {
    try {
      const v = localStorage.getItem(KEY);
      return v ? JSON.parse(v) : null;
    } catch (e) {
      return null;
    }
  }

  function setDefaultActive(defs) {
    defaultsActive = { ...defaultsActive, ...(defs || {}) };
  }

  function allowed(selectEl, value) {
    if (!selectEl || !selectEl.options) return false;
    const v = value == null ? "" : String(value);
    return Array.from(selectEl.options).some((o) => String(o.value) === v);
  }

  // A saved value that is not in the list of the select is replaced by the default
  function mergeWithDefaults(stored, defaults, els) {
    const { uiLangSelect, onlineSelect, historySelect } = els || {};
    const out = {};
    out.uiLang = stored?.uiLang && config.UI_LANGS.includes(stored.uiLang) && allowed(uiLangSelect, stored.uiLang) ? stored.uiLang : defaults?.uiLang;
    out.thema = THEME_VALUES.includes(resolveThemaKey(stored?.thema)) ? resolveThemaKey(stored.thema) : defaults?.thema;
    out.onlineLookup = allowed(onlineSelect, stored?.onlineLookup) ? String(stored.onlineLookup) : defaults?.onlineLookup;
    out.historySize = allowed(historySelect, stored?.historySize) ? parseInt(stored.historySize, 10) : defaults?.historySize;
    const flag = (v, d) => (typeof v === "boolean" ? v : d !== false);
    out.showHistory = flag(stored?.showHistory, defaults?.showHistory);
    out.showRules = flag(stored?.showRules, defaults?.showRules);
    return out;
  }

  function setSettings(s) {
    current = { ...current, ...(s || {}) };
    bus.emit(EventTypes.CONFIG_LOADED, current);
  }

  const getSettings = () => ({ ...current });
  const getDefaultActive = () => ({ ...defaultsActive });

  function saveSettings(s, els) {
    const toSave = mergeWithDefaults(s || {}, defaultsActive, els);
    current = toSave;
    try {
      localStorage.setItem(KEY, JSON.stringify(toSave));
    } catch (e) {}
    bus.emit(EventTypes.SETTINGS_SAVE, toSave);
  }

  function loadSettingsFromLocal(els) {
    const raw = readStorage() || {};
    return { raw, merged: mergeWithDefaults(raw, defaultsActive, els) };
  }

  return { setDefaultActive, setSettings, getSettings, saveSettings, loadSettingsFromLocal, getDefaultActive };
}
