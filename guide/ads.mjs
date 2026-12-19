import {readFileSync} from 'node:fs';
import {escapeHTML as e} from './assets/shared.js';

export const disclosure='<p class="notice"><b>広告</b>　この記事には楽天アフィリエイトのリンクが含まれます。リンクを通じて商品が購入されると、運営者が報酬を受け取ることがあります。</p>';
const supplies={
  S01:'https://item.rakuten.co.jp/ksmileonline/b0fhhd8y1f-4595059399145/',
  S02:'https://item.rakuten.co.jp/answer-store1/skmt00011-rt/',
  S03:'https://item.rakuten.co.jp/answer-store1/skmt00039-rt/'
};
export const destinations=new Map(Object.entries({...supplies,...JSON.parse(readFileSync(new URL('products.json',import.meta.url),'utf8'))}));
export const supplyArticles=new Map([
  [2,{key:'S01',label:'スリーブ',name:'KMC ハイパーマット ブラック 66×91mm'}],
  [3,{key:'S02',label:'デッキケース',name:'アンサー ANS-TC036'}],
  [4,{key:'S03',label:'ストレージ',name:'アンサー HG400 ANS-TC016'}]
]);
const article=new Map(Array.from(supplyArticles,([id,{key}])=>[key,id]));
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
  if(!/^\/ichiba\/[\w.-]+\/?$/.test(linkURL.pathname)||
    imageURL.pathname!==linkURL.pathname.replace('/ichiba/','/hgb/'))fail();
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
export function readAds(path,editions,paused=new Set()){
  const ads=new Map(),cardImages=new Map();
  if(!path)return {ads,cardImages};
  for(const row of JSON.parse(readFileSync(path,'utf8'))){
    const {id,source}=row;
    if(['S04','S05','S06'].includes(id))continue;
    const key=article.get(id)||id;
    if(ads.has(key)||(!article.has(id)&&!editions.has(id)))throw Error('広告IDが重複または未登録 '+id);
    const kind=validateAd(row);
    if(paused.has(id))continue;
    if(kind==='image'&&!article.has(id))cardImages.set(id,source);
    const label=kind==='image'?'商品画像から楽天市場へ':'楽天市場で商品を確認する';
    const block=`<aside class="ad"><b>広告｜${label}</b>${source}<small>${e(row.name||id)}</small></aside>`;
    ads.set(key,article.has(id)?block:`<template data-image="${e(id)}">${block}</template>`);
  }
  return {ads,cardImages};
}
