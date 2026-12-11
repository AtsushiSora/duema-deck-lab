import {card,playFaces,effectiveCard} from './engine.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zones={battle:'バトルゾーン',mana:'マナ',grave:'墓地',extra:'超次元ゾーン',abyss:'深淵ゾーン'};
// Only public zone identities and anonymous counts are retained. Never copy choice labels.
export function captureActionExplanation(s,a){
 const rows=s.players.flatMap((p,player)=>Object.keys(zones).flatMap(zone=>(p[zone]||[]).filter(x=>!x.faceDown&&!x.hidden&&!x.sealed&&!x.sealOf).map(x=>{const c=zone==='battle'?effectiveCard(x,s):card(x.cardId);return {uid:x.uid,id:c?.id||x.cardId,name:c?.name||'',player,zone,tapped:!!x.tapped};})));
 const visible=new Map(rows.map(x=>[x.uid,x])),d=s.decision,t=d?.task,v=d?.choices?.[a.choice]?.value;
 const source=visible.get(a.uid)||[t?.uid,t?.sourceUid,d?.uid].map(uid=>visible.get(uid)).find(x=>x?.id===(d?.source||t?.source));
 const ids=[a.target,a.baseUid,typeof v==='string'?v:v?.uid,...(a.targets||[]).map(x=>x.uid)];
 return {rows,source:source?{id:source.id,name:source.name}:null,targets:[...new Set(ids)].map(uid=>visible.get(uid)).filter(x=>x&&x.uid!==source?.uid).map(x=>({id:x.id,name:x.name})),counts:s.players.map(p=>({hand:p.hand.length,shields:p.shields.length})),logIndex:s.log.length,actor:a.player??s.active};
}
export function finishActionExplanation(before,s,a){
 if(['charge','selectMana','cancelMana'].includes(a.kind)||s.decision?.type==='manaPayment')return null;
 const after=captureActionExplanation(s,{kind:'snapshot'}),old=new Map(before.rows.map(x=>[x.uid,x])),now=new Map(after.rows.map(x=>[x.uid,x])),results=[];
 const who=p=>p===before.actor?'自分':'相手';
 for(const x of before.rows){const y=now.get(x.uid);if(x.zone==='battle'&&(!y||y.zone!=='battle'))results.push(x.name+'が'+(y?zones[y.zone]+'へ移動':'場を離れた'));else if(y&&x.zone==='battle'&&x.tapped!==y.tapped)results.push(x.name+'を'+(y.tapped?'タップ':'アンタップ'));}
 for(const x of after.rows)if(x.zone==='battle'&&old.get(x.uid)?.zone!=='battle')results.push(x.name+'が登場');
 for(const p of[0,1])for(const [k,label]of[['hand','手札'],['shields','シールド']]){const n=after.counts[p][k]-before.counts[p][k];if(n)results.push(who(p)+'の'+label+'が'+Math.abs(n)+'枚'+(n>0?'増えた':'減った'));}
 const played=s.log.slice(before.logIndex).filter(x=>['play','trigger','gaiaSummon'].includes(x.type)&&x.cardId);
 const sources=[before.source,...played.map(x=>{const c=card(x.cardId);return c?{id:c.id,name:playFaces(c).find(f=>x.text.startsWith(f.name))?.name||c.name}:null;})].filter(Boolean);
 if(!results.length)return null;
 return {player:before.actor,sources:[...new Map(sources.map(x=>[x.id+':'+x.name,x])).values()].slice(0,4),targets:before.targets.slice(0,6),results:results.slice(0,8)};
}
export function actionExplanationText(e){return [(e.sources||[]).map(x=>x.name).join(' → '),e.targets?.length?'対象：'+e.targets.map(x=>x.name).join('・'):'',(e.results||[]).join(' ／ ')].filter(Boolean).join('：');}
export function actionExplanationHTML(e){return e?`<div class="recent-board-changes action-explanation" role="status" aria-live="polite"><span>操作・能力の結果</span><p>${esc(actionExplanationText(e))}</p></div>`:'';}
