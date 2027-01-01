import {cardPrinting} from './card-printings.js';
import {REVIEWED_PREVIEW_IMAGES} from './reviewed-preview-images.js';
const reviewedPreviewImages=new Set(Object.values(REVIEWED_PREVIEW_IMAGES));
import{CARD_IMAGES}from'./card-images.js?v=0.722.59';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors={'火':'#cf5144','水':'#358cbd','自然':'#449477','光':'#c0a34b','闇':'#7f649b'};
const validImage=url=>reviewedPreviewImages.has(url)||/^https:\/\/dm\.takaratomy\.co\.jp\/wp-content\/card\/(?:cardimage|cardthumb)\/[A-Za-z0-9_.+$-]+\.(?:jpg|png|webp)$/.test(url);
export function createCardArt({images=CARD_IMAGES}={}){
 const failed=new Map(),bound=new WeakSet();
 // Transient image failures should not accumulate for the lifetime of the app.
 function rememberFailure(url){
  if(!url)return;
  failed.delete(url);
  failed.set(url,Date.now()+120000);
  if(failed.size>512)failed.delete(failed.keys().next().value);
 }
 function unavailable(url){
  const until=failed.get(url);
  if(!until)return false;
  if(until>Date.now())return true;
  failed.delete(url);return false;
 }
 function sources(c,{strictPrint=false}={}){if(!c||c.hidden||c.faceDown||typeof c.id!=='string'||!/^\w[\w+$-]{1,70}$/.test(c.id)||c.id.startsWith('face-down-'))return [];
  // The component shares this ID, but its front is not a fallback for the assembled card.
  if(c.dimensionGeld)return [c.imageOverride,c.imageOverride?.replace('/cardimage/','/cardthumb/')].filter(url=>validImage(url)&&!unavailable(url));
  const base='https://dm.takaratomy.co.jp/wp-content/card/',extra=validImage(images[c.id])?[]:[...(c.faces?.length>1?[base+'cardthumb/'+c.id+'a.jpg',base+'cardimage/'+c.id+'a.jpg']:[]),base+'cardimage/'+c.id+'.jpg'];const print=cardPrinting(c.id,c.artId);if(c.artBack&&print)return [...new Set([...print.ids.flatMap(id=>[base+'cardimage/'+id+'b.jpg',base+'cardthumb/'+id+'b.jpg']),c.imageOverride].filter(url=>validImage(url)&&!unavailable(url)))];const alternate=print?[print.image,...print.ids.flatMap(id=>[base+'cardimage/'+id+'.jpg',base+'cardthumb/'+id+'.jpg',...(c.faces?.length>1?[base+'cardimage/'+id+'a.jpg',base+'cardthumb/'+id+'a.jpg']:[])])]:[];return [...new Set([...(print?[]:[c.imageOverride]),...alternate,...(strictPrint&&print?[]:[images[c.id],base+'cardthumb/'+c.id+'.jpg',...extra])].filter(url=>validImage(url)&&!unavailable(url)))];}
 function html(c,options={}){if(!c||typeof c.id!=='string'||c.hidden||c.faceDown||c.id.startsWith('face-down-'))return '';
  if(options.dimensionGeld&&c.g50KingFace?.dimensionGeld){
   const print=cardPrinting(c.id,c.artId),face=c.g50KingFace;
   const imageOverride=print?.id.endsWith('a')?'https://dm.takaratomy.co.jp/wp-content/card/cardimage/'+print.id.slice(0,-1)+'c.jpg':face.imageOverride;
   c={...c,...face,artId:null,faces:[],imageOverride};
  }
  const urls=sources(c,options),name=esc(c.name),civ=c.civilizations?.[0]||c.faces?.[0]?.civilizations?.[0]||c.civ,kind=c.faces?.[0]?.typeText||({creature:'クリーチャー',spell:'呪文',seed:'タマシード',field:'フィールド',artifact:'Mono Artifact',gear:'クロスギア',castle:'G城'}[c.type]||'カード'),cost=c.faces?.length?c.faces.map(f=>f.costText||String(f.cost??'—')).join(' / '):c.cost??'—';return `<span class="art-card official-card ${urls.length?'is-loading':'image-unavailable'}" style="--civ-color:${colors[civ]||'#70868d'}" role="img" aria-label="${name}" data-card-art="${esc(c.id)}"${cardPrinting(c.id,c.artId)?` data-card-print="${esc(c.artId)}"`:''}><span class="official-card-fallback" aria-hidden="true"><span class="official-card-cost">${esc(cost)}</span><strong>${name}</strong><small class="official-card-kind">${esc(kind)}</small><small class="card-image-status">画像なし</small></span>${urls.length?`<img class="official-card-image" src="${esc(urls[0])}" data-card-image data-image-fallbacks="${esc(urls.slice(1).join('|'))}" alt="" draggable="false" loading="${options.handPriority?'eager':'lazy'}"${options.handPriority?' fetchpriority="high"':''} decoding="async" referrerpolicy="no-referrer" width="250" height="350">`:''}</span>`;}
 function bind(target){if(bound.has(target))return()=>{};bound.add(target);const image=e=>e.target?.matches?.('img[data-card-image]')?e.target:null;
  const load=e=>{const img=image(e);if(!img)return;const frame=img.closest('.official-card');frame?.classList.remove('is-loading','image-unavailable');frame?.classList.add('image-loaded');};
  const error=e=>{const img=image(e);if(!img)return;rememberFailure(img.currentSrc||img.src);if(img.getAttribute)rememberFailure(img.getAttribute('src'));const next=(img.dataset.imageFallbacks||'').split('|').filter(url=>validImage(url)&&!unavailable(url));if(next.length){img.dataset.imageFallbacks=next.slice(1).join('|');const frame=img.closest('.official-card');frame?.classList.remove('image-loaded');frame?.classList.add('is-loading');img.src=next[0];return;}img.hidden=true;const frame=img.closest('.official-card');frame?.classList.remove('is-loading','image-loaded');frame?.classList.add('image-unavailable');};
  target.addEventListener('load',load,true);target.addEventListener('error',error,true);return()=>{target.removeEventListener('load',load,true);target.removeEventListener('error',error,true);bound.delete(target);};
 }
 return{html,sources,bind};
}
