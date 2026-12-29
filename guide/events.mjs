import {winnerPath} from './search-practice.mjs';
import data from './event-cards.json' with {type:'json'};
import {escapeHTML as e,cardPath} from './assets/shared.js';
import {championName} from '../dist/tournament-deck-names.js';

import archive from '../dist/champion-decks.json' with {type:'json'};
import additions from './guide-winners.json' with {type:'json'};

// Supplement the guide without changing the decks available in the battle app.
export const records=[...archive.records];
for(const d of additions){
  const same=records.some(x=>x.result===d.result&&(x.id===d.id||x.event===d.event||
    [x.source,x.resultSource].some(url=>url?.replace(/\/$/,'')===d.source.replace(/\/$/,''))));
  if(!same)records.push(d);
}
export const recordDate=[archive.checkedAt,...records.map(d=>d.checkedAt)].filter(Boolean).sort().at(-1);

// Individual lines in tournament coverage can include side decks and reprints.
// Keep them separate from the curated winners and their main-deck statistics.
export function coverage(records,byID){
  const sources=new Map(records.map(d=>[d.source.replace(/\/$/,''),d]));
  // Official lists without a corresponding winner in the battle app.
  const features=new Map([
    ['dmgp2025a_bd3',{year:2025,event:'グランプリ2025-1st 公式特集'}],
    ['area26hk_deck',{year:2026,event:'全国大会2026 北海道エリア予選 TOP16',format:'オリジナル'}]
  ]);
  const index=new Map();
  for(const [slug,entries] of Object.entries(data)){
    const url='https://dm.takaratomy.co.jp/coverage/'+slug;
    const record=sources.get(url)||features.get(slug);
    if(!record)throw Error('大会の出典を確認 '+slug);
    const {year,event,format}=record;
    const label=format&&!event.includes('（')?format.split('：')[0]:'';
    const suffix=event.endsWith('日本一決定戦')?label.replace(/^日本一決定戦\s+/,''):label;
    const title=event+(suffix?'　'+suffix:'');
    for(const [id,counts] of Object.entries(entries)){
      if(!byID.has(id)||!counts.length||!counts.every(n=>Number.isInteger(n)&&n>=1&&n<=40))throw Error('大会カードを確認 '+id);
      if(!index.has(id))index.set(id,[]);
      index.get(id).push({url,title,year,counts});
    }
  }
  for(const rows of index.values())rows.sort((a,b)=>b.year-a.year);
  return index;
}
export function references(rows){
  if(!rows.length)return '';
  return '<article><h2>公式の大会リストで採用枚数を見る</h2><ul>'+
    rows.slice(0,3).map(r=>'<li><a href="'+e(r.url)+'/">'+e(r.title)+' ↗</a>　'+r.counts.join('枚・')+'枚</li>').join('')+
    '</ul><small>掲載リストに登場した採用枚数を示しています。同じ枚数は一度だけ表示します。優勝以外の構築や、超次元などの追加ゾーンも含みます。</small></article>';
}
export function history(records,byID,byPrinting,transfer){
  const groups=new Map();
  for(const d of records.filter(d=>d.result==='優勝').sort((a,b)=>b.year-a.year)){
    if(!groups.has(d.year))groups.set(d.year,[]);
    const list=d.cards.map(({id,count})=>{
      const c=byID.get(id)||byID.get(byPrinting.get(id));
      return '<li><a href="'+cardPath(c.id)+'">'+e(c.name)+'</a><b>'+count+'枚</b></li>';
    }).join('');
    const title=championName(d.id)||d.name;
    groups.get(d.year).push('<details class="archive" id="'+e(d.id)+'"><summary>'+e(title)+'　'+e(d.event)+'</summary><p><a href="'+winnerPath(d.id)+'">優勝デッキの詳細を見る →</a></p><p>'+e(d.format)+'　メイン'+d.mainCount+'枚'+(d.extraCount?'。追加ゾーンの'+d.extraCount+'枚は公式リストで確認できます。':'')+'</p><ul class="meta-list">'+list+'</ul><a href="'+e(d.source)+'">大会当時の公式リスト ↗</a>'+transfer(title,d.cards,d.extraCount)+'</details>');
  }
  const count=[...groups.values()].reduce((sum,items)=>sum+items.length,0);
  return '<section id="champions"><div class="hall-head"><img class="lab-dragon" src="/dragon-trophy.png" width="96" height="96" alt="" loading="lazy"><small>CHAMPIONS</small><h2>歴代大会の優勝デッキ</h2><b>'+groups.size+'年度分　／　'+count+'デッキ</b></div><p>大会当時のメインデッキです。現在の殿堂レギュレーションと異なる場合があります。</p>'+
    Array.from(groups,([year,items])=>'<details><summary>'+year+'年度　'+items.length+'件</summary>'+items.join('')+'</details>').join('')+'</section>';
}
