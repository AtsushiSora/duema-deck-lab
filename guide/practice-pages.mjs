import {origin,paths} from './layout.mjs';
import {escapeHTML as e} from './assets/shared.js';

const lessons=[
 [26,'一人回し','デュエマの一人回しシミュレーター｜初手5枚と最初の3ターンを練習','ブラウザで無料の一人回し。CPUを相手に初手5枚からマナに置くカードを選び、3ターン目までに狙った動きができるか試せます。',
 '火のデッキで練習する','quick-cpu',['最初の手札で、2ターン目までに使いたいカードを1枚決めます。','手札の中で使うのが遅くなりそうなカードをマナに置きます。','3ターン目に狙いの動きができたか振り返ります。次の対戦では残すカードを変えてみましょう。'],
 '相手は動きますか？','CPUもプレイします。相手の展開に合わせて手札を残す練習ができます。'],
 [27,'無料対戦','デュエマの対戦シミュレーター｜登録不要で無料CPU対戦','デュエマの無料対戦をスマホ・PCのブラウザで試せる非公式シミュレーターです。デッキの準備もアプリのインストールも不要。火のデッキを使って先攻で始められます。',
 '無料で1戦始める','quick-cpu',['最初のターンは手札のカードをタップし、マナに置きます。','使えるマナが足りればクリーチャーを召喚します。出したターンに攻撃できない場合は次のターンへ進みます。','相手のシールドをなくして、最後にダイレクトアタックを狙いましょう。'],
 '友達とも遊べますか？','オンライン対戦は双方がGoogleでログインして遊べます。招待リンクかQRコードを使います。'],
 [28,'CPU対戦','デュエマのCPU対戦｜練習相手を選ぶ','まず1戦、苦手な相手の対策、同じ40枚で連勝に挑戦。デュエマのCPU対戦を目的別に選べます。',
 'CPU戦の準備を開く','start=manual',['操作を覚えるときは、対戦メニューのチュートリアルから始めます。','大会・新弾デッキでは、対策したい相手を選んで攻めるタイミングを試します。','連勝チャレンジでは自分のデッキを固定し、異なる相手にどこまで勝てるか試せます。'],
 'いつも同じ展開ですか？','手札と山札の順番は対戦ごとに変わります。試したい動きが初手にそろわないときの代案も考えてみてください。'],
 [29,'自動シミュレーション','デュエマのデッキシミュレーター｜相性を比較','2つのデッキを選んで自動対戦。試合数や先攻と後攻を確認しながら、デッキを変えたときの相性を比較します。',
 '自動対戦を準備する','start=auto',['自分のデッキと、比較の基準にする相手を1つ選びます。','まずは少ない回数で実行して、対戦結果から先攻と後攻の差を確認します。','相手を固定して自分のデッキだけを調整し、同じ条件でもう一度試します。'],
 '実際の大会の勝率が分かりますか？','表示するのはこのアプリのCPU同士の対戦結果です。試合数が少ないと偶然の影響も大きくなります。'],
 [30,'デッキ診断','デュエマのデッキ診断｜初手・マナ・相性を見直す','自動対戦の結果から、初動やマナの課題を探します。おすすめの入れ替え候補と理由を読み、40枚を調整する手順を紹介します。',
 '診断用の対戦を準備する','start=auto',['診断したいデッキを選んで自動対戦を行います。','結果で「初手・マナ・相性」を開き、最初に使いたいカードと必要な文明がそろうか確認します。','改善案から役割が重なる1枚を選び、元の構成を残して調整後の結果と比較します。'],
 '提案どおりに変えれば勝てますか？','対戦相手や先攻・後攻によって結果は変わります。お気に入りの切り札を残すなら、マナや手札を整えるカードから検討しましょう。']
];
// Only render fixed labels and routes. Never put visitor identifiers or raw counts on public pages.
export function practiceHighlight(report,now=Date.now()){
 const rows=report?.[0]?.results??report?.results??report;
 if(!Array.isArray(rows))return '';
 const days=rows.filter(r=>r.kind==='day').sort((a,b)=>String(a.label).localeCompare(String(b.label)));
 if(days.length!==7||days.some((d,i)=>!/^\d{4}-\d\d-\d\d$/.test(d.label)||!Number.isSafeInteger(d.total)||d.total<1||
  Date.parse(d.label)-Date.parse(days[0].label)!==86400000*i))return '';
 const age=now+9*3600000-Date.parse(days[6].label);
 if(age<86400000||age>=8*86400000)return '';
 const labels={cpu:['CPU対戦','quick-cpu'],legend:['レジェンドデュエル','start=legend'],streak:['連勝チャレンジ','start=endurance']};
 const modes=rows.filter(r=>r.kind==='mode'&&Object.hasOwn(labels,r.label)&&Number.isSafeInteger(r.total)&&r.total>=10).sort((a,b)=>b.total-a.total);
 if(!modes.length||modes[0].total===modes[1]?.total)return '';
 const [label,route]=labels[modes[0].label];
 return '<aside class="counter-note"><strong>よく遊ばれた練習モード</strong><p><a href="'+origin+'/#'+route+'">'+label+'を試す →</a></p><small>'+days[0].label+'〜'+days[6].label+'の集計参加ブラウザで、CPU対戦・レジェンド・連勝のうち対戦完了者が最多のモードです。</small></aside>';
}
export function practicePages(render,counts){
 for(const [id,label,title,desc,cta,route,steps,q,a] of lessons){
  const more=[...lessons,...challenges].filter(row=>row[0]!==id).map(([key,name])=>'<a href="'+paths[key]+'">'+e(name)+' →</a>').join('');
  render(paths[id],title,desc,`<article class="learn-game"><div class="learn-intro"><small>デュエマデッキラボ　／　${label}</small>
    <h1>${title.split('｜')[0]}</h1><p>${desc}</p>
    <a class="btn" href="${origin}/#${route}">${cta} →</a></div>
    <h2>${title.split('｜')[1]}</h2><ol>${steps.map(s=>'<li>'+e(s)+'</li>').join('')}</ol>
    ${id===27?practiceHighlight(counts):''}
    ${id===26?`<h2>初手に同じカードが2枚あったら？</h2><p>火の練習デッキで<a href="/cards/dm01-097/">《不死身男爵ボーグ》</a>を2枚引いたら、1ターン目に1枚をマナに置きます。2ターン目にもう1枚マナを増やせば、手札に残したボーグを召喚できます。</p><p>相手が先に小型を出していたら、2マナで<a href="/cards/dm01-101/">《クリムゾン・ハンマー》</a>を使う手もあります。パワー2000以下の相手を先に倒す場合と、自分の攻撃役を増やす場合を比べてみましょう。</p>`:''}
    ${id===27?`<h2>CPU戦と友達対戦の違い</h2><p>登録せずに操作を試すならCPU戦へ。友達と遊ぶときはホームの「対戦する」から「オンライン対戦」を開き、招待リンクを共有します。</p><p>いきなり勝負する前に手札の使い方を覚えたい方は、<a href="${paths[26]}">一人回しで初手の使い方を練習</a>できます。</p>`:''}
    <h2>次に試すデッキ</h2><p>${id===30||id===29?'同じ相手と比べるなら、<a href="/decks/meta/jokers/">赤零ジョーカーズ</a>の攻撃役を止められるか、入れ替えの前後で確認しましょう。':id===26?'まずは<a href="/decks/budget/">低予算デッキ</a>で、2ターン目に使えるカードを何枚残せたかを確認しましょう。':'<a href="/decks/practice/">大会・新弾デッキ</a>から、自分で使うか、相手にして練習するかを選べます。'}</p>
    <h2>${q}</h2><p>${a}</p><nav aria-label="ほかの練習方法">${more}<a href="${paths[16]}">環境デッキ →</a></nav></article>`);
 }
}


