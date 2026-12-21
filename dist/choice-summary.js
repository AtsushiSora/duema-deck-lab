import {card,playFaces} from './engine.js';
const effects={draw1:'カードを1枚引く',draw2:'カードを2枚引く',draw3:'カードを3枚引く',drawUpTo3:'カードを3枚まで引く',ramp1:'山札の上1枚をマナに置く',ramp2:'山札の上2枚をマナに置く',discardAll:'相手の手札をすべて捨てさせる',discard:'相手の手札を捨てさせる',bounce:'クリーチャーを手札に戻す',bounceOptional:'クリーチャーを手札に戻すか選ぶ',destroySmall:'パワー2000以下の相手クリーチャーを破壊する',tapAll:'相手のクリーチャーをすべてタップする',justDiver:'次の自分のターンのはじめまで、選ばれず攻撃されない',endUntap:'このクリーチャーをアンタップするか選ぶ',g166EndUntap:'このクリーチャーをアンタップする',shieldEntryTapLock:'相手をタップし、アンタップを制限する'};
const tasks={g251EntryDraw:'登場時のドローを処理する',g1_Copy:'ほかのクリーチャーの能力をコピーする',g1_Skip:'ターンの残りを飛ばす',g19Yobi:'ヨビニオンで山札からクリーチャーを出す'};
// Read only the trigger owner's legal action and the flags recorded by the
// engine. An earlier trigger can change the shields before the order prompt.
export function shieldChoiceSummary(s,a){
 if(a.kind!=='useTrigger'&&a.kind!=='orderTrigger')return '';
 const window=s.triggers;
 if(!window||!a.cardId||!a.uid||a.player!==window.player||s.decision?.player!==a.player||
    window.g2713Execution||window.sbDeclared?.includes(a.uid)||window.g1348SabakiDeclared?.[a.uid]!==undefined)return '';
 const index=a.kind==='useTrigger'?(a.face??0):(window.faceByUid?.[a.uid]??0);
 const face=playFaces(card(a.cardId))[index];
 if(!face)return '';
 if(face.g1716TriggerX)return 'S・トリガーX｜クロスできる味方がいれば必ずクロスします。';
 if(!face.triggerPlus&&!face.superTrigger)return '';
 const x=s.players[a.player].hand.find(c=>c.uid===a.uid&&c.cardId===a.cardId);
 // Simultaneous breaks on both sides can ask for declarations while cards
 // are still in the shield zone. Do not infer the outcome from hidden cards.
 if(face.triggerPlus){
  if(x?.triggerPlus===true)return '追加効果あり｜相手ターンに自分の盾が2つ以上ブレイク';
  if(x?.triggerPlus===false)return a.player===s.active?'通常効果のみ｜自分のターン':'通常効果のみ｜このターンのブレイクは2つ未満';
  return '追加条件｜相手ターンに自分の盾が2つ以上ブレイク';
 }
 if(x?.superTrigger===false)return '通常効果のみ｜宣言時に盾が残っています';
 if(x?.superTrigger===true)return face.id==='dmrp03-023'?
  '追加効果は強制｜次の自分のターン終了時に敗北します。':'追加効果あり｜宣言時に自分の盾が0';
 return face.id==='dmrp03-023'?'宣言時に盾が0なら、次の自分のターン終了時に敗北します。':'追加条件｜宣言時に自分の盾が0';
}
export function choiceEffectSummary(s,a){
 const shield=shieldChoiceSummary(s,a);
 if(shield)return shield;
 if(!['orderEntry','orderEffect','orderTrigger','orderGS'].includes(a.kind))return '';
 if(a.kind==='orderGS')return '相手クリーチャー1体を、このターン攻撃できなくする';
 const entry=(a.kind==='orderEntry'?s.triggers?.entries:s.pendingEffects)?.find(e=>e.effectId===a.effectId),c=a.cardId&&card(a.cardId);
 if(entry&&effects[entry.effect])return effects[entry.effect];
 if(entry?.effect==='extended'&&tasks[entry.task?.op])return tasks[entry.task.op];
 const faces=c?playFaces(c):[],inst=s.players[a.player??0]?.hand.find(x=>x.uid===a.uid),index=a.kind==='orderTrigger'?(s.triggers?.faceByUid?.[inst?.uid]||0):0,source=faces[index]||c;
 const lines=String(source?.text||'').split(/[\n■]+/).map(x=>x.trim()).filter(Boolean),matching=lines.find(t=>a.kind==='orderTrigger'?/S.?トリガー/.test(t):entry?.effect==='extended'?/出た時|出たとき|出る時|出るとき/.test(t):/出た時|出たとき/.test(t));
 const text=(a.kind==='orderEntry'?matching:null)||(!entry&&a.kind==='orderTrigger'?'S・トリガーで、このカードを使う':null);
 return text?(text.length>115?text.slice(0,114)+'…':text):'このカードの能力を処理します。詳しい条件は「詳細」で確認できます。';
}
