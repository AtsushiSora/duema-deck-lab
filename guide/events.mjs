import data from './event-cards.json' with {type:'json'};
import {escapeHTML as e,cardPath} from './assets/shared.js';
import {championName} from '../dist/tournament-deck-names.js';

// Individual lines in tournament coverage can include side decks and reprints.
// Keep them separate from the curated winners and their main-deck statistics.
export function coverage(records,byID){
  const sources=new Map(records.map(d=>[d.source.replace(/\/$/,''),d]));
  const index=new Map();
  for(const [slug,entries] of Object.entries(data)){
    const url='https://dm.takaratomy.co.jp/coverage/'+slug;
    const record=sources.get(url);
    if(!record&&slug!=='dmgp2025a_bd3')throw Error('大会の出典を確認 '+slug);
    const {year,event,format}=record||{year:2025,event:'グランプリ2025-1st 公式特集'};
    const title=event+(!event.includes('（')&&format?'　'+format.split('：')[0]:'');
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
export function history(records,byID,byPrinting){
  const groups=new Map();
  for(const d of records.filter(d=>d.result==='優勝').sort((a,b)=>b.year-a.year)){
    if(!groups.has(d.year))groups.set(d.year,[]);
    const list=d.cards.map(({id,count})=>{
      const c=byID.get(id)||byID.get(byPrinting.get(id));
      return '<li><a href="'+cardPath(c.id)+'">'+e(c.name)+'</a><b>'+count+'枚</b></li>';
    }).join('');
    const title=championName(d.id)||d.name;
    groups.get(d.year).push('<details class="archive"><summary>'+e(title)+'　'+e(d.event)+'</summary><p>'+e(d.format)+'　メイン'+d.mainCount+'枚'+(d.extraCount?'。追加ゾーンの'+d.extraCount+'枚は公式リストで確認できます。':'')+'</p><ul class="meta-list">'+list+'</ul><a href="'+e(d.source)+'">大会当時の公式リスト ↗</a></details>');
  }
  const count=[...groups.values()].reduce((sum,items)=>sum+items.length,0);
  return '<section id="champions"><div class="hall-head"><small>CHAMPIONS</small><h2>歴代大会の優勝デッキ</h2><b>'+groups.size+'年度分　／　'+count+'デッキ</b></div><p>大会当時のメインデッキです。現在の殿堂レギュレーションと異なる場合があります。</p>'+
    Array.from(groups,([year,items])=>'<details><summary>'+year+'年度　'+items.length+'件</summary>'+items.join('')+'</details>').join('')+'</section>';
}
