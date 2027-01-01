import {recipePanel} from './recipe-ui.mjs';
import {escapeHTML as e,cardPath,photoSlot} from './assets/shared.js';
import {origin,paths} from './layout.mjs';
import decks from './meta-decks.json' with {type:'json'};

export const metaDecks=decks;
export function metaPath(slug){
  if(!/^[a-z0-9-]+$/.test(slug))throw Error('デッキのURLを確認 '+slug);
  return paths[16]+slug+'/';
}
export const metaPages=Object.keys(decks).map(metaPath);

export function weeklyRows(week,decks){
  const {from,to,total,source,counts}=week;
  const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
  if(!validDate(from)||!validDate(to)||Date.parse(to)-Date.parse(from)!==6*86400000||
     !Number.isSafeInteger(total)||!/^https:\/\/supersolenoid\.jp\/blog-entry-\d+\.html$/.test(source))throw Error('週間集計の期間・母数・出典を確認してください');
  const rows=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
  if(rows.length<10||rows.reduce((sum,[,n])=>sum+n,0)>total)throw Error('入賞件数または系統数を確認してください');
  let rank=0;
  return rows.map(([slug,count],i)=>{
    if(!Object.hasOwn(decks,slug)||!Number.isSafeInteger(count)||count<1||!/^[-a-z0-9]+$/.test(slug))throw Error('構築例か件数が不明 '+slug);
    if(!i||count!==rows[i-1][1])rank=i+1;
    return {slug,count,rank,deck:decks[slug]};
  });
}

import previous from './meta-previous.json' with {type:'json'};
export function trend(week,row,before=previous){
  if(Date.parse(week.from)-Date.parse(before.to)!==86400000)return '';
  if(before.changed?.includes(row.slug))return '集計区分変更';
  const last=before.counts[row.slug];
  if(!last)return '前週は上位圏外';
  const rank=1+Object.values(before.counts).filter(n=>n>last).length;
  const shift=rank-row.rank;
  const delta=row.count-last;
  return (shift? (shift>0?'↑':'↓')+Math.abs(shift)+'位':'順位維持')+'　前週'+rank+'位（'+(delta>0?'+':'')+delta+'件）';
}
// Practical decisions are tied to the featured deck, not the weekly rank.
const decisions={
 jokers:['手札が残り少ないときも攻める？','革命チェンジ先を残せるなら攻撃へ。交代役しか残らないなら、先に仲間を探して次の攻撃を用意します。','最初の攻撃役を止めると、手札に交代先があっても連続攻撃しにくくなります。'],
 genesis:['マナを伸ばすか、相手の場を減らすか？','相手の攻撃役が少なければ、次の大型に必要なマナを確保。すでに攻撃役が並んでいるときは、登場数の制限より先に目の前の攻撃を止めます。','そのターンに出した数を数え、2体目までにゴルギーネクストに対処できるカードを使いましょう。'],
 liese:['妨害役と攻撃役のどちらを残す？','相手が早い段階で大型を出す構えならキャディ・ビートルを残します。相手の場に小型が並んだら、レッドゾーンを出せる攻撃役を確保しましょう。','ブロッカーが2体いても、どちらも最低パワーなら同時に失うおそれがあります。手札から追加する前に場のパワーを比較します。'],
 council:['手札の生徒会組を続けて出せる？','先にアーシュを出し、自分のドラゴンを数えてから残りマナを確認します。ギャイを出せるなら、さらにドラゴンを出す前に置いて後続につなぎます。','アーシュを選べない間に対象を選ぶ除去を使い切らず、選べるようになるタイミングに備えましょう。'],
 viride:['シールドを増やすのはいつ？','ザゼ・ゼーンが場に出てからシールドを増やせるように手札を残します。追加後に相手より多くなるなら、次はウィリデを出す光のマナを確保します。','シールドを割れば相手の手札が増えます。タップしたザゼ・ゼーンを先に倒せるなら、次のドローを防ぐ方を優先します。'],
 fiona:['フィオナを出す前に何を確認する？','マナにアカシック3があるか、手札に次の呪文があるかを確認します。フィールドだけ置けても手札が続かないときは、先に手札を補充します。','フィオナが出た後に本体を除去しても、すでに出たフィールドは残ります。呪文を制限する手段は先に用意しましょう。'],
 demonio:['自分のシールドを減らしても大丈夫？','相手に攻撃役が残るときは、連続攻撃が途中で止まった場合を想定し、返しのターンに守れるか数えてから動きます。','最後の盾を割っても勝ち切れなければ、相手が再び攻撃できる条件を満たすことがあります。攻撃役をもう1体用意してから狙いましょう。'],
 dogiragon:['多色カードをいつマナに置く？','光・火・自然のうち足りない文明を先に補い、攻めるターンにはすぐ使えるマナを残します。交代元のドラゴンまでマナに置かないようにしましょう。','相手の攻撃前に交代元を止められなければ、クリーチャーに頼らず場に干渉できる呪文を残します。'],
 atom:['オーパーツ銃に交代できる？','シールドが離れてパワーが上がったことを確認してから攻撃します。交代後に指定する数字は、同じコストの相手が何体いるかに加え、止めたい攻撃役がどれかで決めます。','同じコストの仲間をもう1体出す前に、別のコストのカードで同じ役割を担えるか確認します。'],
 deari:['攻撃前にマナを使っていい？','ジャ・レッドが攻撃できるなら、攻撃時に起こす4枚で何を支払うかを先に決めます。ディアス Zで出したい仲間は、マナと墓地の両方を確認します。','墓地を減らしても相手のマナに後続が残ることがあります。攻撃前にジャ・レッドを止められるかを先に見ましょう。']
};
function practiceDecision(slug){
 const row=decisions[slug];
 if(!row)return '';
 const [question,play,counter]=row;
 return `<section class="practice-decision"><h2>${e(question)}</h2><p><b>使うとき</b>　${e(play)}</p><p><b>相手にするとき</b>　${e(counter)}</p></section>`;
}

