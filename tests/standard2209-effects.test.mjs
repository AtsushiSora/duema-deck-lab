import fs from'node:fs';import{createHash}from'node:crypto';import test from'node:test';import assert from'node:assert/strict';import{randomBytes}from'node:crypto';import{sealRoom,openRoom,projectRoom}from'../server/duel-core.mjs';import{shieldCards}from'../dist/shield-state.js';import{e,field,add,give,pick,verifyBatch,N,L,F,W}from'./target10000-fixture.mjs';import{act,inst}from'./target-fixture.mjs';
const MA='dmr09-006',EG='dmx13-015',CR='dmr22-024';verifyBatch(2209);e.setRandomSource(null);const legal=s=>e.getLegalActions(s),has=(s,p,z,x)=>s.players[p][z].some(y=>y.uid===x.uid),vals=s=>(s.decision?.choices||[]).map(x=>x.value?.uid??x.value),phys=s=>e.physicalCards(s).map(x=>x.uid).sort();
function board(p=0){const s=field();s.active=p;s.format='advance';for(const q of[0,1]){give(s,q,'deck',Array(35).fill(N));give(s,q,'mana',Array(15).fill(W));for(let i=0;i<15;i++){add(s,q,'mana',L);add(s,q,'mana','dm01-s06');add(s,q,'mana',N);add(s,q,'mana',F);}}return s;}
const room=s=>({schemaVersion:1,code:'1234567890ABCDEF',revision:1,hostUid:'h',guestUid:'g',profiles:[{name:'H'},{name:'G'}],phase:'playing',engineVersion:e.ENGINE_VERSION,expiresAt:Date.now()+60000,updatedAt:Date.now(),events:[],requests:[],game:s});
function restore(s){const k=randomBytes(32).toString('base64'),r=openRoom(sealRoom(room(s),k),k);assert.deepEqual(legal(s),legal(r.game));assert.deepEqual(phys(s),phys(r.game));return r.game;}
function done(s){for(let i=0;s.decision&&s.winner===null;i++){assert.ok(i<150,JSON.stringify(s.decision));if(s.decision.type==='effectOrder')act(s,'orderEffect');else if(vals(s).includes(null))pick(s,null);else e.step(s,legal(s).find(a=>['allowLeave','skipTrigger','noBlock'].includes(a.kind))||e.chooseAI(s));}}
function cast(s,id){s.phase='main';const x=add(s,s.active,'hand',id);act(s,'play',a=>a.uid===x.uid&&!a.alternative);return x;}





function attack(s,x){s.phase='attack';act(s,'attack',a=>a.uid===x.uid&&a.target==='player');}
function native(s,p,source,defs){s.phase='main';s.extTasks=[{op:'g34_Sequence',p,source,defs}];act(s,'toAttack');}
function end(s){s.phase='attack';act(s,'endTurn');done(s);}





function order(s,id){const q=s.pendingEffects.find(x=>x.source===id);assert.ok(q,JSON.stringify(s.pendingEffects));act(s,'orderEffect',a=>a.effectId===q.effectId);}







