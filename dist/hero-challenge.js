import {defeatedBadgeHTML} from './opponent-progress.js';
import {HERO_IDS,RIVAL_IDS,CHALLENGER_IDS} from './hero-draw.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function resolveHeroDecks(data,registry){
 if(data?.schemaVersion!==1||data.heroes?.length!==4)throw Error('主人公データの形式が正しくありません');
 const ids=new Set();return data.heroes.map(h=>{if(!HERO_IDS.includes(h.id)||ids.has(h.id))throw Error('主人公IDが正しくありません');ids.add(h.id);
 const d={id:'hero-'+h.id,name:h.name+' · '+h.title,format:'original',category:'主人公',cards:h.cards.map(x=>({...x})),hero:{...h,cards:undefined}};
 const errors=registry.validate(d);if(errors.length||registry.coverage(d).unsupported||!h.signature.length||h.signature.some(id=>!d.cards.some(x=>x.id===id)))throw Error('主人公の40枚構成を確認してください：'+h.name);return d;
 });
}
export function challengeOptions(deck){return {heroId:deck.hero.id,seat:1,signature:[...deck.hero.signature]};}
export function resolveRivalDecks(data,registry){
 if(data?.schemaVersion!==1||data.rivals?.length!==RIVAL_IDS.length)throw Error('ライバルデータの形式が正しくありません');
 const ids=new Set();return data.rivals.map(h=>{
  if(!RIVAL_IDS.includes(h.id)||ids.has(h.id)||!HERO_IDS.includes(h.rivalOf))throw Error('ライバルIDが正しくありません');ids.add(h.id);
  const d={id:'rival-'+h.id,name:h.name+' · '+h.title,format:'original',category:'ライバル',cards:h.cards.map(x=>({...x})),hero:{...h,cards:undefined}};
  const errors=registry.validate(d);if(errors.length||registry.coverage(d).unsupported||!h.signature.length||h.signature.some(id=>!d.cards.some(x=>x.id===id)))throw Error('ライバルの40枚構成を確認してください：'+h.name);return d;
 });
}
export function recordHeroResult(progress,heroId,gameId,winner,outcome=null){
 if(!CHALLENGER_IDS.includes(heroId)||!([0,1].includes(winner)||winner===null&&['draw','mutual-loss','unresolved','rematch'].includes(outcome?.kind))||!gameId)return progress||{};
 const old=progress?.[heroId]||{wins:0,losses:0,games:[]};if(old.games?.includes(gameId))return progress;
 return {...progress,[heroId]:{wins:(old.wins||0)+(winner===0?1:0),losses:(old.losses||0)+(winner===1||outcome?.kind==='mutual-loss'?1:0),...(outcome?.kind==='draw'||old.draws?{draws:(old.draws||0)+(outcome?.kind==='draw'?1:0)}:{}),...(outcome?.kind==='mutual-loss'||old.mutualLosses?{mutualLosses:(old.mutualLosses||0)+(outcome?.kind==='mutual-loss'?1:0)}:{}),...(['unresolved','rematch'].includes(outcome?.kind)||old.unresolved?{unresolved:(old.unresolved||0)+(['unresolved','rematch'].includes(outcome?.kind)?1:0)}:{}),games:[gameId,...old.games||[]].slice(0,64)}};
}
export function heroChallengeHTML(decks,progress,{art=()=>'',ready=true,group='hero',defeated=null}={}){
 const rival=group==='rival',label=rival?'ライバル':'主人公',ids=rival?RIVAL_IDS:HERO_IDS;
 return `<section class="hero-challenge" aria-label="${label}チャレンジ"><div class="hero-intro"><span class="eyebrow">${rival?'RIVAL':'HERO'} CHALLENGE</span><h2>${rival?'宿敵たちに挑め。':'歴代主人公に挑め。'}</h2><p>あなたのデッキで、${decks.length}人の切り札を攻略しよう。</p></div><div class="hero-grid">${decks.map(d=>{const h=d.hero,r=progress?.[h.id]||{},won=defeated?defeated(d):(r.wins||0)>0;return `<article class="hero-card" style="--hero-accent:${esc(h.accent)}"><div class="hero-art" aria-hidden="true">${art(h.signature[0])}</div><div class="hero-content"><div class="row spread"><span class="hero-number">CHALLENGER ${ids.indexOf(h.id)+1}</span>${defeatedBadgeHTML(won)}</div><h3>${esc(h.name)}</h3><strong>${esc(h.title)}</strong><p>${esc(h.description)}</p><div class="hero-record" aria-label="${esc(h.name)}との戦績"><span>通算</span><strong>${esc(r.wins||0)}勝 ${esc(r.losses||0)}敗</strong></div><div class="hero-buttons"><button class="btn primary" data-action="hero-start" data-id="${esc(d.id)}" ${ready?'':'disabled'}>${won?'もう一度挑む':'挑む'}</button><button class="btn" data-action="hero-deck" data-id="${esc(d.id)}">40枚を見る</button></div></div></article>`;}).join('')}</div></section>`;
}
