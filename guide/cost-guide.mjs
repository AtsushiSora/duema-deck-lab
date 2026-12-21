// Read only printed ability headings. Parentheses after an Ura strike number
// are part of its requirement, unlike the longer reminder in parentheses.
export function costGuide(face){
  const text=face.abilityText.normalize('NFKC').replace(/^[■◆●\s]+|[ \t]+/gm,'');
  // Only a printed ability is a payment option here. An aura granting a
  // different Mugen Crime to other creatures must not replace this cost.
  const mugen=text.match(/^ムゲンクライム([1-5])\(自分のクリーチャーを\1体タップし、\[([lwdfn]+)0\1\]支払って、この(?:クリーチャー|カード|呪文)を自分の手札または墓地から(?:(?:実行|召喚)して|唱えて)もよい\)$/m);
  if(mugen){
    const taps=Number(mugen[1]);
    const colors=[...new Set(mugen[2])].map(c=>({l:'光',w:'水',d:'闇',f:'火',n:'自然'})[c]);
    const payment=colors.join('・')+'を含む'+taps+'マナ';
    const use=face.typeText==='呪文'?'唱えられます':'召喚できます';
    return {
      name:'ムゲンクライム',taps,colors,
      brief:'味方'+taps+'体をタップし、'+payment+'を支払えば、手札か墓地から'+use+'。',
      condition:'自分のクリーチャー'+taps+'体のタップと、'+payment+'の支払いで、手札または墓地から'+use+'。'
    };
  }
  const strike=text.match(/^(ウラ・)?ニンジャ・ストライク(\d+)(?:\(((?:[光水闇火]|自然)(?:\/(?:[光水闇火]|自然))*)\))?(?!\d)/m);
  if(strike){
    const [,ura,n,colors]=strike;
    if(ura&&!colors)return null;
    const name=(ura||'')+'ニンジャ・ストライク';
    const requirement=(colors?colors.split('/').join('と')+'を含む':'')+n+'枚以上';
    return {
      name,
      brief:'自分のマナゾーンに'+requirement+'そろったら、相手の攻撃やブロックに合わせて手札から'+name+'を狙えます。',
      condition:'自分のマナゾーンに'+requirement+'必要です。タップしたカードも枚数に含めます。',
      prepare:colors?'このシノビを手札に残したまま、ほかのカードでマナに'+colors.split('/').join('と')+'を用意する。':'マナが'+n+'枚に届くターンを数える。使えるマナを残さず展開しても、枚数が足りれば備えられる。',
      play:'相手のクリーチャーが攻撃かブロックをした時が召喚の機会。今の攻撃で別のニンジャ・ストライクを使うと、この札は次の攻撃まで待つ。',
      caution:'この方法で出したシノビはターンの終わりに山札の下へ戻る。次のターンにも場に必要なら、通常召喚を検討する。'
    };
  }
  const zero=text.match(/^G・ゼロ[:―−-]+(.+?ば)、?この(クリーチャー|呪文|クロスギア)をコストを支払わずに(召喚し|唱え|ジェネレートし)てもよい。?$/m);
  if(!zero)return null;
  const [,condition,kind]=zero;
  const spell=kind==='呪文',gear=kind==='クロスギア';
  const verb=spell?'唱えられます':gear?'ジェネレートできます':'召喚できます';
  const requirement=zeroSetup(condition);
  const prepare=
    condition.includes('相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャー')?'相手のマナが5枚なら、相手の場にコスト6以上がいるかを見る。先にその1体を手札に戻すと機会を逃す。':
    condition.includes('9枚以上')&&condition.includes('手札')?'自分が8枚、相手が9枚なら相手の手札だけで条件を満たせる。手札を捨てさせる前に確認する。':
    condition.includes('このターン')?'条件に数える動きを同じターンにまとめる。前のターンの分は持ち越せない。':
    condition.includes('相手の墓地')?'相手の墓地を山札に戻す前に、条件を満たしているかを確認する。':
    condition.includes('自分の墓地')?'墓地に必要な札を置く。条件ぎりぎりなら、墓地から手札に戻すのはこのカードを使った後にする。':
    condition.includes('マナゾーン')?'マナに置く1枚で条件がそろうか確認。マナから手札に戻す効果を使う前に数える。':
    condition.includes('手札')?'手札が増える効果を先に使う。必要な枚数に届いたら、ほかの手札を使う前に確認する。':
    condition.includes('シールド')?'シールドの枚数が変わる前後で、条件を満たせるのがどちらかを確認する。':
    requirement.includes('場')&&!/自分|相手/.test(requirement)?'双方の場を確認。相手のカードで条件を満たせるなら、そのカードを除去する前に使う。':
    '条件を満たすために場に残す札を決める。進化や破壊で場の枚数が減る前に使えるかを見る。';
  const caution=gear?'省けるのはジェネレートの支払い。クロスする分は別に確保する。':
    /進化/.test(face.typeText)?'コストを支払わずに召喚する場合も、進化元の条件は満たす必要がある。':
    'G・ゼロで支払いを省いても、カードに書かれたコストは'+face.cost+'のまま。コストを参照する効果に注意する。';
  return {name:'G・ゼロ',brief:'G・ゼロの条件は「'+requirement+'」。条件がそろえば、コストを支払わずに'+verb+'。',
    condition:requirement+'。条件を満たすとコストを支払わずに'+verb+'。',prepare,caution,
    play:spell?'唱えた後にも手札から動けるよう、残ったマナで使う札を決めてから唱える。':
      gear?'装備先が決まっていれば、このターンにクロスまで進めるかを確認する。':
      '召喚後に残るマナと手札を比べ、もう1体出すか、相手の反撃を防ぐ札を使うか決める。'};
}