for(const p of[0,1])for(const mode of['take','decline','none'])test('Matrix paid6 optional actual destruction then ENEMY publicly reveals until first <=cost nonEvo and mandatory puts, no-match shuffles no loss QA36828 '+[p,mode],()=>{let s=board(p),v=add(s,1-p,'battle','dm01-008');give(s,1-p,'deck',mode==='none'?['dm01-015','dmx13-s02','dm02-s02']:['dm01-015','dm02-s02',N,'dm01-008']);const top=s.players[1-p].deck.slice(),x=cast(s,MA);s=restore(s);pick(s,mode==='decline'?null:v.uid);if(mode==='take'){assert.equal(s.decision.task.op,'g34_Select');assert.equal(s.decision.player,1-p);assert.ok(vals(s).includes(top[2].uid)&&!vals(s).includes(top[1].uid)&&!vals(s).includes(null));pick(s,top[2].uid);}done(s);assert.equal(has(s,1-p,'grave',v),mode!=='decline');assert.equal(has(s,1-p,'battle',top[2]),mode==='take');assert.equal(s.winner,null);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,6);});
for(const p of[0,1])test('Matrix destruction replaced by actual Galaxy stay does NOT reveal/deploy and leaving source not needed once queued '+p,()=>{const s=board(p),v=add(s,1-p,'battle','dm28-002');v.g35ShieldForce=s.players[1-p].shields[0].uid;const deck=s.players[1-p].deck.map(x=>x.uid);cast(s,MA);pick(s,v.uid);done(s);assert.ok(has(s,1-p,'battle',v));assert.deepEqual(s.players[1-p].deck.map(x=>x.uid),deck);});
for(const p of[0,1])for(const empty of[false,true])test('Egg paid6 no attack and ALL grave shuffled into own deck EVEN empty QA36771 '+[p,empty],()=>{const s=board(p);give(s,p,'grave',empty?[]:[W,'dm01-015',N]);const grave=s.players[p].grave.slice(),deck=s.players[p].deck.length,x=cast(s,EG);done(s);assert.equal(s.players[p].grave.length,0);assert.equal(s.players[p].deck.length,deck+grave.length);assert.ok(grave.every(g=>has(s,p,'deck',g)));assert.ok(s.log.some(x=>x.text?.includes('墓地を')&&x.text.includes('シャッフル')));s.phase='attack';assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===x.uid));});
for(const p of[0,1])for(const mode of['take','decline','colored','spell'])test('Egg own-start BOTTOM1 actual card mill then optional sacrifice and SAME colorless free summon, colored/spell excluded '+[p,mode],()=>{let s=board(1-p),x=add(s,p,'battle',EG),id=mode==='colored'?N:mode==='spell'?'dm01-015':'dm26ex4-041';give(s,p,'deck',[N,N,N,N,id]);const bottom=s.players[p].deck.at(-1),top=s.players[p].deck[0];s.phase='attack';act(s,'endTurn');if(mode==='take'||mode==='decline'){assert.equal(s.decision.task.op,'g34_SelfSacrifice407');s=restore(s);pick(s,mode==='take'?true:null);if(mode==='take'){assert.equal(s.decision.task.op,'g34_Execute');pick(s,bottom.uid);}}done(s);assert.ok(has(s,p,mode==='take'?'grave':'battle',x));assert.ok(has(s,p,mode==='take'?'battle':'grave',bottom));assert.ok(has(s,p,'hand',top));assert.equal(s.players[p].mana.filter(x=>x.tapped).length,0);});
const all=JSON.parse(fs.readFileSync('dist/cards.json')).cards,LW=all.find(c=>c.type==='creature'&&!c.spellFace&&e.civilizations(c).includes('光')&&e.civilizations(c).includes('水')).id;
for(const p of[0,1])for(const good of[false,true])test('Crest QA37870 actual LW creature + spell + D2 field qualifies both creature colors, paid3 shuffles SELF and grants only player guard current turn '+[p,good],()=>{let s=board(p);give(s,p,'deck',[good?LW:L,'dm01-015','dmr23-014',N,N]);const x=cast(s,CR);done(s);assert.ok(has(s,p,'deck',x));assert.equal(s.extLimits?.some(x=>x.kind==='g750CannotAttackPlayer')||false,good);assert.equal(s.players[p].mana.filter(x=>x.tapped).length,3);});
for(const p of[0,1])for(const good of[false,true])test('Crest literal Revolution0 real empty-shield player attack free cast, succeeds stops attack and PLAYER attacks only, fails direct attack can finish '+[p,good],()=>{let s=board(1-p);give(s,p,'shields',[]);give(s,p,'deck',[good?LW:L,'dm01-015','dmr23-014',N,N]);const x=add(s,p,'hand',CR),a=add(s,1-p,'battle',N),b=add(s,1-p,'battle',N),target=add(s,p,'battle',N,{tapped:true});attack(s,a);assert.equal(s.decision.task.op,'g50_Rev0Spell2093');s=restore(s);pick(s,true);if(good){assert.equal(s.attack,null);assert.ok(has(s,p,'deck',x));assert.ok(!legal(s).some(a=>a.kind==='attack'&&a.uid===b.uid&&a.target==='player'));assert.ok(legal(s).some(a=>a.kind==='attack'&&a.uid===b.uid&&a.target===target.uid));assert.equal(s.winner,null);}else{assert.ok(s.attack);done(s);assert.equal(s.winner,1-p);}assert.equal(s.players[p].mana.filter(x=>x.tapped).length,0);});
