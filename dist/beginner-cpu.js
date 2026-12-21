import {card,playFaces,power,getLegalActions,gameFinished,manaCivilizations,manaPayment,risksLastCardsOnEntry,chooseAI} from './engine.js';

export const beginnerCPULabel=cpu=>cpu==='easy'?'やさしいCPU':'通常CPU';
export const beginnerCPUOptions=battle=>battle?.practiceScenario?.beginner===true&&battle.practiceScenario.id==='beginner-free'&&battle.practiceScenario.cpu==='easy'?{choose:chooseBeginnerCPU}:{};

// Tutorial policy: current legal moves only, without search, private opponent
// identities, library order, random draws or changes to the position.
export function chooseBeginnerCPU(s,player=1){
 if(!s||gameFinished(s)||s.decision?.externalFact2742)return null;
 const actions=getLegalActions(s);if(!actions.length||actions[0].player!==player)return null;
 const first=kind=>actions.find(a=>a.kind===kind),own=s.players[player],other=s.players[1-player];
 // The engine's payment branch only uses the pending pool, colors and cost.
 if(s.decision?.type==='manaPayment')return chooseAI(s)??first('cancelMana')??actions[0];
 if(s.decision?.type==='block')return first('block')||first('guardman')||first('noBlock')||actions[0];
 if(s.decision?.type==='fight'&&s.decision.source&&card(s.decision.source)?.g189BattleWin)return chooseAI(s)??first('skipFight');
 if(s.decision?.type==='trigger')return chooseAI(s)??actions[0];
 if(s.decision?.type==='entryOrder'&&own.deck.length===4&&actions.some(a=>a.cardId==='dm23rp3-014'))return chooseAI(s);
 if(s.decision?.type==='extended'){
  const source=s.decision.task?.source,c=source&&card(source);
  // Respect optional stops throughout the shield resolution, even for ordinary triggers.
  if(s.decision.task?.op==='g20Select'&&s.decision.task.origin==='hand'&&own.deck.length<=6)return chooseAI(s);
  if(s.decision.task?.op==='g27_RaidPick'&&own.deck.length===1)return chooseAI(s);
  if(s.decision.task?.op==='g34_GraveSpell594'||s.triggers?.player===player||c?.superTrigger||c?.triggerPlus)return chooseAI(s)??actions[0];
 }
 if(s.decision)return actions[0];
 const charges=actions.filter(a=>a.kind==='charge');
 if(charges.length){
  // Keep a cheap creature in hand when a charge of the right color lets it enter this turn.
  const ready=own.mana.filter(x=>!x.tapped);
  const assess=a=>{
   const fromGrave=a.origin==='grave';
   const source=(fromGrave?own.grave:own.hand).find(x=>x.uid===a.uid),c=card(source);
   const usable=manaCivilizations(c).length>1?ready:[...ready,{...source,tapped:false}];
   const playable=own.hand.some(x=>x.uid!==a.uid&&playFaces(card(x)).some(f=>
    f.type==='creature'&&!f.evolution&&f.cost>=1&&f.cost<=3&&manaPayment(usable,f)!==null));
   return {a,playable,fromGrave,weight:c.cost+(c.type==='spell'?1:0)};
  };
  return charges.map(assess).sort((x,y)=>y.playable-x.playable||y.fromGrave-x.fromGrave||y.weight-x.weight||x.a.id-y.a.id)[0].a;
 }
 const plays=actions.filter(a=>a.kind==='play'),face=a=>playFaces(card(a.cardId))[a.face||0];
 const creatures=plays.filter(a=>face(a).type==='creature').sort((a,b)=>(a.cost??face(a).cost)-(b.cost??face(b).cost)||a.id-b.id);
 if(creatures.length&&risksLastCardsOnEntry(face(creatures[0]),own.deck.length))return chooseAI(s);
 if(creatures.length)return creatures[0];
 const publicOther=other.battle.filter(x=>!x.faceDown&&!x.hidden&&!x.sealed),ready=own.battle.some(x=>!x.tapped&&!x.sealed&&x.entered<s.turn&&!card(x).blocker);
 const useful=a=>{const c=face(a);
  if(c.effect==='destroySmall')return publicOther.some(x=>power(x,false,s)<=2000);
  if(c.g71Effect==='Tornado')return publicOther.some(x=>power(x,false,s)<=4000);
  if(c.effect==='tap'||c.effect==='tapAll')return ready&&publicOther.some(x=>!x.tapped);
  if(c.effect==='buff')return ready;
  if(c.effect==='unblock')return ready&&publicOther.some(x=>card(x).blocker);
  return false;
 };
 const spell=plays.filter(useful).sort((a,b)=>(a.cost??face(a).cost)-(b.cost??face(b).cost)||a.id-b.id)[0];if(spell)return spell;
 if(first('toAttack'))return first('toAttack');
 return actions.find(a=>a.kind==='attack'&&a.target==='player')||first('attack')||first('endTurn')||actions[0];
}
