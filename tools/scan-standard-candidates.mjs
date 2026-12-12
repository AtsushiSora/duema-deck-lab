// Discovery only. Enabling cards still requires official verification and effect tests.
import fs from'node:fs';
import{fileURLToPath}from'node:url';
import{standardCardSpec}from'./standard-card-spec.mjs';
import{canonicalCardName}from'../dist/card-name-aliases.js';
import{cardSelectionError}from'../dist/card-selection-policy.js';
const nameKey=s=>String(s).normalize('NFKC').replace(/\s/g,'');
function exactNames(value,out=new Set()){
 if(!value||typeof value!=='object')return out;
 if(typeof value.g201ExactName==='string')out.add(value.g201ExactName);
 for(const v of Object.values(value))exactNames(v,out);
 return out;
}
export function scanStandardCandidates(details,implemented,{phase}={}){
 if(!Number.isSafeInteger(phase)||phase<165)throw Error('有効な対応段階を指定してください');
 const known=new Set(implemented.map(c=>nameKey(c.name))),canonicalKnown=new Set(implemented.map(c=>canonicalCardName(c.name))),candidates=[],blocked=[],excluded=[],reasons={},compiled=[],canonical=new Set();
 for(const row of details){
  if(known.has(nameKey(row.name))||phase>=516&&canonicalKnown.has(canonicalCardName(row.name)))continue;
  const exclusion=cardSelectionError(row);if(exclusion){excluded.push({id:row.id,name:row.name,reason:exclusion});continue;}
  let spec;try{spec=standardCardSpec(row,{phase});}catch(e){const reason=e.message.split(':')[0];reasons[reason]=(reasons[reason]||0)+1;continue;}
  // Preserve historical scans; new batches pin one recognized print per canonical name.
  if(phase>=516){const key=canonicalCardName(row.name);if(canonical.has(key))continue;canonical.add(key);}
  if(phase>=419){compiled.push({id:row.id,name:row.name,source:row.detailSource||row.source,faces:row.faces,spec});continue;}
  const missing=[...exactNames(spec)].filter(n=>!known.has(nameKey(n))&&nameKey(n)!==nameKey(row.name));
  if(missing.length){blocked.push({id:row.id,name:row.name,missingExactNames:missing});continue;}
  candidates.push({id:row.id,name:row.name,source:row.detailSource||row.source,faces:row.faces,spec});
 }
 if(phase>=419){
  // Mutually referring cards can ship together only when every external dependency is complete.
  let ready=compiled,available,changed;
  do{available=new Set([...known,...ready.map(c=>nameKey(c.name))]);const next=ready.filter(c=>[...exactNames(c.spec)].every(n=>available.has(nameKey(n))));changed=next.length!==ready.length;ready=next;}while(changed);
  available=new Set([...known,...ready.map(c=>nameKey(c.name))]);const ids=new Set(ready.map(c=>c.id));
  for(const c of compiled)if(ids.has(c.id))candidates.push(c);else blocked.push({id:c.id,name:c.name,missingExactNames:[...exactNames(c.spec)].filter(n=>!available.has(nameKey(n)))});
 }
 return{phase,candidates,blocked,excluded,reasons};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const read=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url),'utf8'));
 const data=read('../dist/cards.json'),details=read('../dist/details.json');
 const arg=process.argv.find(a=>a.startsWith('--phase=')),phase=arg?Number(arg.slice(8)):data.supportExpansion.phase;
 console.log(JSON.stringify(scanStandardCandidates(details.cards,data.cards,{phase}),null,2));
}
