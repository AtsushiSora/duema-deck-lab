import {readFileSync} from 'node:fs';
import {escapeHTML as e} from './assets/shared.js';

const disclosure='<small class="ad-note">このリンクから購入すると、当サイトが報酬を受け取る場合があります。</small>';
const supplies={
  S07:'https://item.rakuten.co.jp/mini2x/omch2106-3/',
  S08:'https://item.rakuten.co.jp/ksmileonline/b00ce3se04-4580267605997/',
  S09:'https://item.rakuten.co.jp/mini2x/omch2301-2/',
  S10:'https://item.rakuten.co.jp/answer-store1/skmt00075-rt/',
  S01:'https://item.rakuten.co.jp/ksmileonline/b0fhhd8y1f-4595059399145/',
  S02:'https://item.rakuten.co.jp/answer-store1/skmt00011-rt/',
  S03:'https://item.rakuten.co.jp/answer-store1/skmt00039-rt/'
};
export const destinations=new Map(Object.entries({...supplies,...JSON.parse(readFileSync(new URL('products.json',import.meta.url),'utf8'))}));
export const supplyArticles=new Map([
  [19,{key:'S07',label:'プレイマット',name:'mini2x 黒無地 35×60cm 収納袋付き'}],
  [2,{key:'S01',label:'スリーブ',name:'KMC ハイパーマット ブラック 66×91mm'}],
  [3,{key:'S02',label:'デッキケース',name:'アンサー ANS-TC036'}],
  [4,{key:'S03',label:'ストレージ',name:'アンサー HG400 ANS-TC016'}]
]);
export const alternatives=new Map([
  [2,{key:'S08',name:'アンサー クリアソフト',tip:'透明なスリーブで裏面も見たい人向けです。外寸は66×91mm。黒い背面のタイプと比べ、手持ちのカードの裏面に個体差がないかも確認しましょう。'}],
  [3,{key:'S09',name:'mini2x マグネット式デッキケース',tip:'ふたを磁石で留めたい人向けです。収納目安は約100枚。二重スリーブを使う場合は40枚を重ねた厚みとケースの内寸を比べてください。'}],
  [4,{key:'S10',name:'アンサー HG800',tip:'仕切り板が3枚あるので、使用中のカード、交換用、余ったカード、保管用の4つに分けられます。箱を置く棚の奥行きも確認しましょう。'}]
]);
export const article=new Map([...supplyArticles,...alternatives].map(([id,{key}])=>[key,id]));
// Rakuten includes the measurement code on the click URL only.
export const decklabCode='_RTLink172818';
export function measuresDecklab(source){
  return /^<a href="https:\/\/hb\.afl\.rakuten\.co\.jp\/ichiba\/[\w.-]+\/(_RTLink\d+)\?/.exec(source)?.[1]===decklabCode;
}
// Only accept known Rakuten output. Keep every original attribute, URL and size.
export function validateAd({id,productUrl,source},allowed=destinations){
  const fail=()=>{throw Error('広告素材を確認してください '+id)};
  if(!allowed.has(id)||allowed.get(id)!==productUrl||typeof source!=='string')fail();
  const a=source.match(/^<a href="(https:\/\/hb\.afl\.rakuten\.co\.jp\/ichiba\/[^\s"<>]+)" target="_blank" rel="nofollow sponsored noopener" style="word-wrap:break-word;">(.+)<\/a>$/);
  if(!a)fail();
  const linkURL=new URL(a[1].replaceAll('&amp;','&'));
  const params=linkURL.searchParams;
  if(params.getAll('pc').length!==1||params.get('pc')!==productUrl)fail();
  if(params.get('link_type')==='text'&&/^[^<>]+$/.test(a[2]))return 'text';
  const image=a[2].match(/^<img src="(https:\/\/hbb\.afl\.rakuten\.co\.jp\/hgb\/[^\s"<>]+)" border="0" style="margin:2px" alt="" title="">$/);
  if(!image||params.get('link_type')!=='pict')fail();
  const imageURL=new URL(image[1].replaceAll('&amp;','&'));
  // The image and the click must be the pair issued by Rakuten.
  const base=measuresDecklab(source)?linkURL.pathname.slice(0,-decklabCode.length):linkURL.pathname;
  if(!/^\/ichiba\/[\w.-]+\/?$/.test(base)||
    imageURL.pathname!==base.replace('/ichiba/','/hgb/'))fail();
  const img=imageURL.searchParams;
  const shop=new URL(productUrl).pathname.split('/')[1];
  // The default thumbnail and a shop's alternate photo use different Rakuten origins.
  if(img.getAll('pc').length!==1||img.get('s')!=='240x240'||img.get('t')!=='pict')fail();
  const photo=new URL(img.get('pc'));
  const prefix=photo.origin==='https://thumbnail.image.rakuten.co.jp'?'/@0_mall/':
    photo.origin==='https://image.rakuten.co.jp'?'/':null;
  if(!prefix||photo.username||photo.password||!photo.pathname.startsWith(prefix+shop+'/cabinet/')||
    photo.searchParams.getAll('_ex').length!==1||photo.searchParams.get('_ex')!=='240x240')fail();
  return 'image';
}
// Old approved creatives can stay in place until Rakuten reissues them.
// Every new product (including a candidate awaiting approval) must be tracked.
export function validateNewAd(row,allowed=destinations){
  if(!measuresDecklab(row.source))
    throw Error('楽天のリンク作成画面で計測ID「decklab」を選択し、HTML全体を再発行してください。');
  if(validateAd(row,allowed)!=='image')throw Error('画像リンクを確認してください '+row.id);
}
export function readAds(path,editions,paused=new Set()){
  const ads=new Map(),cardImages=new Map();
  if(!path)return {ads,cardImages};
  for(const row of JSON.parse(readFileSync(path,'utf8'))){
    const {id,source}=row;
    if(['S04','S05','S06'].includes(id))continue;
    const key=id;
    if(ads.has(key)||(!article.has(id)&&!editions.has(id)))throw Error('広告IDが重複または未登録 '+id);
    const kind=validateAd(row);
    if(paused.has(id))continue;
    if(kind==='image'&&!article.has(id))cardImages.set(id,source);
    const label=kind==='image'?(article.has(id)?'楽天市場へ ↗':'商品画像から楽天市場へ'):'楽天市場で商品を確認する';
    // Supply tiles already include the product name next to the original link.
    const name=article.has(id)?'':`<small>${e(row.name||id)}</small>`;
    const block=`<aside class="ad"><b>広告</b>　${label}${source}${name}${disclosure}</aside>`;
    ads.set(key,article.has(id)?block:`<template data-image="${e(id)}">${block}</template>`);
  }
  return {ads,cardImages};
}
