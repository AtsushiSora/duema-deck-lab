import {escapeHTML as e,cardPath} from './assets/shared.js';
import {championName} from '../dist/tournament-deck-names.js';

export const lessons={
 'dm26rp3-013':['にやにYAHの選び方','相手の攻撃がまだ続くなら、全員をタップして次の攻撃を防ぎます。相手がすでに全員タップしていたら、自分のほかのジョーカーズの登場時能力を見て、Jビッグ１で使いたい効果があるか確認しましょう。'],
 'dm23ex1-003':['5000VTを何マナで出せる？','自分の場に2体、相手の場に3体なら、8から5を引いて3マナで召喚できます。相手の小型を先に除去すると軽減が減ります。次の相手ターンもパワー5000以下は出せないので、その間に攻める準備を。'],
 'dmrp17-025':['とこしえの超人が止める動き','相手が墓地からクリーチャーを出そうとすると、そのカードはマナに置かれます。手札からの登場は止まりません。相手にマナを渡すことと、このカード自身は相手プレイヤーを攻撃できないことも考えて使いましょう。'],
 'dmrp08-072':['ゴンパドゥで残す1枚','次のターンに使いたいカードが手札にあるなら、その文明のマナを確保できる1枚を優先。すでにマナが足りているなら、相手の攻撃への備えや後続を選びましょう。残り2枚は墓地に行きません。'],
 'dm39-026':['めくる前の確認','山札を混ぜるため、直前に山札の上へ置いた切り札を狙って出すことはできません。相手の攻撃を止めたい場面では、山札に残る受け札の数を考えて使いましょう。'],
 'dm23rp2-005':['手札を減らすタイミング','相手のターンのはじめに手札を捨てさせます。出した瞬間に減るわけではありません。相手の手札が残り1枚なら、ほかの手札破壊を先に使うか、次のターンに温存するか考えましょう。'],
 'dm25rp1-075':['場に残す条件','出た時にほかの自分のドラゴンがいないと、自身がマナに移ります。W・ブレイカーで攻めたいなら先にドラゴンを用意し、相手がそのドラゴンを除去できるかも確認しましょう。'],
 'dmr21-l02':['ドギラゴン剣の革命チェンジ','火か自然を持つコスト5以上のドラゴンで攻撃する準備をします。このカード自身をマナに置くとタップして入るため、攻撃役を出したいターンにマナが足りるかを先に数えましょう。'],
 'dmr18-s07':['マグマを出す順番','相手の小型が多いほど召喚しやすくなりますが、自分のパワー5000以下も破壊されます。自分の小型で先に攻撃するか、一掃した後から追加するかを決めておきましょう。'],
 'dmsd05-002':['ツインパクトの使い分け','序盤は呪文面で次のターンのマナを伸ばし、十分なマナがあればクリーチャー面を攻め手に。手札にほかの大型がある時ほど、早めのマナ加速を選びやすくなります。']
};
export function situation(id){
 const note=lessons[id];
 return note?'<aside class="counter-note"><h3>'+e(note[0])+'</h3><p>'+e(note[1])+'</p></aside>':'';
}
export function winnerPath(id){
 if(!/^[a-z0-9_-]+$/.test(id))throw Error('大会IDを確認 '+id);
 return '/decks/winners/'+id+'/';
}
export function winnerPages(records,byID,byPrinting,transfer,render){
 for(const d of records.filter(d=>d.result==='優勝')){
  const totals=new Map();
  for(const r of d.cards){
   const id=byPrinting.get(r.id)||r.id;
   totals.set(id,(totals.get(id)||0)+r.count);
  }
  const rows=[...totals].map(([id,n])=>({c:byID.get(id),n})).sort((a,b)=>(a.c.costs[0]??Infinity)-(b.c.costs[0]??Infinity)||b.n-a.n);
  const title=championName(d.id)||d.name;
  const label=[d.event,d.format,title.includes(d.player)?'':d.player].filter(Boolean).join('・');
  const key=rows.slice().sort((a,b)=>b.n-a.n).slice(0,3).map(({c,n})=>'《'+c.name+'》'+n+'枚').join('、');
  const count=rows.filter(({c})=>c.costs[0]!=null&&c.costs[0]<=2).reduce((v,r)=>v+r.n,0);
  let miss=1;
  for(let i=0;i<5;i++)miss*=Math.max(0,d.mainCount-count-i)/(d.mainCount-i);
  const chance=(100*(1-miss)).toFixed(1);
  render(winnerPath(d.id),title+'｜'+label+'の優勝構築',
   label+'の'+title+'。'+key+'を含むメイン'+d.mainCount+'枚をコスト順に確認。大会当時の出典と個別カードの解説も掲載。',
   '<article class="article"><a href="/decks/#'+e(d.id)+'">歴代大会の優勝デッキへ</a><p>'+e(label)+'</p><h1>'+e(title)+'</h1>'+
   '<p>優勝時のメイン'+d.mainCount+'枚・'+rows.length+'種類。'+e(key)+'を採用しています。</p>'+
   transfer(title,d.cards,d.extraCount)+'<h2>初手で確認したいこと</h2><p>代表面のコストが2以下のカードは'+count+'枚。山札を無作為に混ぜたとき、初手5枚に少なくとも1枚入る確率は約'+chance+'%です。実際に使えるかは文明や条件で変わります。最初に使うカードと、必要な文明をマナに置けるカードを分けて考えましょう。ツインパクトは別の面のコストも確認してください。 <a href="/decks/diagnosis/">デッキ診断の手順 →</a></p>'+
   '<h2>コスト順の採用リスト</h2><ul class="meta-list">'+rows.map(({c,n})=>'<li><a href="'+cardPath(c.id)+'">'+e(String(c.cost??'−'))+'　'+e(c.name)+'</a><b>'+n+'枚</b></li>').join('')+
   '</ul><p>大会当時の構築です。現在の使用制限と異なる場合があります。</p><a href="'+e(d.source)+'">大会の公式リスト ↗</a></article>');
 }
}

