import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {APP_VERSION} from '../dist/app-updates.js';
import {RELEASE_NOTES} from '../dist/release-notes.js';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const html=read('index.html');
const {imports}=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]);
const workers=['worker.js','tournament-worker.js','ai-decision-worker.js','strongest-cpu-worker.js'];
const changed=new Set([
  'app.js','app-updates.js','release-notes.js','ai-playback.js','ai-decision.js','beginner-cpu.js',
  'duel-diagnostic.js','battle-insights.js','simulation-progress.js','hand-ui.js','selection-progress.js','battle-interaction-ui.js','battle-next-action.js','manual-ui.js','online-ui.js','online.js','friend-catalogue.js',
  'deck-copy.js','deck-review.js','deck-qr.js','vendor/qrcode-2.0.4.js','guide-lab.js','guide-link.js',
  'engine.js','strategic-ai.js','extended-rules.js','champion-original-rules.js','six-photo-rules.js',
  'strongest-cpu.js','strongest-card-roles.js','tournament-simulation.js','online-compatibility.js'
]);
function audit(entry,useMap){
  const seen=new Set(),urls=new Map(),todo=[entry];
  while(todo.length){
    const name=todo.pop();
    if(seen.has(name))continue;
    seen.add(name);
    const source=read(name);
    for(const [,type,request] of source.matchAll(/(from\s*|import\s*\(\s*|new URL\s*\(\s*)['"](\.\/[^'"]+\.js(?:\?[^'"]*)?)['"]/g)){
      const asset=type.startsWith('new URL');
      // new URL() and module workers never use the document's import map.
      const url=useMap&&!asset?(imports[request]??request):request;
      const path=request.slice(2).split('?')[0];
      if(workers.includes(path)||changed.has(path)){
        assert.equal(url,'./'+path+'?v='+APP_VERSION,name+' → '+request);
        urls.set(path,url);
      }
      if(!asset)todo.push(path);
    }
  }
  return urls;
}

test('browser app, diagnostic tools, online session, CPU and QR use this release',()=>{
  const urls=audit('app.js',true);
  for(const file of [...workers,...changed]){
    if(!['app.js','tournament-simulation.js'].includes(file))assert(urls.has(file),'not reached from app.js: '+file);
  }
  assert(html.includes('src="app.js?v='+APP_VERSION+'"'));
  assert(html.includes('home-theme.css?v='+APP_VERSION+'"'));
  assert.equal(RELEASE_NOTES.version,APP_VERSION);
  assert.equal(JSON.parse(read('release.json')).version,APP_VERSION);
});

for(const entry of workers)test(entry+' resolves the same rules without an import map',()=>{
  const urls=audit(entry,false);
  if(entry==='tournament-worker.js')assert(urls.has('tournament-simulation.js'));
  for(const path of ['engine.js','champion-original-rules.js','six-photo-rules.js']){
    assert(urls.has(path),entry+' did not load '+path);
  }
});
