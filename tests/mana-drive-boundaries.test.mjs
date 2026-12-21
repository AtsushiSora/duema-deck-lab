import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { sealRoom, openRoom } from '../server/duel-core.mjs';
import { e, data, setup, inst, act, attack, drain } from './target-fixture.mjs';

// Read the requirement from the printed text, independently of the compiled
// engine filters. Use the same tapped cards on both sides of the boundary.
const joker = 'dmsd01-012';
const examples = {
  光文明: 'dm01-075', 水文明: 'dm01-083', 闇文明: 'dm01-090',
  火文明: 'dm01-097', 自然文明: 'dm01-108', ジョーカーズ: joker,
  '《はずれポンの助》': 'dmrp04s-057'
};
const drives = data.cards.filter(c => c.gr && c.text.includes('マナドライブ'));
const attacks = new Set(['promoy18-024','dmrp10-021','dmrp11-045','dmsd11-003','dmrp10-017','dmrp10-s08']);
const departures = new Set(['dmrp10-096','dmrp10-001','dmrp11-072']);
const grants = {
  'dmsd12-015': 'slayer', 'dmrp10-058': 'machFighter', 'dmrp10-089': 'speedAttacker',
  'dmrp11-096': 'guardman', 'dmrp10-072': 'blocker', 'dmrp10-065': 'blocker', 'dmrp11-064': 'g571Saver'
};

const inventory = s => e.physicalCards(s).map(x=>x.uid).sort();

function board(id, p) {
  const s = setup();
  s.active = p;
  s.turn = 3;
  s.format = 'advance';
  const own = s.players[p], other = s.players[1-p];
  const x = inst(id), next = inst('dmsd08-016');
  own.gr = [x, next];
  const enemy = inst(id === 'dmrp11-051' ? 'dm01-076' : 'dm01-108');
  if (id === 'dmrp10-022' || id === 'dmbd12-g04') enemy.powerModifiers = [{amount: 4000}];
  other.battle = [enemy];
  const held = inst('dm01-108');
  other.hand = [held];
  const top = inst(id === 'promoy18-070' ? joker : 'dm01-108');
  own.deck[0] = top;
  own.deck[1] = inst('dm01-108');
  if (id === 'dmrp10-s01') own.hand = [inst(joker)];
  if (id === 'dmrp10-017') own.hand = [inst('dmsd11-018')];
  const grave = {
    'dmrp11-045': 'dm01-090', 'dmex07-021': 'dm01-027', 'promoy18-025': joker,
    'dmrp12-022': 'dm01-090', 'dm26ex4-063': 'dmex08-139'
  }[id];
  if (grave) own.grave = [inst(grave)];
  if (id === 'dmrp11-072') own.hand = [inst('dmrp09-087')];
  return {s,p,own,other,x,next,top,enemy,held};
}

function summon({s,p}) {
  s.extTasks = [{op:'g34_AuraGr1353', p, source:'dmsd11-018'}];
  act(s,'toAttack');
}

function resolve({s,p,own,x,enemy}, enabled) {
  const id = x.cardId;
  summon({s,p});
  if (attacks.has(id)) {
    drain(s);
    x.entered = 0;
    if (id === 'dmrp10-s08') {
      enemy.tapped = true;
      attack(s,x.uid,enemy.uid);
    } else attack(s,x.uid);
  }
  if (departures.has(id)) {
    drain(s);
    if (id === 'dmrp11-072') {
      own.hasAuras1352 = true;
      own.battle.push({...own.hand.pop(),cardOwner:p,
        auraTo1352:{uid:x.uid,incarnation:x.incarnation||0}});
    }
    s.phase = 'main';
    s.extTasks = [{op:'g34_ExactMove',p,source:id,owner:p,target:x.uid,
      targetIncarnation:x.incarnation||0,to:'grave'}];
    act(s,'toAttack');
  }
  if (e.card(id).text.includes('このクリーチャーを破壊してもよい。そうしたら')) {
    assert.equal(s.decision?.task?.op === 'g34_SelfSacrifice407',enabled,'sacrifice offered');
    if (enabled) act(s,'extended',a => s.decision.choices[a.choice]?.value === true);
  }
  finish(s);
  if (departures.has(id)) assert.equal(own.gr.at(-1),x);
}

