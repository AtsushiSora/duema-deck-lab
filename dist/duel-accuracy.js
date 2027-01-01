// One scoring policy for the local review tool and the administrator view.
function check(ok,message){if(!ok)throw Error(message||'Invalid review');}
const ratio=(n,total)=>total?n/total:null;
export function reviews(rows){
 const cases=new Set(),modes={online:0,offline:0},failed={online:0,offline:0};
 let correct=0,incorrect=0,critical=0;
 for(const r of rows){
  check(r.source==='human'&&/^[a-z0-9-]{1,48}$/i.test(r.id)&&typeof r.id==='string'&&!cases.has(r.id),'Invalid or duplicate review');
  cases.add(r.id);
  if(r.mode!==undefined)check(Object.hasOwn(modes,r.mode)&&typeof r.mode==='string');
  if(r.verdict==='pending')continue;
  check(typeof r.qa==='string'&&/^https:\/\/dm\.takaratomy\.co\.jp\/rule\/qa\/\d+\/$/.test(r.qa)&&typeof r.critical==='boolean','Review needs a ruling and severity');
  check(['correct','incorrect'].includes(r.verdict));
  if(r.mode)modes[r.mode]++;
  if(r.verdict==='correct'){check(!r.critical);correct++;}
  else{incorrect++;if(r.mode)failed[r.mode]++;if(r.critical)critical++;}
 }
 const reviewed=correct+incorrect,pending=cases.size-reviewed;
 const target=1000;
 // A larger group must not mask inaccuracies in the other mode.
 const belowTarget=Object.keys(modes).filter(mode=>failed[mode]*50>modes[mode]);
 return {reviewed,correct,incorrect,pending,critical,accuracy:ratio(correct,reviewed),target,remaining:Math.max(0,target-reviewed),modes,belowTarget,
  status:!reviewed?'未測定':pending?'照合中':critical||correct/reviewed<.98?'要改善':reviewed<target?'標本不足':!modes.online||!modes.offline||modes.online+modes.offline!==reviewed?'対戦形式の偏りあり':
   belowTarget.length?'対戦形式別に要改善':'照合した標本で98%以上'};
}

// Only aggregate known labels. The imported files may contain user notes or
// personal information, which must never become report keys or output fields.
const kinds=new Set(['charge','play','confirmMana','attack','block','noBlock','useTrigger',
 'skipTrigger','orderTrigger','orderEffect','extended','effect','endTurn','toAttack','skipCharge']);
function breakdown(rows,label){
 const groups=new Map();
 for(const row of rows){
  const key=label(row);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(row);
 }
 return Object.fromEntries([...groups].map(([key,group])=>{
  const {correct,incorrect,critical,pending,reviewed,accuracy}=reviews(group);
  return [key,{correct,incorrect,critical,pending,reviewed,accuracy}];
 }));
}

// Only retain numerical evidence. Never import raw boards, notes or identities.
function evidence(s){
 const out={},count=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000;
 if(count(s.turn)&&s.turn)out.turn=s.turn;
 const pair=(x,f)=>Array.isArray(x)&&x.length===2&&x.every(f);
 if(s.mode==='online'&&pair(s.shields,count))out.shields=[...s.shields];
 const zones=['hand','deck','battle','shields','mana','grave'];
 if(s.mode==='offline'&&[s.before,s.after].every(arr=>pair(arr,p=>zones.every(k=>count(p?.[k]))))){
  for(const key of ['before','after'])out[key]=s[key].map(p=>Object.fromEntries(zones.map(z=>[z,p[z]])));
 }
 return out;
}
export function adjudicate(samples,decisions){
 const cases=new Map(),used=new Set();
 for(const s of samples){
  check(s.format==='duema-review'&&s.formatVersion===1&&s.source==='human'&&s.verdict==='pending'&&['online','offline'].includes(s.mode),'Expected an ungraded sample');
  check(!cases.has(s.id),'Repeated sample');
  const version=typeof s.version==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(s.version)?s.version:null;
  cases.set(s.id,{id:s.id,mode:s.mode,source:'human',verdict:'pending',version,...evidence(s),
   action:kinds.has(s.action)?s.action:'other'});
 }
 for(const {id,verdict,qa,critical,resolution} of decisions){
  check(cases.has(id)&&!used.has(id)&&['correct','incorrect'].includes(verdict),'Missing, duplicate or invalid decision');
  used.add(id);Object.assign(cases.get(id),{verdict,qa,critical});
  if(resolution!==undefined){
   check(verdict==='incorrect'&&['investigating','resolved'].includes(resolution));
   cases.get(id).resolution=resolution;
  }
 }
 const rows=[...cases.values()];
 const summary=reviews(rows);
 summary.byMode=breakdown(rows,r=>r.mode);
 summary.byAction=breakdown(rows,r=>r.action);
 summary.byVersion=breakdown(rows,r=>r.version??'unknown');
 return {summary,rows};
}

// Accept raw exports and the local adjudication tool's JSONL. Rebuild all
// totals from individual rows. Never trust precomputed rates or keep notes.
export function importReviews(previous,text){
 check(typeof text==='string'&&text.trim()&&text.length<=4_000_000);
 let rows;
 try{rows=JSON.parse(text);}catch{rows=text.trim().split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));}
 if(!Array.isArray(rows))rows=[rows];
 check(rows.length>0);
 const byId=new Map(previous.map(r=>[r.id,r])),incoming=new Set();
 for(const r of rows){
  check(r.source==='human'&&['online','offline'].includes(r.mode)&&!incoming.has(r.id));
  check(r.format===undefined||r.format==='duema-review'&&r.formatVersion===1);
  incoming.add(r.id);
  const old=byId.get(r.id);
  if(old){
   check(old.mode===r.mode&&(!r.action||!old.action||r.action===old.action)&&(!old.version||!r.version||old.version===r.version));
   const prev=evidence(old),next=evidence(r);
   for(const key of Object.keys(next))if(key in prev)check(JSON.stringify(prev[key])===JSON.stringify(next[key]));
   if(r.verdict==='pending')continue;
   if(old.resolution==='resolved'&&r.resolution==='investigating')throw Error('Conflicting status');
   check(old.verdict==='pending'||(old.verdict===r.verdict&&old.qa===r.qa&&old.critical===r.critical));
  }
  byId.set(r.id,{...old,...r});
 }
 check(byId.size<=10000);
 const all=[...byId.values()];
 const samples=all.map(r=>({...r,format:'duema-review',formatVersion:1,verdict:'pending'}));
 return adjudicate(samples,all.filter(r=>r.verdict!=='pending'));
}
