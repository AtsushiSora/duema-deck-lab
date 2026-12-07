// Run one named historical game case, retaining its original deck, seed and assertions.
import fs from'node:fs';import assert from'node:assert/strict';import{createHash}from'node:crypto';
const job=JSON.parse(process.argv[2]),root=new URL('../',import.meta.url),dir=new URL('tmp/long-game-review/',root),sourceURL=new URL(job.file,root);let source=fs.readFileSync(sourceURL,'utf8');const originalHash=createHash('sha256').update(source).digest('hex');
assert.match(job.id,/^[a-z0-9-]+$/);
if(job.family==='strategic')assert.ok(Number.isInteger(job.index)&&job.index>=0&&job.index<49);
if(job.family==='neo')assert.ok(Number.isInteger(job.seed)&&job.seed>=1&&job.seed<=100);
if(job.family==='standard190')assert.ok(Number.isInteger(job.index)&&job.index>=0&&job.index<3);
const registryURL=new URL('registry-'+job.id+'.mjs',dir),generated=new URL('generated-'+job.id+'.mjs',dir);
fs.writeFileSync(registryURL,`export const rows=[],hooks=[];export default function test(title,fnOrOptions,fn){rows.push({title,fn:fn||fnOrOptions});}export function after(fn){hooks.push(fn);}`);
const pattern=/import\s+test\s*(?:,\s*\{\s*after\s*\})?\s*from\s*(['"])node:test\1\s*;/;assert.ok(pattern.test(source),job.file);source=source.replace(pattern,`import test,{after}from'${registryURL.href}';`);
source=source.replace(/(['"])(\.\.?\/[^'"]+)\1/g,(_,q,path)=>q+new URL(path,sourceURL).href+q);
// Dynamic new URL('../'+file, import.meta.url) must retain the original test location too.
source=source.replace(/\bimport\.meta\.url\b/g,JSON.stringify(sourceURL.href));
const changed=[];function replace(old,value){assert.ok(source.includes(old),'Missing source anchor '+old);source=source.replace(old,value);changed.push(old);}
if(job.family==='strategic')replace('for(const [index,deck] of decks.entries()){','for(const [index,deck] of decks.entries()){if(index!=='+job.index+')continue;');
if(job.family==='neo'){
 replace('for(let seed=1;seed<=100;seed++)','for(let seed='+job.seed+';seed<='+job.seed+';seed++)');
 replace("assert.ok(declarations>0,JSON.stringify({declarations}));assert.deepEqual(runGame([deck,deck],{seed:1212}),runGame([deck,deck],{seed:1212}));","globalThis.__reviewMetrics={declarations};");
}
if(job.family==='neo-replay')source+="\ntest('NEO preserved seed1212 reproducible game',()=>{assert.deepEqual(runGame([validationDeck,validationDeck],{seed:1212}),runGame([validationDeck,validationDeck],{seed:1212}));});\n";
if(job.family==='manual')replace('assert.ok(scenes>0);const result=',"globalThis.__reviewMetrics={winner:s.winner,actions:s.actions,turn:s.turn,physicalCards:80};assert.ok(scenes>0);const result=");
if(job.family==='standard190')replace('for(let i=0;i<3;i++){','for(let i=0;i<3;i++){if(i!=='+job.index+')continue;');
// Preserve the chosen native policy. Progress instrumentation does not change inputs or RNG.
source=source.replace(/e\.chooseAI\((s|state)\)/g,'reviewChoose(e,$1)').replace(/(?<![.\w])chooseAI\((s|state)\)/g,'reviewChoose({chooseAI},$1)');
source=`import reviewFS from'node:fs';const reviewDurations=[];function reviewChoose(api,s){if(s.actions%10===0){process.send?.({type:'position',actions:s.actions,turn:s.turn,phase:s.phase,decision:s.decision?.type});reviewFS.writeFileSync(new URL('${job.id}-latest.json','${dir.href}'),JSON.stringify(s));}const t=performance.now(),a=api.chooseAI(s),ms=performance.now()-t;reviewDurations.push({actions:s.actions,turn:s.turn,phase:s.phase,task:s.decision?.task?.op,milliseconds:ms});if(ms>2000)process.send?.({type:'slow',actions:s.actions,turn:s.turn,milliseconds:ms});return a;}\n`+source;
source+=`\nglobalThis.__reviewTiming=reviewDurations;\n`;fs.writeFileSync(generated,source);await import(generated);const registry=await import(registryURL),row=registry.rows.find(x=>x.title===job.title);assert.ok(row,'Missing named case '+job.title);const diagnostics=[];
const start=performance.now();await row.fn({diagnostic:x=>diagnostics.push(x)});for(const hook of registry.hooks)await hook();
const out={...job,status:'passed',seconds:(performance.now()-start)/1000,originalSourceSha256:originalHash,generatedSourceSha256:createHash('sha256').update(source).digest('hex'),preservedAssertionsExceptAggregate:job.family==='neo'?'Per-seed original conservation/purity/winner checks retained. Declaration total and separate seed1212 replay checked by the parent across all100 seeds.':true,changedLoopAnchors:changed,diagnostics,metrics:globalThis.__reviewMetrics,timing:globalThis.__reviewTiming&&{count:globalThis.__reviewTiming.length,slowest:[...globalThis.__reviewTiming].sort((a,b)=>b.milliseconds-a.milliseconds).slice(0,10)}};process.send?.({type:'result',result:out});
