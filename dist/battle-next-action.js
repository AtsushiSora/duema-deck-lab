import {escapeBattleText as esc} from './battle-interaction-ui.js';
// Transient presentation state only. Opening or dismissing a prompt never supplies a game move.
export function nextActionPromptModel({human=false,finished=false,spectator=false,payment=false,complete=false,phase,decision=false,decisionTitle='',attacks=0}={}){
 if(!human||finished||spectator||payment||complete)return null;
 if(decision)return {phase,required:true,label:'次の処理を選ぶ',description:decisionTitle||'効果の選択が必要です。盤面を確認してから再開できます。'};
 if(phase==='charge')return {phase,required:false,label:'マナに置くカードを選ぶ',description:'手札を選ぶか、マナを置かずに進む操作を選べます。'};
 if(phase==='main')return {phase,required:false,label:'次の行動を選ぶ',description:'召喚・呪文を使うか、次のステップへ進むかを選べます。'};
 if(phase==='attack')return {phase,required:false,label:attacks?'次の攻撃・終了を選ぶ':'ターン終了の操作を選ぶ',description:attacks?'攻撃できるカードや、ターン終了の操作を確認できます。':'今できる操作を確認します。必要な効果の処理は省略しません。'};
 return null;
}
export function observeNextActionPrompt(previous,{owner,checkpoint,group,model}){
 const sameOwner=previous?.owner===owner;
 if(sameOwner&&previous.checkpoint===checkpoint)return {...previous,model};
 return {owner,checkpoint,group,model,token:globalThis.crypto.randomUUID(),open:!!model&&(!sameOwner||!previous.model||previous.group!==group||!model.required)};
}
export const matchesNextActionPrompt=(prompt,{owner,checkpoint,token})=>!!prompt?.model&&prompt.owner===owner&&prompt.checkpoint===checkpoint&&prompt.token===token;
export function consumeNextActionPrompt(prompt){return {...prompt,open:false,token:globalThis.crypto.randomUUID()};}
export function nextActionPromptHTML(prompt,{prefix,context='',revision,disabled=false,hidden=false}={}){
 if(!prompt?.model||hidden)return '';
 const attrs=`data-token="${esc(prompt.token)}" data-context="${esc(context)}"${revision===undefined?'':` data-revision="${esc(revision)}"`}`;
 if(!prompt.open)return `<div class="battle-next-action is-collapsed"><button class="btn" data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>${prompt.model.required?'必要な処理に戻る':'次の操作を開く'} ›</button></div>`;
 return `<section class="battle-next-action" aria-label="次の操作の案内"><p role="status">${esc(prompt.model.description)}</p><div class="battle-next-buttons"><button class="btn primary" data-action="${prefix}-next-open" ${attrs}${disabled?' disabled':''}>${esc(prompt.model.label)} ›</button><button class="btn" data-action="${prefix}-next-board" ${attrs}>盤面に戻る</button></div></section>`;
}
