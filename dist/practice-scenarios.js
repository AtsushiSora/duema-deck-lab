import {createGame,validateDeck,physicalCards} from './engine.js';
export const PRACTICE_SCENARIOS=[
 {id:'grave',title:'墓地から召喚',cardId:'dm25rp1-006',goal:'テブルカッケ＝エディの能力で、墓地のブラッディ・イヤリングを召喚してみましょう。墓地を開き、使うカードと支払うマナを選びます。'},
 {id:'evolution',title:'進化元を選ぶ',cardId:'dm02-024',goal:'アクア・ハルカスを進化元にして、手札のクリスタル・ランサーを召喚してみましょう。'},
 {id:'defense',title:'シールド0枚で守る',cardId:'dm01-089',goal:'相手の攻撃をブラッディ・イヤリングでブロックして、ダイレクトアタックを防ぎましょう。相手の攻撃後にブロックするカードを選びます。'}
];
const ids=['dm01-080','dm01-083','dm01-084','dm01-089','dm01-097','dm01-108','dm01-027','dm02-024','dm25rp1-006','dm01-075'];
export function createPracticeBattle(id,{seed=2774}={}){
 const scenario=PRACTICE_SCENARIOS.find(x=>x.id===id);if(!scenario)throw Error('練習する盤面を選んでください');
 const decks=[0,1].map(p=>({id:'practice-'+id+'-'+p,name:p?'練習相手':'練習デッキ',format:'original',cards:ids.map(id=>({id,count:4}))}));
 for(const d of decks){const errors=validateDeck(d);if(errors.length)throw Error(errors[0]);}
 const state=createGame(decks,{seed,first:0}),original=physicalCards(state).map(x=>x.uid).sort();
 for(const p of state.players){p.deck.push(...p.hand,...p.shields);p.hand=[];p.shields=[];p.turns=3;}
 const place=(p,id,zone)=>{const own=state.players[p],index=own.deck.findIndex(x=>x.cardId===id);if(index<0)throw Error('練習盤面のカードが不足しています');const[x]=own.deck.splice(index,1);x.cardOwner=p;if(zone==='battle'){x.entered=0;x.originalEntryTurn=0;}x.tapped=false;own[zone].push(x);return x;};
 state.turn=id==='defense'?6:5;state.round=3;state.roundEnded=id==='defense'?1:0;state.active=id==='defense'?1:0;state.phase=id==='defense'?'attack':'main';
 if(id==='grave'){place(0,'dm25rp1-006','battle');place(0,'dm01-089','grave');for(let n=0;n<4;n++)place(0,'dm01-027','mana');place(0,'dm01-080','hand');}
 if(id==='evolution'){place(0,'dm02-024','hand');place(0,'dm01-080','battle');for(let n=0;n<4;n++)place(0,'dm01-083','mana');for(let n=0;n<2;n++)place(0,'dm01-084','mana');}
 if(id==='defense'){place(0,'dm01-089','battle');place(1,'dm01-097','battle');}
 for(const[p,own]of state.players.entries()){if(!(id==='defense'&&p===0))own.shields=own.deck.splice(0,5);}
 state.log.push({index:state.log.length,turn:state.turn,round:3,player:null,type:'practice',text:'練習盤面：'+scenario.title});
 if(JSON.stringify(physicalCards(state).map(x=>x.uid).sort())!==JSON.stringify(original))throw Error('練習盤面のカードを確認できません');
 return {scenario:{...scenario},decks,state};
}
