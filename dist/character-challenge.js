import{CHARACTER_ERAS,EXTRA_CHARACTER_IDS,CHARACTER_NAMES,characterEra,isCharacterBoss,characterCleared,characterEraCleared,characterUnlockState}from'./character-roster.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function resolveCharacterDecks(data,registry){
 if(data?.schemaVersion!==1||data.characters?.length!==EXTRA_CHARACTER_IDS.length)throw Error('キャラクターデータの形式が正しくありません');const seen=new Set();
 return data.characters.map(h=>{const era=characterEra(h.id);if(!EXTRA_CHARACTER_IDS.includes(h.id)||seen.has(h.id)||h.name!==CHARACTER_NAMES[h.id]||h.era!==era?.id||!!h.boss!==isCharacterBoss(h.id))throw Error('キャラクターIDを確認してください');seen.add(h.id);const d={id:'character-'+h.id,name:h.name+' · '+h.title,format:'original',category:h.boss?'ボス':'キャラクター',cards:h.cards.map(r=>({...r})),hero:{...h,cards:undefined}};if(registry.validate(d).length||registry.coverage(d).unsupported||!h.signature?.length||h.signature.some(id=>!d.cards.some(r=>r.id===id)))throw Error(h.name+'の40枚構成を確認してください');return d;});
}
// The four protagonists share their era's ID. Original eras use their opening challenger.
export function characterCoverId(era,byId){
 const lead=byId.get(era.id)??byId.get(era.normal[0]);
 // Use Shobu's Bolshack and Hayate's Aqua Surfer (his signature is shared with Kagari).
 const pick=({shobu:'dmex04-027',duo:'dm05-024'})[era.id];
 return pick&&lead?.cards.some(c=>c.id===pick)?pick:lead?.hero.signature[0];
}
export function characterChallengeHTML(decks,eraId,state,{art=()=>'',ready=true}={}){
 const era=CHARACTER_ERAS.find(e=>e.id===eraId);if(!era)return'';const byId=new Map(decks.map(d=>[d.hero.id,d])),done=era.normal.filter(id=>characterCleared(id,state.progress,state.manualResults)).length;
 const expert=characterEraCleared(era,state.progress,state.manualResults);
 const pool=expert?[...era.normal,...era.bosses]:done===era.normal.length?era.bosses:era.normal;
 const next=pool.find(id=>byId.has(id)&&(expert?!state.mastered?.[id]:!characterCleared(id,state.progress,state.manualResults)));
 const hint=next?' 次の挑戦候補は'+(expert?'裏・':'')+esc(byId.get(next).hero.name)+'です。':expert?' この編は裏まで制覇しました。':'';
 const card=(id,boss=false)=>{const d=byId.get(id);if(!d)return'';const h=d.hero,r=state.progress?.[id]||state.manualResults?.['character:'+id]||{},won=characterCleared(id,state.progress,state.manualResults),unlock=characterUnlockState(id,state),locked=boss&&!unlock.unlocked;
 return `<article class="hero-card character-card ${expert&&state.mastered?.[id]?'is-mastered':''} ${boss?'character-boss':''} ${locked?'character-locked':''}" style="--hero-accent:${esc(h.accent)}"><div class="hero-art" aria-hidden="true">${art(h.signature[0])}</div><div class="hero-content"><div class="row spread"><span class="hero-number">${boss?'BOSS':'CHALLENGER'}</span>${won?'<span class="badge green defeated-badge">✓ 撃破済み</span>':boss?`<span class="badge">${locked?'🔒 未解放':'解放済み'}</span>`:''}</div><h3>${esc(h.name)}</h3><strong>${esc(h.title)}</strong><p>${esc(h.description)}</p>${locked?`<div class="character-unlock" role="status">あと<strong>${unlock.remaining.length}人</strong>に勝利で解放<small>残り：${unlock.remaining.map(x=>esc(CHARACTER_NAMES[x])).join('、')}</small></div>`:''}<div class="hero-record"><span>通算</span><strong>${esc(r.wins||0)}勝 ${esc(r.losses||0)}敗</strong></div><div class="hero-buttons"><button class="btn primary" data-action="hero-start" data-id="${esc(d.id)}" ${!ready||locked?'disabled':''}>${locked?'🔒 解放待ち':won?'もう一度挑む':'挑む'}</button>${expert?`<button class="btn" data-action="hero-expert" data-id="${esc(d.id)}" ${!ready||locked?'disabled':''}>${state.mastered?.[id]?'✓ 裏・撃破済み':'裏・最強に挑む'}</button>`:''}<button class="btn" data-action="hero-deck" data-id="${esc(d.id)}">40枚を見る</button></div></div></article>`;};
 return `<section class="character-era" aria-label="${era.label}チャレンジ"><p class="small" role="status">${expert?'裏を解放しました。裏では最強CPUが初手と山札を調整します。':done===era.normal.length?'ボスが解放されました。決戦の相手に挑みましょう。':'通常の相手を全員倒すとボスが解放されます。'}${hint}</p><div class="hero-grid">${era.normal.map(id=>card(id)).join('')}</div><div class="hero-intro"><span class="eyebrow">UNLOCK BOSS</span><h2>決戦の相手</h2><p class="small">一度解放したボスには、何度でも挑戦できます。</p></div><div class="hero-grid">${era.bosses.map(id=>card(id,true)).join('')}</div></section>`;
}