function finish(s) {
  // Take optional effects and choose the first legal target deterministically.
  for (let n=0; s.decision; n++) {
    assert.ok(n<30);
    const a = e.getLegalActions(s).find(a => a.kind === 'extended' &&
      s.decision.choices[a.choice]?.value != null);
    e.step(s,a || e.chooseAI(s));
  }
}

function outcome({s,p,own,other,x,next,top,enemy,held}) {
  const id = x.cardId;
  if (grants[id]) return Boolean(e.effectiveCard(x,s)[grants[id]]);
  switch (id) {
    case 'dmrp11-038': return other.hand.includes(enemy);
    case 'dmsd11-010':
    case 'promoy18-024': return !!s.extLimits?.some(l=>l.g190Freeze && (l.ref?.uid||l.uid) === enemy.uid);
    case 'dmbd12-g04': return e.power(enemy,false,s) === 2000;
    case 'dmrp10-022': return e.power(enemy,false,s) === 4000;
    case 'dmrp11-051':
    case 'dmrp11-019':
    case 'dmrp12-051':
    case 'dmrp10-052':
    case 'dmex08-227': return other.grave.includes(enemy);
    case 'dmrp10-021':
    case 'dmrp11-082':
    case 'dmrp12-045': return other.grave.includes(held) && !other.hand.includes(held);
    case 'dmrp11-045':
    case 'dmex07-021': return own.grave.length === 0 && own.hand.length === 1;
    case 'dmrp11-016': return own.hand.length === 3;
    case 'dmsd11-003': return own.hand.includes(top);
    case 'dmrp10-096': return own.mana.includes(top);
    case 'dmrp10-001':
    case 'dmrp12-013': return own.shields.includes(top);
    case 'dmrp10-034':
    case 'dmrp12-034': return enemy.tapped;
    case 'dmrp11-032':
    case 'dmex08-190': return own.battle.includes(next);
    case 'dmrp12-029': return other.mana.includes(enemy);
    case 'dmrp12-039':
    case 'dmrp10-s01': return own.hand.length === 2 && own.hand.includes(top);
    case 'dmrp12-057': return own.mana.includes(top) || own.hand.includes(top);
    case 'promoy18-070': return own.hand.includes(top);
    case 'dmrp12-004':
    case 'dmrp11-057': {
      x.tapped = true;
      s.active = 1-p;
      s.phase = 'attack';
      const actions = e.getLegalActions(s).filter(a => a.kind === 'attack' && a.uid === enemy.uid);
      return id === 'dmrp12-004' ? !actions.length : actions.length === 1 && actions[0].target === x.uid;
    }
    case 'dmrp11-089': return e.power(x,true,s) === e.card(id).power+3000;
    case 'dmrp10-029': return e.matchupPower(x,enemy,true,s) === e.card(id).power+3000;
    case 'promoy18-025': return own.grave.length === 0 && own.mana.some(c=>c.cardId === joker);
    case 'dmrp11-011': return other.deck.at(-1) === enemy;
    case 'dmrp11-012': return other.shields.includes(enemy);
    case 'dmrp10-017': return own.grave.some(c=>c.cardId === 'dmsd11-018');
    case 'dmrp12-022': return own.battle.some(c=>c.cardId === 'dm01-090');
    case 'dmrp11-028': return own.battle.length === 2;
    case 'dmrp11-063': return e.effectiveCard(x,s).extraBreak === 1;
    case 'dmrp12-s09': return own.shields.length + other.shields.length === 9;
    case 'dmrp10-s08': return !x.tapped;
    case 'dmrp11-024': return own.battle.includes(top);
    case 'dm26ex4-063': return own.battle.some(c=>c.auraTo1352?.uid === x.uid);
    case 'dmrp12-001': return other.deck.slice(-2).includes(enemy) && !other.hand.length;
    case 'dmrp11-072': return own.hand.some(c=>c.cardId === 'dmrp09-087');
    default: assert.fail('Missing mana drive outcome for '+id);
  }
}

