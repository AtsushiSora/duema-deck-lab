export const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cardPath = id => '/cards/'+encodeURIComponent(id)+'/';
export function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・＝=\-「」]/g,'');
}
// A purchase URL needs one exact edition. Prefix matches are for search only.
export function resolvePrinting(versions,requested){
  if(!requested.length)return versions[0].id;
  if(requested.length!==1||!requested[0])return '';
  const number=requested[0].normalize('NFKC').trim().toLowerCase();
  const matches=versions.filter(v=>[v.id,v.number].some(n=>n&&n.toLowerCase()===number));
  return matches.length===1?matches[0].id:'';
}
export function matchedPrinting(card,key){
  const keys=Array.isArray(key)?key:[key];
  const ids=[card.id,...card.prints];
  const exact=ids.find(p=>keys.includes(normalize(p)));
  if(exact)return exact;
  const prefixes=keys.filter(k=>/^dm[a-z0-9]{2,}/.test(k));
  const matches=ids.filter(id=>prefixes.some(k=>normalize(id).startsWith(k)));
  return matches.length===1?matches[0]:'';
}
export function tile({id,name,civ,type,cost,faceName},printing='') {
  const e=escapeHTML;
  const selected=typeof printing==='string'&&printing&&printing!==id?printing:'';
  return `<a class="tile" href="${cardPath(id)}${selected?'?print='+encodeURIComponent(selected):''}"><span class="gem" data-color="${e(civ.split('/')[0])}">${e(cost)}</span><span><b>${e(name)}</b><small>${faceName?e(faceName)+'　':''}${e(civ)}　${e(type)}${selected?'　'+e(selected.toUpperCase()):''}</small></span><i>›</i></a>`;
}
export function productLabel(url) {
  return url?'楽天市場でこのカードを見る ↗':'楽天市場でこのカードを検索 ↗';
}
export function editionLinks(name,print,url,reference) {
  const search=q=>'https://search.rakuten.co.jp/search/mall/'+encodeURIComponent('デュエマ '+q)+'/';
  return {official:reference||'https://dm.takaratomy.co.jp/card/detail/?id='+encodeURIComponent(print),
    product:url||search(name+' '+print.toUpperCase()), all:search(name)};
}

export function bookmark(id,name){
  return `<button class="bookmark" hidden type="button" data-card="${escapeHTML(id)}" aria-pressed="false" aria-label="${escapeHTML(name)}のお気に入り"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4q0-1 1-1h12q1 0 1 1v17l-7-5z"/></svg></button>`;
}
export function resultTile(card,printing){
  return '<div class="result-row">'+tile(card,printing)+bookmark(card.id,card.name)+'</div>';
}

// Use one entry per category on the Japanese calendar day. When a category
// is empty, fill its space from the remaining pools without relabelling cards.
export function dailySpots(groups,now=Date.now()){
  const day=Math.floor((now+9*3600000)/86400000);
  const result=[];
  for(let offset=0;offset<4;offset++){
    for(const pool of groups){
      if(offset<pool.length)result.push(pool[(day+offset)%pool.length]);
      if(result.length===4)return result;
    }
  }
  return result;
}
