// Only count consecutive instructions on the same face. These are local
// balances, not the total change across a turn (or even a whole spell).
export function manaExchange(text){
  const t=text.replace(/[ \t]/g,'');
  const m=t.match(/自分の山札の上から([1-9])枚目?を、?(タップして)?(?:自分の)?マナゾーンに置(?:く。|き、|いてもよい。)(?:その後|そうしたら|そうした場合)、(?:([^。、\n]{1,24})を([1-9])(?:枚|体)(まで)?、?自分のマナゾーンから|自分のマナゾーンから([1-9])枚、)(?:好きな順序で)?(?:自分の)?(手札|墓地|山札の(?:一番)?[上下]|超次元ゾーン|このクリーチャーの下)に(戻す|戻してもよい|加えてもよい|置く|置いてもよい)/);
  if(!m||/上から[2-9]枚目/.test(m[0]))return null;
  const added=+m[1],removed=Number(m[4]||m[6]),dest=m[7],optional=!!m[5]||m[8].endsWith('もよい');
  const delta=added-removed;
  if(delta<0)return null;
  const target=m[3]&&m[3]!=='カード'?m[3]:'カード';
  const unit=m[0].includes('を'+removed+'体')?'体':'枚';
  const balance=delta?'マナは差し引き'+delta+'枚増える。':'マナの枚数は元に戻る。';
  const step=added+'枚を'+(m[2]?'タップして':'')+'マナに置き、'+target+'を'+removed+unit+dest+'へ移すと、'+balance;
  const role=dest==='手札'?(optional?'マナを伸ばすか手札に戻すかを選ぶ':delta?'マナを増やしながら手札を補う':'マナのカードを手札に取り戻す'):
    dest==='墓地'?'マナのカードを墓地で活用する':dest.endsWith('上')?'次に引くカードをマナから選ぶ':dest.endsWith('下')?'マナに残すカードを選び直す':'マナのカードを'+dest+'へ移す';
  const prepare=dest==='手札'?'後で回収できる'+target+'なら、序盤のマナに置く選択もある。':
    dest==='墓地'?'後で墓地から使いたいカードをマナに置き、先に支払いに使う。':'次に手札から使うカードの文明を見て、マナに残すカードを決める。';
  const late=optional?'マナを'+added+'枚増やすだけで次の切り札に届くなら、'+dest+'へ移さずに残す手もある。':
    dest.endsWith('上')?'次のドローで取りたいカードを一番上へ。山札を混ぜる効果は先に済ませる。':
    dest.endsWith('下')?'山札の下に送ったカードはすぐには引けない。残り少ない切り札を戻す前に、別の回収手段があるか見る。':
    dest==='手札'?'今使えるカードを回収するなら、支払いに使えるマナと必要な文明が残るかを先に確認する。':'移す前にマナの文明を確認。使い終えたカードを選べば、残りのマナで後続を出しやすい。';
  const caution=m[2]?'増やした分はタップ状態。起きているマナを移すと、このターンに払える分が減る。':
    '同じ枚数のマナでも使える文明は変わる。必要な文明が1枚だけなら、移す前に支払いを済ませる。';
  return {dest,delta,optional,plan:[role,prepare,step,late,caution]};
}

export function handExchange(t){
  if(/相手(?:は|が|も)、?カードを|各プレイヤー|お互い/.test(t))return null;
  const m=t.match(/(?:^|[、。]|自分は)カードを([1-9])枚引き、(?:その後、)?(?:自分の)?手札を([1-9])枚捨てる/m);
  if(!m)return null;
  const drawn=Number(m[1]),discarded=Number(m[2]),net=drawn-discarded;
  return [net>0?'手札を補いながら次の一手を選ぶ':'手札を入れ替えて必要な札を探す',
    '先に次のターンに必要な文明を決めておく。引いた後でマナに置く札と捨てる札を取り違えない。',
    drawn+'枚引いた後、元の手札も含めて'+discarded+'枚捨てる。'+(net?'この処理だけで手札は'+Math.abs(net)+'枚'+(net>0?'増える。':'減る。'):'この処理だけでは手札の枚数は変わらない。'),
    '引いた札をすぐ使えるなら、今の攻めに必要な札を優先。使えなければ次の攻撃をしのぐ札を残す。',
    '捨てても山札には戻らない。残り'+(drawn+1)+'枚から'+drawn+'枚引くと残り1枚になり、次の通常ドローで山札が尽きる。'];
}

