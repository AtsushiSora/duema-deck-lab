// Pin the chosen face when declaring S・Back, before any payment resolves.
export function strikeBackVariants2097(s,p,x,api){
 const original=api.card(x),granted=!!original.spellFace&&api.creatures(s,p).some(y=>
  !y.sealed&&!y.faceDown&&api.effective(y,s).g2097TwinStrikeBack);
 return api.faces(original).flatMap((c,face)=>{
  const printed=c.strikeBack&&(!c.g2321StrikeBackEnemyCount||s.players[p].hand.some(y=>y.uid===x.uid)&&api.creatures(s,1-p).filter(y=>!y.sealed&&!y.faceDown).length>=c.g2321StrikeBackEnemyCount);
  const superSB=c.g2384SuperSB&&s.players[p].hand.some(y=>y.uid===x.uid)&&s.players[p].mana.length>=5&&['光','水','闇','火','自然'].every(color=>s.players[p].mana.some(y=>!y.faceDown&&api.manaColors(api.zoneCard(s,p,y,'mana'),s,p).includes(color)));
  const rules=[...(superSB?[{any:true}]:[]),...(printed?[{cost:c.strikeBackCost,race:c.strikeBackRace,races:c.strikeBackRaces,multi:!!c.strikeBackMulti,
   colors:c.strikeBackColors||[c.strikeBackColor||'闇']}]:[]),...(granted?[{twin:true}]:[]),...(c.type==='spell'&&api.creatures(s,p).some(y=>!y.sealed&&!y.faceDown&&api.effective(y,s).g2212SameColorSB)?[{colors:api.colors(c)}]:[])];
  return rules.length&&api.canCast(s,p,c)?[{c,face,rules}]:[];
 });
}
export function strikeBackPayment2097(y,variant,api){
 const c=api.card(y);
 return variant.rules.some(r=>r.any?true:r.twin?!!c.spellFace:r.multi?new Set(api.faces(c).flatMap(api.colors)).size>1:api.faces(c).some(f=>
  (r.cost===undefined||(api.cost?api.cost(f):Number(f.cost))===r.cost)&&(r.race||r.races?.length?(r.races||[r.race]).some(name=>String(f.race).includes(name)):
   api.colors(f).some(color=>r.colors.includes(color)))));
}
