export const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cardPath = id => '/cards/'+encodeURIComponent(id)+'/';
export const printingPath=(id,print)=>cardPath(id)+(print&&print!==id?'?print='+encodeURIComponent(print):'');
export function normalize(value) {
  const text=value.normalize('NFKC').toLowerCase().replace(/[\s・＝=\-「」]/g,'');
  // Convert each Katakana run without allocating a regex callback per character.
  let result='',start=0;
  for(let i=0;i<text.length;i++){
    const code=text.charCodeAt(i);
    if(code<0x30a1||code>0x30f6)continue;
    if(start<i)result+=text.slice(start,i);
    result+=String.fromCharCode(code-0x60);
    start=i+1;
  }
  return start?result+text.slice(start):text;
}
// A purchase URL needs one exact edition. Prefix matches are for search only.
export function resolvePrinting(versions,requested){
  if(!requested.length)return versions[0].id;
  if(requested.length!==1||!requested[0])return '';
  const number=requested[0].normalize('NFKC').trim().toLowerCase();
  const matches=versions.filter(v=>[v.id,v.number].some(n=>n&&n.toLowerCase()===number));
  return matches.length===1?matches[0].id:'';
}
function printMatches(card,keys){
  const ids=[card.id,...card.prints];
  if(!keys.length)return ids;
  const exact=ids.find(p=>keys.includes(normalize(p)));
  if(exact)return [exact];
  if(card.number&&keys.includes(normalize(card.number)))return [card.id];
  const prefixes=keys.filter(k=>/^dm[a-z0-9]{2,}/.test(k));
  if(!prefixes.length)return ids;
  return ids.filter(id=>prefixes.some(k=>normalize(id).startsWith(k)||
    (id===card.id&&card.number&&normalize(card.number).startsWith(k))));
}
export function matchedPrinting(card,key){
  const keys=Array.isArray(key)?key:[key];
  const matches=printMatches(card,keys);
  return matches.length===1?matches[0]:'';
}
export function resultPrinting(card,keys=[],preferred='',photosOnly=false){
  if(photosOnly&&!card.photos?.length)return '';
  const matches=printMatches(card,keys);
  const valid=photosOnly?matches.filter(id=>card.photos.includes(id)):matches;
  if(valid.includes(preferred))return preferred;
  return valid.find(id=>card.photos?.includes(id))||valid[0]||(photosOnly?'':card.id);
}
// YYYY0000 is a promotional year (April–March). Keep these after dated
// releases in the same year in both directions, without inventing a date.
export function debutKey(date,desc=false){
  if(!date||date%10000)return date;
  // 0331 < 0399 < 0400 (April with unknown day).
  return date+(desc?399:10399);
}
function debutLabel(date){
  const year=Math.floor(date/10000),month=Math.floor(date/100)%100,day=date%100;
  return year+(month?'年'+month+'月'+(day?day+'日':''):'年度');
}
// Only exact debut dates, in Japan time. A reprint does not renew this label.
export function isFresh(date,now=Date.now()){
  if(!Number.isInteger(date)||!(date%100)||!(Math.floor(date/100)%100))return false;
  const age=now-(Date.UTC(Math.floor(date/10000),Math.floor(date/100)%100-1,date%100)-9*3600000);
  return age>=0&&age<14*86400000;
}
export function tile({id,name,civ,type,cost,faceName,number,power,prints,debut},printing='',order='',catalog=false) {
  const e=escapeHTML;
  const selected=typeof printing==='string'&&printing&&printing!==id?printing:'';
  const code=selected||(['number','number-desc'].includes(order)?number||id:'');
  let note='';
  if(order==='power'||order==='power-desc')note='パワー '+(power.split(' / ').find(p=>p!=='—')||'—');
  if(order==='prints')note='収録番号 '+(prints.length+1)+'件';
  if((order==='debut'||order==='debut-desc')&&debut)note='初登場 '+debutLabel(debut);
  const href=printingPath(id,selected);
  const gem=`<span class="gem" data-color="${e(civ.split('/')[0])}">${e(cost)}</span>`;
  const badge=catalog&&isFresh(debut)?'<span class="new-debut" aria-label="初登場から14日以内">NEW</span>':'';
  const meta=`${e(civ)}　${e(type)}${code?'　'+e(code.toUpperCase()):''}`;
  if(catalog){
    const print=(selected||number||id).toUpperCase();
    return `<a class="tile" href="${href}">${gem}<span class="catalog-copy" data-edition="${e(printing||id)}">
      <small class="catalog-number">${e(print)}</small><b>${badge}${e(name)}</b>
      ${faceName?'<small>'+e(faceName)+'</small>':''}<small class="catalog-type">${meta}</small>
      ${note?'<small>'+e(note)+'</small>':''}
      <span class="catalog-mana">${e(civ)}${cost==='—'?'':' ・ '+e(cost)+'マナ'}</span>
    </span><i>›</i></a>`;
  }
  return `<a class="tile" href="${href}">${gem}<span><b>${e(name)}</b><small>${faceName?e(faceName)+'　':''}${meta}${note?'　'+e(note):''}</small></span><i>›</i></a>`;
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
export function photoSlot(card,printing,order){
  if(!card.photos?.includes(printing))return '';
  const group=order==='tournament'&&Number.isInteger(card.tournamentPage)
    ?'tournament-'+card.tournamentPage:Number.isInteger(card.photoPage)?card.photoPage:null;
  const page=group===null?'':' data-photo-page="'+group+'"';
  return `<div class="list-photo" data-photo="${escapeHTML(printing)}"${page}><span>楽天広告 ↗</span></div>`;
}
// The detail page knows which printings have photos. Keep only the visited
// printing and its photo index in this tab, never product URLs or ad markup.
export function recentSummary({id,name,civ,type,cost,number,debut,photos=[],photoPage},printing){
  const visible=printing?photos.filter(p=>p===printing):photos;
  return {id,name,civ,type,cost,number,debut,prints:printing&&printing!==id?[printing]:[],
    photos:visible,photoPage:visible.length?photoPage:undefined};
}
export function resultTile(card,printing=resultPrinting(card),order=''){
  return `<div class="result-row" data-color="${escapeHTML(card.civ.split('/')[0])}">`+photoSlot(card,printing,order)+tile(card,printing,order,true)+bookmark(card.id,card.name)+'</div>';
}

// Use one entry per category on the Japanese calendar day. When a category
// is empty, fill its space from the remaining pools without relabelling cards.
export const jstDay=ms=>new Date(ms+9*3600000).toISOString().slice(0,10);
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