export function forcedChoice(t){
  const m=t.match(/相手は、?(?:自分自身|自身)の(アンタップしている|タップされていない|タップしている|タップされている)?クリーチャーを1体選び、破壊する/);
  if(!m)return null;
  const filter=m[1]?(m[1]==='アンタップしている'||m[1]==='タップされていない'?'アンタップ中の':'タップ中の'):'';
  return ['相手に'+filter+'1体を破壊させる',
    '相手が小型を並べる前なら、こちらが倒したい1体だけに絞りやすい。',
    filter?'相手の場で'+filter+'クリーチャーだけを数える。ほかに選べる1体がいると本命を残される。':'先に小型をバトルで倒しておけば、残った大型を相手に選ばせやすい。',
    'ブロッカーを取り除きたいなら、相手が別の1体を選んでも最後の攻撃が通るか確認する。',
    '破壊されると能力が働く相手がいると、そちらを選ばれて逆に後続を出されることがある。'];
}

// Keep matchups grounded in the opponent's printed ability. Do not treat
// keywords granted to a different creature as this card's own ability.
export function brandResponse(f,t,tags){
  const p=Number(f.powerText);
  if(!(p>0&&p<=6000))return '';
  const range='基本パワー'+p+'は登場時の破壊範囲（6000以下）です。';
  if(tags.includes('ジャストダイバー'))return 'ジャストダイバーで選ばれない間は、相手が手札を捨ててもこの1体は選べません。効果が切れる前に攻めましょう。';
  if(/選ばれない|選べない|破壊されない|離れない|とどまる/.test(t))return '';
  if(tags.includes('EXライフ'))return range+'EXライフのシールドが残っていれば、破壊の代わりにそのシールドを使えます。残りの守りも数えましょう。';
  if(tags.includes('スター進化'))return range+'スター進化なら、一番上が離れた後に何が残るかを先に確認します。';
  if(/このクリーチャーが破壊される時、(?:墓地に置く)?かわりに/.test(t))return range+'破壊を置き換える条件を確認してから、同じ範囲に入る味方をもう1体出すか決めます。';
  if(/このクリーチャーが破壊された時/.test(t))return range+'破壊時の能力を使えるよう、必要な札を先に用意してから場に出します。';
  if(tags.includes('ブロッカー'))return range+'相手は手札を1枚捨てれば、この守りを崩してからすぐ攻撃できます。シールドから使える受け札も残しましょう。';
  if(tags.includes('スピードアタッカー')||tags.includes('マッハファイター'))return range+'返しに破壊される前に、出したターンの攻撃で何を取れるか考えます。';
  if(/^パワーアタッカー\+|攻撃中、このクリーチャーのパワー|バトル中、このクリーチャーのパワー/m.test(t))return range+'攻撃中やバトル中だけの強化は、相手が通常召喚した直後の破壊を防げません。';
  if(/このクリーチャーが攻撃する時/.test(t))return range+'攻撃前に失うと能力を使えません。今のターンに攻撃できないなら、相手の手札と次の召喚に使えるマナを見て出すか決めます。';
  if(/このクリーチャー(?:が(?:バトルゾーンに)?出た|をバトルゾーンに出した)時/.test(t))return range+'倒されても登場時に得た分は残ります。先にこちらの能力を使い、次の攻撃役は手札に温存する手があります。';
  if(/このクリーチャーのパワー[はをが]/.test(t))return (p===6000?'基本値がちょうど6000なので':'基本値'+p+'から'+(6000-p)+'上げても6000なので')+'、まだ破壊の範囲内です。相手のターンにも6000を超えているか確認します。';
  return range+'相手が捨てる手札1枚につき1体が狙われます。もう1体並べる前に、相手が登場後に残せる手札を数えましょう。';
}

export function blockResponse(f,t,tags,blockPower){
  const p=Number(f.powerText);
  if(!(p>0&&blockPower>0)||/攻撃できない|攻撃することができない|スレイヤー/.test(t))return '';
  if(/^このクリーチャーは、?ブロックされない。/m.test(t))return 'ブロックをすり抜けても、相手のシールドにカードが置かれると、こちらをタップされることがあります。通したい攻撃を先にしましょう。';
  if(/ブロックされない/.test(t))return '';
  const bonus=Number(t.match(/^パワーアタッカー\+(\d+)/m)?.[1]||0);
  const power=p+bonus;
  const timing=bonus?'攻撃中は'+p+'＋'+bonus+'で'+power:'基本パワーは'+p;
  const result=power>blockPower?'上回りますが、相手が「離れない」を選んでいれば、バトルに勝っても場に残ります。':
    power===blockPower?'同じです。相手が場を離れない間は、相打ちを狙ってもこちらだけを失うおそれがあります。':
    '届きません。タップして出るので、シールドにカードが置かれて起きる前が攻めどきです。';
  return timing+'。ほかの補正がなければ、相手の'+blockPower+(power>blockPower?'を':power===blockPower?'と':'に')+result;
}
