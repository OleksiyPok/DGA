// Elements of the page (found once by selector) and the state shared by the ui-*.js modules.
export const SELECTORS = {
  helpAppBtn: "#helpAppBtn",
  helpAppModal: "#helpAppModal",
  helpAppCloseBtn: "#helpAppCloseBtn",
  helpAppContent: "#helpAppContent",
  helpTitle: "#helpTitle",
  settingsAppBtn: "#settingsAppBtn",
  settingsAppModal: "#settingsAppModal",
  settingsAppCloseBtn: "#settingsAppCloseBtn",
  settingsTitle: "#settingsTitle",
  uiLangSelect: "#uiLangSelect",
  onlineSelect: "#onlineSelect",
  historySelect: "#historySelect",
  resetSettingsBtn: "#resetSettingsBtn",
  themaModeSelect: "#themaModeSelect",
  themaModeBtn: "#themaModeBtn",
  themaModeIcon: "#themaModeIcon",
  themaSelect: "#themaSelect",
  developerPanel: "#developer",
  wordInput: "#wordInput",
  wordForm: "#wordForm",
  clearBtn: "#clearBtn",
  checkBtn: "#checkBtn",
  resultBlock: "#resultBlock",
  resultArticle: "#resultArticle",
  resultWord: "#resultWord",
  resultReason: "#resultReason",
  resultHint: "#resultHint",
  resultConfidence: "#resultConfidence",
  resultStatus: "#resultStatus",
  historyBlock: "#historyBlock",
  historyList: "#historyList",
  historyClearBtn: "#historyClearBtn",
};

// ctx = { bus, store, config, utils, langLoader, elements, view } is passed to every ui-*.js module
export function createUiContext({ bus, store, config, utils, langLoader }) {
  return {
    bus,
    store,
    config,
    utils,
    langLoader,
    elements: {},
    // What the page shows now (kept here, not read back from the DOM)
    view: {
      texts: {}, // texts of the selected interface language
      result: null, // the last answer: { result, pending }
    },
  };
}

export function cacheElements({ elements }) {
  for (const key in SELECTORS) elements[key] = document.querySelector(SELECTORS[key]) || null;
}
