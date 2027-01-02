import {recipePanel} from './recipe-ui.mjs';
import {escapeHTML as e,cardPath} from './assets/shared.js';
import {championName} from '../dist/tournament-deck-names.js';

// Heading, play example and optional short topic for the page title.
export const lessons={
 'dmx18-001':['バトライ刃で何を出せる？','装備したクリーチャーの攻撃時に山札の一番上を確認します。進化ではないドラゴンかヒューマノイドが候補です。初手やマナに候補が何枚見えているかを数え、外したときも攻撃を続けられる順番を決めましょう。','攻撃時の踏み倒し条件'],
 'dm26rp4-S008':['ナイトラッシュで何を宣言する？','墓地から4コストで召喚したら、登場時と攻撃時で別々に名前を選べます。最初に表向きにした4枚を見て、次に欲しいカードが山札に何枚残りそうか数え直しましょう。ターン終了時には山札の下へ戻ります。','ナイトラッシュと名前の選び方'],
 'dm26rp4-007':['シールドを増やすか、相手を除去するか','相手の攻撃役が多いときは、次の攻撃を止めたい1体をシールド化。自分の盾がないときは、自分の山札から盾を作るとエスケープを使う余地が生まれます。エスケープで手札に加えた盾のトリガーは使えません。','シールド化の選択'],
 'dm31-016':['どの攻撃役を破壊する？','相手ターンにシールドから出たら、攻撃中の1体だけでなく、まだ攻撃していないパワー3000以下の相手も確認しましょう。次の攻撃に使われそうな1体を先に減らせます。','トリガーで守る順番'],
 'dm23rp4-010':['盾を何枚割られたときに残る？','相手のターンに出たら、まず相手のクリーチャーをすべてタップ。自身が残るかはこのターンにブレイクされた自分の盾の枚数で変わります。1枚だけなら破壊されても、後続の攻撃を抑える仕事はできます。','場に残る条件'],
 'dm06-085':['3マナで手札は何枚増える？','手札から1枚使って2枚引くので、解決後は差し引き1枚増えます。先に引いてから次の動きを選ぶか、相手の速攻に備えて守りに3マナを残すかを判断しましょう。','手札補充の考え方'],
 'dm25rp1-S07':['先に引く？ 先に墓地から使う？','相手のターンにクリーチャーが合計3体以上出たら、そのターンの終わりに無料で唱えられます。墓地に使いたいカードがなければ、まず2枚引いて手札のS・トリガーを1枚捨て、2回目にそのカードを墓地から使う手があります。','S・トリガーの活用'],
 'dm23bd7-003':['相手とのクリーチャーの数を比べよう','自分が1体なら、相手が5体以上で4体差です。自分の場にブルー・インパルスがなければ、相手のターンの終わりに無料で召喚できます。次の攻撃時は呪文側でブロッカーを含めて3体まで手札に戻せます。','召喚に必要な体数差'],
 'dmex17-021':['ガイアッシュを手札に残す場面','相手がマナをタップせずにクリーチャーを出したり呪文を唱えたりしたら、ターンの終わりが召喚のチャンスです。自分の場に同名がいなければ、手札から無料で召喚して2枚引けます。場にいる間は、コスト10以上の味方を4コスト軽く召喚できます。','無料召喚の条件'],
 'dmex18-s03':['レッドゾーン・バスターのP侵略','光のコマンドで攻撃するとき、サイキックでなければ超次元ゾーンから重ねられます。出たら手札1枚を超次元ゾーンへ。相手の最大パワーが2体並んでいれば両方タップできます。小さなブロッカーは残るので、攻撃の順番を決める前にパワーを見比べましょう。','P侵略の条件'],
 'dm23rp3-013':['同期の妖精で守れる範囲','相手がクリーチャーを選ぶとき、同期の妖精を選べるなら、ほかの味方を守れます。全体除去は防げません。手札・マナ・墓地へ移ったときは呪文側で相手の攻撃役を手札に戻し、1枚引く選択肢もあります。','守れる範囲と呪文面'],
 'dm23rp3-S03':['アーテルの効果を2回どう使う？','パワー8000の相手を倒したいなら、同じ相手に−4000を2回。自分の墓地にコスト4以下の仲間がいないなら、先に山札の上から4枚を墓地に置き、そこから仲間を出す手もあります。','効果を2回選ぶコツ'],
 'dmbd10-010':['デドダムで見た3枚の分け方','次のターンに使いたいカードを手札に残し、足りない文明をマナに置きます。墓地から唱えられる呪文があれば、墓地に置いても次の選択肢を残せます。手札にすでに切り札があるときは、その支払いに必要な文明を優先しましょう。','手札とマナの選び方'],
 'dmrp12-s08':['墓地から唱えるタイミング','相手の手札が1枚なら、1回目で捨てさせ、2回目で自分の墓地からコスト4以下の闇のクリーチャーを出せます。墓地から唱えたこの呪文は山札の一番下に戻ります。次のターンも同じ呪文を墓地から使う前提で動かないようにしましょう。','墓地から唱える手順'],
 'dmrp22-2B':['ジャオウガで攻め切れるかの確認','相手のシールドが通常の5枚なら、登場時に相手が3枚を残し、残りは墓地へ。T・ブレイカーで残りを割っても、最後の一撃には別の攻撃役が必要です。自分のシールドも減るので、反撃を受けたときの守りも数えましょう。','攻撃の順番'],
 'dmr19-004':['シャッフで宣言する数字の選び方','相手のコスト4のブロッカーを止めたいなら、出たときに4を宣言。続いて攻撃するときには、警戒する呪文のコストを宣言できます。クリーチャーの登場や登場時能力まで止める効果はありません。','宣言する数字'],
 'dmbd21-006':['レッドゾーンXを重ねる順番','闇のコスト5以上のコマンドで、サイキックでない攻撃役にP侵略できます。パワーを9000下げたいときは、進化ではないクリーチャーに直接重ねましょう。手札を1枚捨てるので、墓地で使いたいカードを残しておくのがおすすめです。','P侵略と進化元'],
 'dmrp15-km1':['ゲンムエンペラーを出す前に','コスト5以下のクリーチャーの能力や呪文の効果は、自分のものも無視されます。低コストのドロー呪文は召喚前に使いましょう。ムゲンクライムで味方4体をタップした後、何体で攻撃できるかも確認します。','無視される効果'],
 'dmr09-021':['ザ・クロックで止まるのはどのターン？','場に出たとき、そのターンの残りをとばします。相手の最初の攻撃でシールドから出せれば、後続の攻撃も止まります。自分のターンに普通に召喚すると自分のターンが終わるので、先に必要な操作を済ませましょう。','ターンが終わる条件'],
 'dm23rp1-013':['ボン・キゴマイムの両面の使い分け','これから出る攻撃役を止めたいならクリーチャー面を先に置きます。すでに場にコスト3のブロッカーが並んでいるなら呪文面で3を指定し、ブロックされないうちに攻めましょう。','呪文面との使い分け'],
 'dmbd09-010':['お清めシャラップで戻すカード','相手の墓地に次のターン使われそうな呪文があれば、マナを増やしながらそのカードを山札へ戻せます。自分の山札が少ないときは自分の墓地を選ぶ手もあります。一度に選べるのはどちらか1人の墓地です。','墓地対策'],
 'dm26rp3-013':['にやにYAHの選び方','相手の攻撃がまだ続くなら、全員をタップして次の攻撃を防ぎます。相手がすでに全員タップしていたら、自分のほかのジョーカーズの登場時能力を見て、Jビッグ１で使いたい効果があるか確認しましょう。'],
 'dm23ex1-003':['5000VTを何マナで出せる？','自分の場に2体、相手の場に3体なら、8から5を引いて3マナで召喚できます。相手の小型を先に除去すると軽減が減ります。次の相手ターンもパワー5000以下は出せないので、その間に攻める準備を。','召喚コストの計算'],
 'dmrp17-025':['とこしえの超人が止める動き','相手が墓地からクリーチャーを出そうとすると、そのカードはマナに置かれます。手札からの登場は止まりません。相手にマナを渡すことと、このカード自身は相手プレイヤーを攻撃できないことも考えて使いましょう。','止められる効果'],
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
  render(winnerPath(d.id),title+'｜'+label+'の優勝デッキ・採用カードと初手',
   label+'の'+title+'。'+key+'を含むメイン'+d.mainCount+'枚をコスト順に確認。大会当時の出典と個別カードの解説も掲載。',
   '<article class="article"><a href="/decks/#'+e(d.id)+'">歴代大会の優勝デッキへ</a><p>'+e(label)+'</p><h1>'+e(title)+'</h1>'+
   '<p>優勝時のメイン'+d.mainCount+'枚・'+rows.length+'種類。'+e(key)+'を採用しています。</p>'+
   transfer(title,d.cards,d.extraCount)+recipePanel(rows.map(({c,n})=>({card:c,count:n})))+'<h2>初手で確認したいこと</h2><p>代表面のコストが2以下のカードは'+count+'枚。山札を無作為に混ぜたとき、初手5枚に少なくとも1枚入る確率は約'+chance+'%です。実際に使えるかは文明や条件で変わります。最初に使うカードと、必要な文明をマナに置けるカードを分けて考えましょう。ツインパクトは別の面のコストも確認してください。 <a href="/decks/diagnosis/">デッキ診断の手順 →</a></p>'+
   '<h2>コスト順の採用リスト</h2><ul class="meta-list">'+rows.map(({c,n})=>'<li><a href="'+cardPath(c.id)+'">'+e(String(c.cost??'−'))+'　'+e(c.name)+'</a><b>'+n+'枚</b></li>').join('')+
   '</ul><p>大会当時の構築です。現在の使用制限と異なる場合があります。</p><a href="'+e(d.source)+'">大会の公式リスト ↗</a></article>');
 }
}