// Dedicated landing pages for distinct play styles. The links open setup, never a live room.
const challenges=[
 [31,'オンライン対戦','デュエマのオンライン対戦｜友達を招待する方法とランダム対戦',
  'スマホとPCでデュエマの友達対戦を始める手順を紹介。招待リンクやコードで合流する方法と、ランダム対戦で相手を探すときのデッキ形式の確認方法をまとめました。',
  'オンライン対戦を開く','online','友達を招待する手順',[
   'お互いにGoogleでログインし、「使うデッキ」で対戦可能な40枚を選びます。デッキがない場合は、デッキライブラリから使いたいデッキを保存しましょう。',
   '「友達と対戦」を開き、片方が部屋を作ります。もう片方に招待リンクかコードを個別に送りましょう。',
   '招待された人はリンクを開くかコードを入力して参加します。相手が入るまで、招待した側は同じ部屋で待ちます。'],
   '友達が見つからないときは？','お互いが別々に部屋を作っていないか、同じコードを使っているかを確認しましょう。ランダム対戦では友達を指定できません。使うデッキと同じ形式の相手を探します。'],
 [32,'連勝チャレンジ','デュエマの連勝チャレンジ｜同じ40枚で挑むCPU対戦',
  'デッキを固定し、ランダムに選ばれる最強設定のCPUに負けるまで挑戦。連勝記録を伸ばすために初手と守りを見直す手順を紹介します。',
  '挑戦するデッキを選ぶ','endurance','負けた試合から40枚を見直す',[
   '挑戦前に、先攻でも後攻でも序盤に使えるカードを数えます。必要な文明をマナに置けるかも確認します。',
   '勝ったら同じデッキで次の相手へ。対戦相手は毎回ランダムなので、同じデッキと続けて当たることもあります。',
   '負けたら、手札にあっても使えなかったカードと、その理由を振り返ります。次の挑戦では変更点を1つに絞り、同じ場面で動けるか比べましょう。'],
   '連勝中にデッキは変更できる？','挑戦中は同じデッキを使います。苦手な相手を繰り返し練習したいときは、通常のCPU対戦で相手を指定しましょう。'],
 [33,'レジェンドデュエル','デュエマのレジェンドデュエル｜シリーズの選び方と裏の解放条件',
  '勝舞編や勝太編、ジョー編、ウィン編など、好きなシリーズからCPUに挑戦。未撃破の相手の確認方法や、裏の対戦を解放する条件を解説します。',
  'シリーズを選ぶ','legend','遊びたいシリーズから始める',[
   'シリーズ名と撃破人数を見て、挑戦する編を選びます。迷ったら、好きな主人公のいる編から始めましょう。',
   '相手を選んだら「40枚を見る」で、序盤に出てきそうなカードと切り札を確認します。切り札が出る前に攻めるか、対処するカードを残すか決めます。',
   '同じ編でまだ勝っていない相手に挑みます。最後の相手を倒したら、その編の一覧に戻って裏の対戦を確認しましょう。'],
   '裏が表示されないのはなぜ？','その編の全員に勝つと裏に挑戦できます。別の編を先に制覇する必要はありません。まずは選んだ編の撃破人数を確認しましょう。']
];
export function challengePages(render){
 for(const [id,label,title,desc,action,route,heading,steps,q,a] of challenges){
  const more=[...challenges,...lessons.slice(0,3)].filter(([n])=>n!==id)
   .map(([n,name])=>'<a href="'+paths[n]+'">'+e(name)+' →</a>').join('');
  render(paths[id],title,desc,`<article class="learn-game"><div class="learn-intro"><small>デュエマデッキラボ　／　${label}</small>
   <h1>${title.split('｜')[0]}</h1><p>${desc}</p><a class="btn" href="${origin}/#start=${route}">${action} →</a></div>
   <h2>${heading}</h2><ol>${steps.map(s=>'<li>'+e(s)+'</li>').join('')}</ol>
   <h2>${q}</h2><p>${a}</p><p><a href="/decks/practice/">大会・新弾デッキの40枚を見る →</a></p>
   <nav aria-label="ほかの練習方法">${more}</nav></article>`);
 }
}
