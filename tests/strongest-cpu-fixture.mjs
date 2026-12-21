// Node doesn't apply the browser import map. The CPU imports the same versioned
// engine as its worker. Give that instance the fixture catalogue, as the worker does.
import {APP_VERSION} from '../dist/app-updates.js';
import {data} from './target-fixture.mjs';
const workerEngine=await import('../dist/engine.js?v='+APP_VERSION);
workerEngine.setCards(data.cards);
export * from './target-fixture.mjs';