// The same forty cards go through the editor's legality checks in deckActions.
export function practiceLibrary(decks,byID,byPrinting,transfer,render){
 const home='/decks/practice/',links=new Map(),adoptions=new Map();
 const edition='dm26rp4';
 const recent=decks.filter(d=>d.category==='大会入賞').sort((a,b)=>eventDate(b).localeCompare(eventDate(a)));
 function eventDate(d){
  const date=d.event?.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
  return date?date.slice(1).map(n=>n.padStart(2,'0')).join('-'):'';
 }
 const trials=decks.filter(d=>d.category==='新弾研究');
 const canonical=id=>byPrinting.get(id)||id;
 const adoption=new Map();
 for(const d of decks){
  for(const {id,count} of d.cards){
   const key=canonical(id);
   if(!adoption.has(key))adoption.set(key,new Map());
   const used=adoption.get(key);
   used.set(d,(used.get(d)||0)+count);
  }
 }
 function featured(group,title){
  if(!group.length)return '';
  const byUse=[...adoption].map(([id,used])=>({id,lists:group.filter(d=>used.has(d))}))
   .filter(x=>x.lists.length).sort((a,b)=>b.lists.length-a.lists.length).slice(0,5);
  return '<details class="archive"><summary>'+title+' ・ '+group.length+'件の採用例</summary><ol>'+byUse.map(({id,lists})=>
   '<li><a href="'+cardPath(id)+'">'+e(byID.get(id).name)+'</a>　'+lists.length+'件<br><small><a href="'+home+lists[0].id+'/">'+e(lists[0].name)+'で練習 →</a></small></li>').join('')+'</ol></details>';
 }
 for(const d of decks){
  if(!/^[a-z0-9-]+$/.test(d.id)||d.cards.reduce((n,r)=>n+r.count,0)!==40)throw Error('練習デッキ '+d.id);
  const path=home+d.id+'/';
  const rows=d.cards.map(({id,count})=>({card:byID.get(byPrinting.get(id)||id),count})).sort((a,b)=>a.card.costs[0]-b.card.costs[0]);
  const context=d.source||d.event||'DM26-RP4 新弾研究';
  const key=rows.filter(r=>r.card.costs[0]!=null).slice().sort((a,b)=>b.count-a.count).slice(0,3).map(r=>'《'+r.card.name+'》'+r.count+'枚').join('、');
  const actions=transfer(d.name,d.cards);
  const low=rows.filter(r=>r.card.costs[0]!=null&&r.card.costs[0]<=2).reduce((n,r)=>n+r.count,0);
  const pack=d.cards.filter(r=>r.id.toLowerCase().startsWith(edition));
  const packNote=pack.length?'<p>DM26-RP4の収録番号で採用　'+pack.reduce((n,r)=>n+r.count,0)+'枚</p><ul class="meta-list">'+pack.map(r=>'<li><a href="'+cardPath(canonical(r.id))+'">'+e(byID.get(canonical(r.id)).name)+'</a><b>'+r.count+'枚</b></li>').join('')+'</ul>':'';
  const rivals=new Map();
  for(const id of new Set(d.cards.map(r=>canonical(r.id)))){
   const use=adoption.get(id);
   for(const [other,n] of use)if(other!==d&&other.name!==d.name)rivals.set(other,(rivals.get(other)||0)+Math.min(n,use.get(d)));
  }
  const close=[...rivals].sort((a,b)=>b[1]-a[1]).slice(0,2);
  const compare='<details class="archive"><summary>構築の内訳と練習候補</summary><p>表面のコストが2以下のカードは40枚中'+low+'枚。初手から使いたいカードと、マナに置く文明を確認しましょう。</p>'+packNote+
   close.map(([other,n])=>'<p><a href="'+home+other.id+'/">'+e(other.name)+'</a> と共通 '+n+'枚（絵柄違いを含む）</p>').join('')+'</details>';
  if(!actions.includes('#play='))throw Error('対戦できない構築 '+d.id);
  links.set(d,'<li><a href="'+path+'"><strong>'+e(d.name)+'</strong><small>'+e(context)+'</small></a></li>');
  for(const {card,count} of rows)if(!adoptions.has(card.id))adoptions.set(card.id,{path,name:d.name,count});
  const source=d.url?'<p><a href="'+e(d.url)+'">大会の出典 ↗</a></p>':'';
  render(path,d.name+'のデッキレシピ・40枚とCPU対戦｜'+context,context+'の'+d.name+'。'+(d.plan||'')+key+'を採用。使う側と対策する側の両方を練習できます。',
   '<article class="article"><a href="'+home+'">大会・新弾デッキ一覧</a><p>'+e(context)+'</p><h1>'+e(d.name)+'</h1><p>'+e(d.plan||key)+'</p>'+actions+compare+recipePanel(rows,d.plan)+
   '<h2>採用カード40枚</h2><ul class="meta-list">'+rows.map(({card,count})=>'<li><a href="'+cardPath(card.id)+'">'+e(card.name)+'</a><b>'+count+'枚</b></li>').join('')+
   '</ul>'+source+'<a href="/decks/solo/">初手からの動きを練習する →</a></article>');
 }
 const groups=[...new Set([...links.keys()].map(d=>d.category))];
 render(home,'デュエマの大会・新弾デッキ｜40枚のレシピでCPU対戦','大会入賞デッキと新弾カードの研究デッキを掲載。採用カードの解説を読み、登録不要で対策を練習できます。',
 '<article class="article"><h1>大会・新弾デッキ</h1><p>40枚を選んで自分で使うか、CPUの相手にして対策を試せます。</p>'+
 (recent.length&&eventDate(recent[0])?'<p>掲載大会の直近日　'+eventDate(recent[0])+'　<a href="'+home+recent[0].id+'/">'+e(recent[0].name)+' →</a></p>':'')+
 featured(recent,'大会入賞でよく使われるカード')+featured(trials,'新弾研究でよく使われるカード')+groups.map(g=>'<h2'+(g==='新弾研究'?' id="new-set"':'')+'>'+e(g)+'</h2><ul class="practice-directory">'+[...links].filter(([d])=>d.category===g).map(([,li])=>li).join('')+'</ul>').join('')+'</article>');
 return adoptions;
}