// A short checklist, not a copy of the whole ability or a ruling.
function zeroSetup(condition){
  const s=condition.replaceAll('バトルゾーン','場');
  if(s==='場に5文明すべてのカードがそろっていれば')return '双方の場を合わせて光・水・闇・火・自然の5文明';
  if(s==='自分のマナゾーンにすべての文明が揃っていれば')return '自分のマナに光・水・闇・火・自然の5文明';
  if(/^自分のクリーチャーが4体以上あり、自分の《弾丸超邪[^》]+》がなければ$/.test(s))return '自分の場にクリーチャー4体以上。自分の同名クリーチャーは場にいないこと';
  if(/^自分の墓地にクリーチャーが6体以上あり、自分の《百万超邪[^》]+》が場になければ$/.test(s))return '自分の墓地にクリーチャー6体以上。自分の場に同名クリーチャーがいないこと';
  if(/^このターン、カードを6枚以上引いていて、自分の《天災超邪[^》]+》が場になければ$/.test(s))return 'このターンの自分のドローが6枚以上。自分の場に同名クリーチャーがいないこと';
  if(/^場に自分のサムライが5枚以上あり、自分の《ボルメテウス・剣誠[^》]+》が1体もなければ$/.test(s))return 'サムライを自分の場に5枚以上。自分の場に同名クリーチャーがいないこと';
  if(/^自分のシールドが1枚もなく、場に自分の《光姫聖霊[^》]+》が1体もなければ$/.test(s))return '自分のシールドが0枚で、自分の場に同名クリーチャーがいないこと';
  if(s.includes('《リュウセイ》とあるクリーチャーと《プリン》'))return '名前に「リュウセイ」を含む味方と「プリン」を含む味方を場に用意';
  if(s.endsWith('リンクできる、カードが5枚リンクしている自分のゴッドがあれば'))return '自分の場に5枚でリンクしたゴッドがあり、さらにこのカードをリンクできること';
  if(s.endsWith('相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャーがあれば'))return '場にいる相手クリーチャーのコストが、相手のマナの枚数を超えていること';
  if(/^(9枚以上手札を持つ|手札が9枚以上ある)プレイヤーがいれば$/.test(s))return 'どちらか1人の手札が9枚以上';
  if(s==='自分のマナゾーンに光のカードが2枚以上あり、場に自分のシノビがあれば')return '自分のマナに光のカード2枚以上と、自分の場にシノビ';
  if(s==='相手のシールドが自分のより4つ以上多ければ')return '相手のシールドが自分より4つ以上多いこと';
  if(/ジョーカーズが合計\d+枚/.test(s))return '自分の場とマナを合わせてジョーカーズ'+s.match(/合計(\d+)/)[1]+'枚以上';
  if(s.includes('呪文を唱えて'))return 'このターンに呪文を唱えていること';
  const spells=s.match(/呪文を(\d+)枚以上唱えて/);
  if(spells)return '同じターン中に自分が唱えた呪文が'+spells[1]+'枚以上';
  if(s==='このターン、自分がクリーチャーではないカードを2枚以上実行していれば')return 'このターンに自分が実行したクリーチャー以外のカードが2枚以上';
  if(/^クリーチャーが\d+体/.test(s))return '両方の場に合計'+s.match(/(\d+)体/)[1]+'体以上のクリーチャー';
  return s.replace(/^場に自分の/,'自分の場に').replace(/^場に/,'どちらかの場に').replace(/^どちらかの場に(?=.+が\d+体以上あれば$)/,'双方の場を合わせて')
    .replace(/^自分の(?!場|手札|墓地|マナゾーン)/,'自分の場に').replace('マナゾーン','マナ').replace('場に、','場に')
    .replace(/^自分の場に、/,'自分の場に').replace(/が1体でもあれば$/,'1体以上').replace(/があれば$/,'があること').replace(/あれば$/,'');
}
