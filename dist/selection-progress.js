import {card,getLegalActions,mugenTapCount} from './engine.js';
import {escapeBattleText as esc} from './battle-interaction-ui.js';
const limits={g5Dolsuzaku:4,g26_Select:2,g4_Untap:3,g12Select:2,g19BojiSelect:2,g19Untap:3,g21Shutter:2,g21Fortress:3,g21BreakChoose:9};
// Only resolve identities visible to the chooser. Never publish this model to the other seat.
export function selectionProgressModel(s,viewer=s.decision?.player,actions=getLegalActions(s)){
 const d=s.decision,t=d?.task;if(!d||d.player!==viewer)return null;
 const values=d.type==='manaPayment'?d.selected:d.type==='extended'?t?.selected:d.chosen||d.selected;
 if(!Array.isArray(values))return null;
 const max=d.type==='manaPayment'?null:d.type==='mugen'?mugenTapCount(d):d.type==='leaveMana'?3:d.type==='everShields'?2:d.type==='graveBottomStay1202'?6:d.type==='manaTop'||d.type==='infinityShields'?d.count:t?.op==='hyperCost'?t.n:t?.op==='g4_Gate'?t.n:t?.op==='g4_Untap'?t.max??3:t?.op==='g20Select'?t.max:limits[t?.op];
 const pool=values.length?s.players.flatMap((p,who)=>['battle','mana','grave','extra','abyss',...(who===viewer?['hand']:[])].flatMap(z=>(p[z]||[]).map(x=>({x,zone:z,who})))):[];
 // Hidden choices are identified by position only. Never send a face-down shield instance ID.
 const selected=values.map((v,i)=>{const uid=typeof v==='string'?v:v?.uid,row=pool.find(r=>r.x.uid===uid),visible=row&&!row.x.sealed&&(!row.x.faceDown||row.who===viewer),remove=actions.find(a=>d.type==='manaPayment'?a.kind==='selectMana'&&a.uid===uid:a.kind==='extended'&&d.choices[a.choice]?.value?.removeUid===uid);return {uid:visible?uid:'hidden-'+i,label:visible?card(row.x.cardId).name:'選択したカード '+(i+1),...(remove?{removeAction:remove.id}:{})};});
 const finish=actions.find(a=>a.kind==='extended'&&d.choices[a.choice]?.value===null&&/確定/.test(a.label));
 const optional=actions.some(a=>a.kind==='extended'&&d.choices[a.choice]?.value===null&&/確定|選ばない|使わない/.test(a.label));
 return {count:values.length,...(d.type==='mugen'?{unit:'体'}:{}),...(Number.isFinite(max)?{max,remaining:Math.max(0,max-values.length)}:{}),optional,selected,...(finish?{finishAction:{id:finish.id,label:finish.label}}:{}),autoCommit:!optional&&d.type!=='manaPayment'};
}
export function selectionProgressHTML(model,{action='manual-selection-remove',context='',revision}={}){
 if(!model)return '';const unit=model.unit==='体'?'体':'枚';const text=model.remaining===undefined?model.count+unit+'選択':model.remaining===0?`${model.count}${unit}選択済み`:model.optional?`あと${model.remaining}${unit}まで選べます`:`あと${model.remaining}${unit}選んでください`;
 return `<section class="battle-selection-progress" aria-label="選択済みのカード"><p role="status" aria-atomic="true"><strong>${esc(text)}</strong><span>${model.optional&&model.count===0?'0枚でも確定できます':model.autoCommit?(model.remaining===1?'最後の1'+unit+'を選んで内容を確認':'選び終えると確認に進みます'):model.optional?'少ない枚数でも確定できます':''}</span></p>${model.selected.length?`<ul>${model.selected.map((x,i)=>`<li><span><span class="selection-tick" aria-hidden="true">✓</span> ${i+1}. ${esc(x.label)}</span>${Number.isSafeInteger(x.removeAction)?`<button type="button" class="btn sm" data-action="${esc(action)}" data-index="${x.removeAction}" data-context="${esc(context)}" ${revision===undefined?'':`data-revision="${revision}"`} aria-label="${esc(x.label)}の選択を解除">解除</button>`:''}</li>`).join('')}</ul>`:''}</section>`;
}

export function selectionProgressScope(model){return JSON.stringify(model?[model.count,model.max??null,model.selected?.map(x=>x.uid)||[],model.finishAction||null]:null);}
export function selectionFinishHTML(model,{action='manual-selection-remove',context='',revision,disabled=false}={}){
 if(!model?.finishAction&&!(model?.autoCommit&&Number.isFinite(model.max)))return '';
 const ready=!!model.finishAction;
 return `<div class="battle-action-bar battle-flow-footer"><p role="status">${ready?'選択した内容を確認して確定してください。':`あと${model.remaining}${model.unit==='体'?'体':'枚'}選んでください。`}</p><button type="button" class="btn primary battle-flow-confirm" data-action="${esc(action)}" data-index="${model.finishAction?.id??''}" data-context="${esc(context)}" data-selection-scope="${esc(selectionProgressScope(model))}" ${revision===undefined?'':`data-revision="${revision}"`} ${disabled||!ready?'disabled':''}>この内容で確定</button></div>`;
}