// The same forty cards go through the editor's legality checks in deckActions.
export function practiceLibrary(decks,byID,byPrinting,transfer,render){
 const home='/decks/practice/',links=new Map(),adoptions=new Map();
 for(const d of decks){
  if(!/^[a-z0-9-]+$/.test(d.id)||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('練習デッキ '+d.id);
  const path=home+d.id+'/';
  const rows=d.cards.map(({id,count})=>({card:byID.get(byPrinting.get(id)||id),count})).sort((a,b)=>a.card.costs[0]-b.card.costs[0]);
  const context=d.source||d.event||'DM26-RP4 新弾研究';
  const key=rows.filter(r=>r.card.costs[0]!=null).slice().sort((a,b)=>b.count-a.count).slice(0,3).map(r=>'《'+r.card.name+'》'+r.count+'枚').join('、');
  const actions=transfer(d.name,d.cards);
  if(!actions.includes('#play='))throw Error('対戦できない構築 '+d.id);
  links.set(d,'<li><a href="'+path+'"><strong>'+e(d.name)+'</strong><small>'+e(context)+'</small></a></li>');
  for(const {card,count} of rows)if(!adoptions.has(card.id))adoptions.set(card.id,{path,name:d.name,count});
  const source=d.url?'<p><a href="'+e(d.url)+'">大会の出典 ↗</a></p>':'';
  render(path,d.name+'の40枚とCPU対戦｜'+context,context+'の'+d.name+'。'+(d.plan||'')+key+'を採用。使う側と対策する側の両方を練習できます。',
   '<article class="article"><a href="'+home+'">大会・新弾デッキ一覧</a><p>'+e(context)+'</p><h1>'+e(d.name)+'</h1><p>'+e(d.plan||key)+'</p>'+actions+
   '<h2>採用カード40枚</h2><ul class="meta-list">'+rows.map(({card,count})=>'<li><a href="'+cardPath(card.id)+'">'+e(card.name)+'</a><b>'+count+'枚</b></li>').join('')+
   '</ul>'+source+'<a href="/decks/solo/">初手からの動きを練習する →</a></article>');
 }
 const groups=[...new Set([...links.keys()].map(d=>d.category))];
 render(home,'デュエマの大会・新弾デッキ｜40枚のレシピでCPU対戦','大会入賞デッキと新弾カードの研究デッキを掲載。採用カードの解説を読み、登録不要で対策を練習できます。',
 '<article class="article"><h1>大会・新弾デッキ</h1><p>40枚を選んで自分で使うか、CPUの相手にして対策を試せます。</p>'+groups.map(g=>'<h2'+(g==='新弾研究'?' id="new-set"':'')+'>'+e(g)+'</h2><ul class="practice-directory">'+[...links].filter(([d])=>d.category===g).map(([,li])=>li).join('')+'</ul>').join('')+'</article>');
 return adoptions;
}
