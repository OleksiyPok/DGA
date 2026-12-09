// Names of the events of the event bus
export const EventTypes = Object.freeze({
  APP_INIT: "app:init",
  APP_CLOSED: "app:closed",

  CONFIG_LOADED: "app:config:loaded",

  SETTINGS_SAVE: "settings:save",
  SETTINGS_RESET: "settings:resetToDefaults",
  SETTINGS_APPLY_TO_UI: "settings:applyToUI",

  UI_TEXTS_UPDATE: "ui:texts:update",
  UI_TRANSLATE: "ui:translate",

  UI_HELP_MODAL_OPEN: "ui:helpModal:open",
  UI_HELP_MODAL_CLOSE: "ui:helpModal:close",
  UI_SETTINGS_MODAL_OPEN: "ui:settingsModal:open",
  UI_SETTINGS_MODAL_CLOSE: "ui:settingsModal:close",
  UI_ABOUT_MODAL_OPEN: "ui:aboutModal:open",
  UI_ABOUT_MODAL_CLOSE: "ui:aboutModal:close",

  MIC_TOGGLE: "speech:micToggle",
  MIC_ABORT: "speech:micAbort",

  // A word is sent to be checked: { word }
  WORD_SUBMIT: "word:submit",
  // The answer: { result, pending, online } (pending = the online check is still running; online = "found" | "missing" (the site has no such noun) | "offline"); notFound = the word that the site does not know, suggestions = { state: "searching" | "done", items, failed }
  WORD_RESULT: "word:result",
  // The answer is cleared (the input was emptied)
  WORD_CLEAR: "word:clear",
  // The history of the checked words changed: { items }
  HISTORY_CHANGED: "history:changed",
  HISTORY_CLEAR: "history:clear",
});
