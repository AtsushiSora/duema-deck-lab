import {card,playFaces,power,getLegalActions,gameFinished} from './engine.js';

export const beginnerCPULabel=cpu=>cpu==='easy'?'やさしいCPU':'通常CPU';
export const beginnerCPUOptions=battle=>battle?.practiceScenario?.beginner===true&&battle.practiceScenario.id==='beginner-free'&&battle.practiceScenario.cpu==='easy'?{choose:chooseBeginnerCPU}:{};

// Tutorial policy: current legal moves only, without search, private opponent
// identities, library order, random draws or changes to the position.
export function chooseBeginnerCPU(s,player=1){
 if(!s||gameFinished(s))return null;
 const actions=getLegalActions(s);if(!actions.length||actions[0].player!==player)return null;
 const first=kind=>actions.find(a=>a.kind===kind),own=s.players[player],other=s.players[1-player];
 if(s.decision?.type==='manaPayment')return first('confirmMana')||actions.find(a=>a.kind==='selectMana'&&!s.decision.selected.includes(a.uid))||first('cancelMana')||actions[0];
 if(s.decision?.type==='block')return first('block')||first('guardman')||first('noBlock')||actions[0];
 if(s.decision?.type==='trigger')return first('useTrigger')||actions[0];
 if(s.decision)return actions[0];
 const charges=actions.filter(a=>a.kind==='charge');
 if(charges.length)return charges.map(a=>({a,c:card(own.hand.find(x=>x.uid===a.uid))})).sort((x,y)=>(y.c.cost+(y.c.type==='spell'?1:0))-(x.c.cost+(x.c.type==='spell'?1:0))||x.a.id-y.a.id)[0].a;
 const plays=actions.filter(a=>a.kind==='play'),face=a=>playFaces(card(a.cardId))[a.face||0];
 const creatures=plays.filter(a=>face(a).type==='creature').sort((a,b)=>(a.cost??face(a).cost)-(b.cost??face(b).cost)||a.id-b.id);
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
