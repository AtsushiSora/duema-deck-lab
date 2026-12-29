// Text previews for published editorial pages. No photos, analytics or external requests.
import {writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {records} from './events.mjs';
import {winnerPath,lessons} from './search-practice.mjs';
import {championName} from '../dist/tournament-deck-names.js';
import {metaDecks,metaPath} from './meta.mjs';
import {paths} from './layout.mjs';
const cards=JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url))).cards;
const pages=[
 ['/decks/','DECKS','次に使うデッキを探す','大会優勝・新弾・環境デッキ'],
 [paths[21],'NEW SET','邪神 VS 邪神Ⅲ','DM26-RP4　収録カードと注目の組み合わせ'],
 [paths[16],'META','環境デッキと対策','大会データとデッキの回し方'],
 [paths[18],'STARTER','予算からデッキを選ぶ','最初の40枚と入れ替え候補'],
 [paths[17],'STARTER','初心者向けデッキ','最初の1戦とマナの置き方'],
 ...['一人回し','無料対戦','CPU対戦','デッキシミュレーター','デッキ診断'].map((name,i)=>[paths[26+i],'PRACTICE',name,['初手から3ターンの動きを練習','登録不要で最初の1戦','自分のデッキで挑戦','対戦相性を調べる','初手・マナ・相性を見直す'][i]]),
 ...Object.entries(metaDecks).map(([slug,d])=>[metaPath(slug),'META',d.name,'回し方・対策・40枚のレシピ']),
 ...Object.keys(lessons).map(id=>['/cards/'+id+'/','CARD',cards.find(c=>c.id===id).name,'使い方とカード解説']),
 ...records.filter(d=>d.result==='優勝').map(d=>[winnerPath(d.id),'CHAMPION',championName(d.id)||d.name,d.event+'　'+(d.format||'優勝構築')])
];
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright');
const browser=await chromium.launch({channel:'chrome'});
const covers={};
try{
 const page=await browser.newPage({offline:true,viewport:{width:1200,height:630}});
 await page.goto(new URL('share.html',import.meta.url).href);
 await page.addStyleTag({content:'body{font-family:system-ui,sans-serif}main{grid-template-rows:auto auto;gap:20px}h1{overflow-wrap:anywhere;line-height:1.24}main p{margin:0;color:#daf8ef;font-size:36px;font-weight:600;line-height:1.42}header span{border:2px solid;padding:7px 17px;border-radius:10px}footer b{color:#ffdc88}'});
 for(const [path,tag,title,sub] of pages){
  const file='preview-'+path.split('/').filter(Boolean).join('-')+'.png';
  await page.evaluate(({tag,title,sub})=>{
   const color=({CHAMPION:'#734718',META:'#153baa',CARD:'#075c6b',PRACTICE:'#007257'})[tag]||'#533090';
   document.body.style.background='linear-gradient(90deg,#081636 12%,'+color+')';
   document.querySelector('header span').textContent=tag;
   const h=document.querySelector('h1');
   h.textContent=title;
   let p=document.querySelector('main p');
   if(!p){p=document.createElement('p');h.after(p)}
   p.textContent=sub;
   document.querySelector('footer b').textContent=tag==='CHAMPION'?'歴代大会の優勝デッキ':'カードを知る。デッキで試す。';
   for(let size=92;size>=36;size-=4){
    h.style.fontSize=size+'px';
    if(h.offsetHeight+p.offsetHeight<306&&h.scrollWidth<=1048&&p.scrollWidth<=1048)return;
   }
   throw Error(title);
  },{tag,title,sub});
  await page.screenshot({path:fileURLToPath(new URL('assets/'+file,import.meta.url))});
  covers[path]=[file,title];
 }
 writeFileSync(new URL('page-covers.json',import.meta.url),JSON.stringify(covers,null,1)+'\n');
 console.log('Generated',pages.length);
}finally{await browser.close()}
