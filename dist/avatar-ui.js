import {cleanProfile,icons,frames} from './avatar.js';
import {CHARACTER_ERAS} from './character-roster.js';

export const legendTarget=CHARACTER_ERAS.reduce((n,e)=>n+e.normal.length+e.bosses.length,0);
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
export function frameProgress(data,facts={}){
 const wins=Math.max(count(data.honorStats?.wins),count(facts.wins))+count(data.onlineWins);
 const heroes=count(facts.heroes),streak=count(facts.streak);
 const unlocked=new Set(['silver',...(data.unlockedFrames||[]).filter(id=>Object.hasOwn(frames,id))]);
 if(wins>=10)unlocked.add('bronze');
 if(wins>=50)unlocked.add('gold');
 if(wins>=100)unlocked.add('rainbow');
 if(streak>=10)unlocked.add('flame');
 if(legendTarget&&heroes>=legendTarget)unlocked.add('platinum');
 return {unlocked,wins,heroes,streak};
}
export function nextFrameHint(data,facts){
 const {unlocked,wins,heroes,streak}=frameProgress(data,facts);
 const next=[['bronze',wins,10,'勝'],['gold',wins,50,'勝'],['rainbow',wins,100,'勝'],
  ['flame',streak,10,'連勝'],['platinum',heroes,legendTarget,'人']]
  .filter(([key])=>!unlocked.has(key)).sort((a,b)=>b[1]/b[2]-a[1]/a[2])[0];
 if(!next)return '全フレーム解放済み';
 const [key,now,target,unit]=next;
 return frames[key][0]+'枠まで '+(key==='flame'?'最高記録 '+now+' / '+target+'連勝':(key==='platinum'?'レジェンド ':'')+'あと'+(target-now)+unit);
}
export function availableProfile(p,progress){
 const value=cleanProfile(p);
 if(!progress.unlocked.has(value.frame))value.frame='silver';
 if(value.creature&&!library.has(value.creature))return {icon:value.icon,frame:value.frame};
 return value;
}

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
let library=new Map(),art,entries;
export function setAvatarCards(cards,renderer){
 library=new Map(cards.filter(c=>!c.hidden&&!c.faceDown&&(c.type==='creature'||c.faces?.some(f=>f.type==='creature'))).map(c=>[c.id,c]));
 art=renderer;
 entries=null;
}
export function emblem(value,size=''){
 const p=cleanProfile(value),card=library.get(p.creature);
 const label=card?.name||icons[p.icon][0];
 return `<span class="lab-emblem frame-${p.frame} ${size}" role="img" aria-label="${frames[p.frame][0]}の枠・${escape(label)}"><span class="avatar-crop" style="--x:${p.x??50}%;--y:${p.y??30}%;--zoom:${p.zoom??150}%"><span aria-hidden="true">${icons[p.icon][1]}</span>${card?art.html(card):''}</span></span>`;
}
export const smallAvatar=p=>p?emblem(p,'avatar-small'):'';
export function avatarPair(mine,peer,label){
 return mine||peer?'<div class="avatar-pair">'+smallAvatar(mine)+'<b>'+escape(label)+'</b>'+smallAvatar(peer)+'</div>':'';
}
export function roomAvatars(room,own){
 const me=room.players?.[room.seat]?.avatar||own,peer=room.players?.[1-room.seat]?.avatar;
 return me||peer?[me||{},peer||{}]:null;
}
const civs=['光','水','闇','火','自然','無色','多色'];
const pageSize=12;
export function avatarChoices(p,filter){
 if(!entries)entries=[...library.values()].map(c=>{
  const colors=[...new Set((c.civilizations?.length?c.civilizations:(c.civ||'無色').split('/')).map(v=>v==='ゼロ'?'無色':v))];
  if(colors.length>1)colors.push('多色');
  return {card:c,colors,key:normalize(c.name+' '+c.id)};
 });
 const q=normalize(filter.q||''),matches=entries.filter(x=>(!filter.civ||x.colors.includes(filter.civ))&&x.key.includes(q));
 if(!matches.length)return '<p role="status">該当するクリーチャーがいません。</p>';
 const pages=Math.ceil(matches.length/pageSize),page=filter.page=Math.min(pages-1,Math.max(0,filter.page||0));
 const nav=(n,text,disabled)=>`<button type="button" class="btn" data-action="profile-page" data-id="${n}" ${disabled?'disabled':''}>${text}</button>`;
 return `<div class="avatar-page">${nav(page-1,'前へ',page===0)}<span role="status">${matches.length.toLocaleString('ja-JP')}件 · ${page+1}/${pages}</span>${nav(page+1,'次へ',page+1===pages)}</div><div class="avatar-grid">`+
 matches.slice(page*pageSize,(page+1)*pageSize).map(({card:c})=>`<button type="button" class="btn" data-action="profile-style" data-kind="creature" data-id="${escape(c.id)}" aria-label="${escape(c.name)}" aria-pressed="${p.creature===c.id}">${emblem({creature:c.id})}<span>${escape(c.name)}</span></button>`).join('')+'</div>';
}
export function profileOptions(p,progress,filter={}){
 const card=library.get(p.creature),showFrames=filter.section==='frames';
 const style=(type,id,body,locked=false)=>`<button class="btn" type="button" data-action="profile-style" data-kind="${type}" data-id="${id}" aria-pressed="${p[type]===id&&!(type==='icon'&&card)}" ${locked?'disabled':''}>${body}</button>`;
 const range=(key,name,min=0,max=100)=>`<label>${name}<input type="range" data-avatar-range="${key}" min="${min}" max="${max}" value="${p[key]}"></label>`;
 return `<div class="lab-style">
 <div class="avatar-preview">${emblem(p,'avatar-large')}<div><strong>${escape(card?.name||icons[p.icon][0])}</strong>
 ${card?range('zoom','拡大',100,300)+range('x','左右')+range('y','上下'):''}
 <button type="button" class="btn" data-action="profile-reset">初期設定に戻す</button></div></div>
 <p class="small">この端末に保存します。オンラインでは対戦相手やフレンドにも表示されます。</p>
 <div class="avatar-tabs" role="group" aria-label="変更する項目">
 <button type="button" class="btn" data-action="profile-section" data-id="icons" aria-pressed="${!showFrames}">アイコン</button>
 <button type="button" class="btn" data-action="profile-section" data-id="frames" aria-pressed="${showFrames}">フレーム</button>
 </div>
 <section ${showFrames?'hidden':''}>
 <h3>クリーチャー</h3>
 <div class="avatar-search"><input class="field" type="search" maxlength="80" id="avatar-query" aria-label="カード名で検索" placeholder="カード名で検索" value="${escape(filter.q||'')}"><select class="field" id="avatar-civ" aria-label="文明"><option value="">全文明</option>${civs.map(c=>'<option '+(filter.civ===c?'selected':'')+'>'+c+'</option>').join('')}</select></div>
 <section id="avatar-choices">${showFrames?'':avatarChoices(p,filter)}</section>
 <details><summary>記号から選ぶ</summary><div class="avatar-symbols">${Object.entries(icons).map(([id,[name,s]])=>style('icon',id,s+' '+name)).join('')}</div></details>
 </section><section ${showFrames?'':'hidden'}><h3>解放条件</h3><p class="small">手動CPU戦と記録済みのオンライン対戦で通算${progress.wins}勝<br>最高${progress.streak}連勝 · レジェンド${progress.heroes}/${legendTarget}人撃破（裏は対象外）</p>
 <div class="avatar-frames">${Object.entries(frames).map(([id,[name,condition]])=>{
 const locked=!progress.unlocked.has(id);
 return style('frame',id,`<i class="frame-${id}"></i>${name}<small>${locked?'未解放 · ':''}${condition}</small>`,locked);
 }).join('')}</div></section></div>`;
}