export function renderMeta(week,decks,byID,render,bridge=()=>""){
  const weekly=weeklyRows(week,decks);
  const comparing=Boolean(trend(week,weekly[0]));
  const baseline=comparing?`<small>前週　<a href="${e(previous.source)}">${e(previous.from)}〜${e(previous.to)}の集計 ↗</a>（全${previous.total}件）。同順位を含む上位10位と比較。</small>`:'';
  const placed=weekly.reduce((sum,d)=>sum+d.count,0);
  const date=s=>s.replace(/^(\d+)-0?(\d+)-0?(\d+)$/,'$1年$2月$3日');
  // Recipes retain their URLs even when the weekly standings change.
  const recipes=new Map(),badges=new Map();
  for(const [slug,d] of Object.entries(decks)){
    const rows=Object.entries(d.cards).map(([id,n])=>{
      const card=byID.get(id);
      if(!card||!Number.isInteger(n)||n<1)throw Error('環境デッキ収録内容を確認 '+slug+' '+id);
      return {id,count:n,card,print:card.photos?.[0]||id};
    });
    if(rows.reduce((n,r)=>n+r.count,0)!==40||![d.photo,...d.focus].every(id=>Object.hasOwn(d.cards,id))||
       !/^https:\/\/(?:dm\.takaratomy\.co\.jp\/coverage\/|supersolenoid\.jp\/blog-entry-)/.test(d.url))throw Error('環境デッキの構築例を確認 '+slug);
    const list=rows.map(r=>encodeURIComponent(r.print)+':'+r.count).join(',');
    const game=encodeURIComponent(JSON.stringify({name:d.name,cards:rows.map(({id,count})=>({id,count}))}));
    const photo=byID.get(d.photo).photos?.[0];
    const keyLinks=d.focus.map(id=>'<a href="'+cardPath(id)+'">'+e(byID.get(id).name)+'</a>').join('');
    const recipe=rows.map(({id,card,print,count:n})=>{
      const path=cardPath(id);
      const name=id==='dmrp19-s05'?'キャンベロ ＜レッゾ.Star＞':card.name;
      const edition=print===id?'':`<a class="recipe-print" href="${path}?print=${encodeURIComponent(print)}">購入リストの絵柄（${e(print.toUpperCase())}）</a>`;
      return `<li data-print="${e(print)}" data-count="${n}" data-product="${e(card.products?.[print]||'')}"><div><a href="${path}">${e(name)}</a>${edition}</div><b>${n}枚</b></li>`;
    }).join('');
    const colors=[...new Set(d.focus.flatMap(id=>byID.get(id).civ.split('/')))];
    badges.set(slug,'<span class="civilizations" title="キーカードの文明">'+colors.map(c=>'<span data-color="'+e(c)+'">'+e(c)+'</span>').join('')+'</span>');
    const keyBlock=`<div class="meta-key" data-color="${e(byID.get(d.photo).civ.split('/')[0])}">${photoSlot(byID.get(d.photo),photo)}
      <div><b>キーカード</b>${badges.get(slug)}${keyLinks}</div></div>`;
    const body=(detail=false)=>`<div class="meta-body">
        <dl><dt>強みと回し方</dt><dd>${e(d.plan)}</dd>${detail?'':`<dt>弱点</dt><dd>${e(d.weak)}</dd><dt>対策</dt><dd>${e(d.counter)}</dd>`}</dl>
        <a class="play-now" href="${origin}/#play=${game}">この40枚ですぐCPU対戦 ↗</a>
        <a class="btn try-deck" href="${origin}/#try=${game}">デッキを編集して試す ↗</a>
        <a class="more" href="${origin}/#cpu=${slug}">このデッキを相手にCPU練習 ↗</a>
        <a class="btn" href="/decks/list/#${list}">不足分と購入金額を調べる</a>
        <small>すぐ対戦はログイン不要。マイデッキには保存されません。</small>
        <details class="meta-cost" hidden>
          <summary>40枚の予算を試算する</summary>
          <label>価格が未確認のカードの平均単価（円／枚）
            <input inputmode="numeric" maxlength="8" placeholder="例　200" aria-label="${e(d.name)}の価格未確認カードの平均単価（円）">
          </label>
          <output aria-live="polite"></output>
        </details>
        <h3>構築例<span>40枚</span></h3>
        <ul class="meta-list">${recipe}</ul>
      </div>`;
    recipes.set(slug,keyBlock+body());
    const path=metaPath(slug);
    const copies=new Map();
    for(const {count} of rows)copies.set(count,(copies.get(count)||0)+1);
    const breakdown=[...copies].sort(([a],[b])=>b-a).map(([n,k])=>n+'枚採用が'+k+'種類').join('、');
    const related=Object.entries(decks).filter(([id])=>id!==slug)
      .map(([id,other])=>({id,name:other.name,shared:rows.filter(row=>Object.hasOwn(other.cards,row.id))}))
      .filter(r=>r.shared.length>=2).sort((a,b)=>b.shared.length-a.shared.length)[0];
    const compare=related?`<h2>共通カードのあるデッキ</h2><p><a href="${metaPath(related.id)}">${e(related.name)}</a>の構築例にも、${related.shared.map(r=>'《'+e(r.card.name)+'》').join('、')}の${related.shared.length}種類が入っています。</p>`:'';
    const title=d.name+'のデッキレシピ・回し方・対策';
    const entry=weekly.find(row=>row.slug===slug);
    const result=entry?date(week.from)+'〜'+date(week.to)+'のオリジナルCSで、同系統の入賞は'+entry.count+'件（'+entry.rank+'位）。':'';
    const schema={'@context':'https://schema.org','@type':'ItemList',name:d.name+'の構築例',url:origin+path,numberOfItems:rows.length,
      itemListElement:rows.map(({id,card,count},i)=>({'@type':'ListItem',position:i+1,url:origin+cardPath(id),name:card.name+'　'+count+'枚'}))};
    const focus=d.focus.map(id=>'《'+byID.get(id).name+'》'+d.cards[id]+'枚').join('、');
    render(path,title,d.name+(slug==='jokers'?'（赤ゼロジョーカーズ）':'')+'の対策は？ '+d.counter+' '+focus+'を採用した40枚のレシピと回し方、弱点を解説します。'+result,
      `<article class="article" id="meta-week"><h1>${e(title)}</h1>
       <p><b>${e(d.style)}</b></p>${keyBlock}
       <div id="recipe"><a class="play-now" href="${origin}/#play=${game}">この40枚ですぐCPU対戦 ↗</a>
       <a class="more" href="/decks/list/?collection=1#${list}">所持枚数と比べて不足分を確認 →</a>
       ${recipePanel(rows,d.plan)}</div>
       <aside class="counter-note"><h2>${e(d.name)}の対策</h2><p>${e(d.counter)}</p><p><b>狙いどころ</b>　${e(d.weak)}</p><a class="btn" href="${origin}/#versus=${game}">このデッキを相手に練習 →</a><small>使用中のデッキで先攻。使えない場合は火のデッキで始まります。</small></aside>
       ${slug==='jokers'?`<section><h2>赤零ジョーカーズ（赤ゼロ）の回し方と対策</h2>
       <p><b>使うとき</b>　「Jの旅路」に革命チェンジする攻撃役を先に決めます。マナを置く前に、交代先と攻撃に使うカードが両方手札に残るかを確認しましょう。</p>
       <p><b>とこしえの超人と5000VTの使い分け</b>　<a href="/cards/dmrp17-025/">とこしえの超人</a>は手札以外から出す動きへの備えです。すでに小型が並んだら<a href="/cards/dm23ex1-003/">飛翔龍 5000VT</a>の召喚コストを計算し、先に盤面を戻せるか確認しましょう。</p>
       <p><b>対戦するとき</b>　革命チェンジは手札から出るので、手札以外からの登場を止めるだけでは防げません。攻撃される前に攻撃役を除去するか、交代先を手札に残させない動きが有効です。</p>
       <p><a href="/cards/dm26rp3-013/">《にやにYAH》</a>がシールドから出ると後続をタップされることも。最初にどのクリーチャーで攻撃するかを考えてからシールドを狙いましょう。</p></section>`:''}
       ${practiceDecision(slug)}
       ${entry?`<p>${result}${e(trend(week,entry))} <a href="${e(week.source)}">週間集計 ↗</a></p>${baseline}<small>入賞件数は同じ系統の合計です。下の40枚は構築の一例です。</small>`:''}
       <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
       <h2>40枚の内訳</h2><p>全${rows.length}種類。${breakdown}です。</p>
       <small>出典　<a href="${e(d.url)}">${e(d.source)} ↗</a></small>
       <section class="meta-deck" aria-label="デッキ解説と40枚の構築例">${body(true)}</section>
       ${compare}
       ${bridge(slug)}
       <a class="more" href="${paths[16]}">環境デッキの入賞数と構築例を比較する →</a>
       ${photo?'<small>広告　商品画像は楽天市場へのリンクです。購入により当サイトが報酬を受け取る場合があります。</small>':''}
       </article>`);
  }
  const parts=weekly.map(({slug,rank,count,deck:d})=>
    `<details class="meta-deck" id="meta-${slug}">
      <summary><b>${rank}位</b><span>${e(d.name)}${badges.get(slug)}<small>${e(d.style)}</small><small>${e(trend(week,{slug,rank,count}))}</small></span><strong>${count}件</strong></summary>
      <a class="more" href="${metaPath(slug)}">${e(d.name)}の個別レシピを見る →</a>
      ${recipes.get(slug)}
    </details>`);
  const archived=Object.entries(decks).filter(([slug])=>!Object.hasOwn(week.counts,slug));
  return `<section id="meta-week">
    <div class="meta-week"><b>オリジナルCS　入賞件数順</b><small>${date(week.from)} 〜 <time datetime="${week.to}">${date(week.to)}</time></small></div>
    ${baseline}
    <p>この週の最多入賞は<a href="${metaPath(weekly[0].slug)}">${e(weekly[0].deck.name)}</a>。全${week.total}件のうち${weekly[0].count}件（${(weekly[0].count/week.total*100).toFixed(1)}％）です。練習では次の対策を試しましょう。${e(weekly[0].deck.counter)}</p>
    <small>色のラベルはキーカードの文明です。</small>\n    ${parts.join('')}
    <details class="meta-sources">
      <summary>集計方法とレシピの出典</summary>
      <p><a href="${e(week.source)}">田園補完計画の週間集計 ↗</a>をもとに、同じ系統のデッキをまとめて入賞件数順に掲載しています。同数は同順位です。</p>
      <p>入賞${week.total}件のうち、上位${weekly.length}系統で${placed}件（約${Math.round(placed/week.total*100)}％）。使用率や勝率とは異なります。</p>
      <p>40枚の構築例には、集計週以外の大会や公式解説のレシピも含みます。購入リストの絵柄は大会使用版と異なる場合があります。</p>
      <ul>${weekly.map(({deck:d})=>`<li><b>${e(d.name)}</b><a href="${e(d.url)}">${e(d.source)} ↗</a></li>`).join('')}</ul>
    </details>
    ${archived.length?'<details><summary>過去に紹介したデッキレシピ</summary><ul>'+archived.map(([slug,d])=>'<li><a href="'+metaPath(slug)+'">'+e(d.name)+'</a></li>').join('')+'</ul></details>':''}
    ${parts.some(p=>p.includes('data-photo='))?'<small>広告　商品画像は楽天市場へのリンクです。購入により当サイトが報酬を受け取る場合があります。</small>':''}
  </section>`;
}
