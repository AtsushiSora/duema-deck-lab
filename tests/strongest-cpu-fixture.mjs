// Node doesn't apply the browser import map. The CPU imports the same versioned
// engine as its worker. Give that instance the fixture catalogue, as the worker does.
import {readFile} from 'node:fs/promises';
import {data} from './target-fixture.mjs';
const worker=new URL('../dist/strongest-cpu-worker.js',import.meta.url);
const specifier=(await readFile(worker,'utf8')).match(/from ['"](\.\/engine\.js(?:\?v=[\d.]+)?)['"]/);
if(!specifier)throw Error('CPUワーカーの対戦エンジンを確認できません');
const workerEngine=await import(new URL(specifier[1],worker));
workerEngine.setCards(data.cards);
export * from './target-fixture.mjs';
