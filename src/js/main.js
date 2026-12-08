// Entry point: creates the modules and connects them.

import { createConfig } from "./core/config.js";
import { createEventBus } from "./core/event-bus.js";
import { createLangLoader } from "./core/i18n.js";
import { createState } from "./core/state.js";
import { Utils } from "./core/utils.js";
import { createApp } from "./features/app.js";
import { createArticles } from "./features/articles.js";
import { createDeveloper } from "./features/developer.js";
import { createLookup } from "./features/lookup.js";
import { createSpeech } from "./features/speech.js";
import { initSnap } from "./features/scroll-steps.js";
import { createUI } from "./features/ui.js";
import { createWoordenlijst } from "./features/woordenlijst.js";

const bus = createEventBus();
const Config = createConfig();
const LangLoader = createLangLoader({ config: Config, utils: Utils });
const State = createState({ bus: bus, config: Config });
const UI = createUI({ bus: bus, store: State, config: Config, langLoader: LangLoader, utils: Utils });
const Lookup = createLookup({ bus: bus, store: State, articles: createArticles(), woordenlijst: createWoordenlijst() });
const Developer = createDeveloper({ bus: bus, ui: UI });
const App = createApp({
  bus: bus,
  config: Config,
  langLoader: LangLoader,
  store: State,
  ui: UI,
  utils: Utils,
  developer: Developer,
  lookup: Lookup,
});

createSpeech({ bus: bus, ui: UI });
App.init();
initSnap();