function requirement(text) {
  const [,count,key] = text.normalize('NFKC').match(/(\d+)枚以上で(.+?)があれば/);
  assert.ok(examples[key],key);
  return {count:Number(count),key};
}

for (const {id,name,text} of drives) {
  const {count:n,key} = requirement(text);
  const match = examples[key];
  const miss = key === '自然文明' ? 'dm01-090' : key.startsWith('《') ? joker : 'dm01-108';
  const cases = [
    ['one short',n-1,match,false],
    ['only opponent qualifies',n,miss,false],
    ['last card qualifies',n,match,true],
    ['one extra',n+1,match,true],
    ['hidden match',n,match,false],
    ['hidden filler',n,match,true]
  ];
  if (key.endsWith('文明')) cases.push(['five-color',n,'dm27-055',true]);
  for (const [label,count,last,enabled] of cases) test(name+' '+label,()=>{
    const ctx = board(id, label === 'last card qualifies' ? 0 : 1);
    const {s,own,other} = ctx;
    own.mana = Array.from({length:count},(_,i)=>({...inst(i===count-1 ? last : miss),tapped:true}));
    if (label === 'hidden match') own.mana.at(-1).faceDown = true;
    if (label === 'hidden filler') own.mana[0].faceDown = true;
    other.mana = Array.from({length:n},(_,i)=>inst(i ? miss : match));
    const before = inventory(s);
    resolve(ctx,enabled);
    assert.deepEqual(inventory(s),before);
    assert.equal(outcome(ctx),enabled,id+' '+key+' '+label);
  });
}

// https://dm.takaratomy.co.jp/rule/qa/31971/
// A first attack also triggers Namakeira. The last mana card can arrive
// between declaration and resolution, but not retroactively after the check.
for (const id of attacks) for (const first of ['drive','mana']) {
  test(e.card(id).name+' checks mana on resolution: '+first+' first',()=>{
    const ctx = board(id,1);
    const {s,own,x,enemy} = ctx;
    const {count:n,key} = requirement(e.card(id).text);
    own.mana = Array.from({length:n-1},()=>inst('dm01-108'));
    const watcher = inst('dmrp15-007');
    own.battle = [watcher];
    const shield = inst('dm01-108'), mana = inst(examples[key]);
    own.deck.unshift(shield,mana);
    const before = inventory(s);
    summon(ctx);
    drain(s);
    x.entered = 0;
    if (id === 'dmrp10-s08') enemy.tapped = true;
    attack(s,x.uid,enemy.tapped ? enemy.uid : 'player');
    assert.equal(s.decision?.type,'effectOrder');
    // A reconnect at the order prompt must preserve both legal orders.
    const keyBytes = randomBytes(32).toString('base64');
    const room = {schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',
      profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,
      expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s};
    const restored = openRoom(sealRoom(room,keyBytes),keyBytes).game;
    assert.deepEqual(e.getLegalActions(restored),e.getLegalActions(s));
    for (const game of [s,restored]) {
      act(game,'orderEffect',a=>a.uid === (first === 'mana' ? watcher.uid : x.uid));
      act(game,'extended',a=>game.decision.choices[a.choice].value === true);
      for (const card of [shield,mana]) act(game,'extended',a=>game.decision.choices[a.choice].value === card.uid);
      finish(game);
      assert.deepEqual(inventory(game),before);
    }
    assert.deepEqual(JSON.parse(JSON.stringify(restored.players)),JSON.parse(JSON.stringify(s.players)));
    assert.ok(own.mana.includes(mana));
    assert.ok(own.shields.includes(shield));
    assert.equal(outcome(ctx),first === 'mana');
  });
}
