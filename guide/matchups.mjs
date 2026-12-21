import {combatGuide} from './combat-guide.mjs';
import {manaExchange,handExchange,forcedChoice} from './effect-guidance.mjs';
import {escapeHTML as e,cardPath} from './assets/shared.js';
import {entry,attack,timing} from './timing.mjs';
import {eventTactics} from './event-tactics.mjs';

// Read individual faces. Only link peers with a shared role and matching timing.
const plans={
  'dm26rp4-022':'相手のシールドを同じターンに2つ以上割るなら、手札に残したい札があるか確認しましょう。先にその札を使っておけば、ブラシの追加効果で捨てる心配がなくなります。',
  'dmr22-l03':'手札に光のコスト5以下の呪文を用意してから革命チェンジ。ファイナル革命で止まるのはコスト7以下の召喚です。相手側は防御呪文や召喚を伴わない出し方を残しましょう。',
  'dmx11-012':'ドラゴンが2枚めくれてもマナにタップして置くので、増えた分は次のターンに使います。2ターン目に唱えて次のターンも1枚置けば、両方当たると5マナ、1枚なら4マナ。両方の動きを用意しましょう。',
  'dmbd10-010':'上の3枚を見たら、まず次のターンに使う文明をマナに確保し、すぐに使う除去や後続を手札へ。相手側は墓地に落ちた再利用先を確認してから墓地対策を使います。',
  'dmbd09-010':[
    '攻撃時に増やしたマナから次のターンに必要な1枚を回収できます。手札に後続があれば、回収せずマナを伸ばす選択もあります。',
    'マナを増やした後で、相手が再利用したいカードを選んで山札に返せます。自分の山札が少なければ、自分の墓地を選ぶ手もあります。'],
  'dmr09-021':'シールドから出てターンを飛ばせば、後続の攻撃も止められます。自分のターンに出すと自分の残りの行動も飛ぶので、先に必要な操作を済ませます。',
  'dm23bd7-003':[
    '相手のターンの終わりに、自分の場が1体なら相手が5体以上で枚数条件を満たします。すでに同名の味方がいる場合は使えません。',
    '最大3体を戻せるため、攻撃を止める相手のブロッカーを先に数えます。相手の登場時能力を使い直されたくない場合は、戻す数を減らしましょう。'],
  'dm03-014':'回収したシールドからはS・トリガーを使えません。次の攻撃を受けられる枚数を先に残し、今のターンに使える手札が何枚必要かで回収数を決めます。',
  'dmx13-018':'無色のコスト8のクリーチャーなら最大軽減で残りは3マナ。呪文と合わせて6マナです。間に別の無色クリーチャーを召喚すると、そちらが軽減の対象になります。',
  'promoy15-053':'火のコスト7のドラゴンなら、最大軽減で呪文と合わせて5マナ。召喚後すぐに攻撃するときは、相手のブロッカーと攻撃時能力を先に確認します。',
  'dm06-110':'2ターン目にマナを1枚増やし、次のターンも1枚置くと4マナです。シールドから唱えた場合は相手の攻撃が続くため、次の攻撃を防ぐ手段も残しましょう。',
  'dmsd17-014':'シールドから手札に加わる時のG・ストライクは相手の次の攻撃を防ぐ手段です。呪文のマナ加速を使うには、別途このカードを唱えます。',
  'dmrp18-km2':'軽減して出すターンは他の味方から先に攻撃します。我我我の攻撃後に上のカードが離れると、攻撃を終えた味方も再び動けます。対策は進化元を減らしておくことです。',
  'dmrp18-km1':'光以外の呪文を止めてからシールドを攻めます。相手の最初の1体はタップして出ますが、2体目のブロッカーや光の防御呪文までは封じられません。',
  'dmbd10-002':'墓地を使う相手には破壊以外の移動先を検討します。マナに送ると相手の次の支払いが増え、手札に戻すと登場時の能力を再利用されるため、次に相手が使えるマナで判断します。',
  'dmr19-s03':'相手のシールドが2つ以上なら、通常のW・ブレイカーで2つ分を置き換え、山札を合計4枚削れます。相手側は水のコマンドを攻撃前に減らすと、連続侵略を防ぎやすくなります。',
  'dm23ex1-003':'例えば両者の場に合計5体いれば、他の補正がない場合は3マナで召喚できます。相手側は小型の展開を絞り、パワー5000を超える後続を確保しましょう。',
  'dm16-007':'守る側は手札の光のブロッカーを2体残すのが理想です。攻める側はシールドを割る前に相手の手札を減らし、2体同時に出る可能性を下げましょう。',
  'dmr21-l02':'攻撃する火または自然のコスト5以上のドラゴンを用意して、交代後に出す多色の味方を残します。守る側はチェンジ元が攻撃する前に動くのが安全です。',
  'dm01-027':'相手の最後の攻撃役を破壊しても、すでに済んだブレイクは戻りません。攻める側は決着に必要な1体を除去されても攻撃を続けられる順番を選びます。'
};
const roles=[
  [/相手の[^。\n]{0,20}(?:クリーチャー|エレメント)[^。\n]{0,32}(?:破壊する|持ち主の墓地に置く)/,'相手の場を減らす','破壊された時の能力がある味方を先に出し、除去されても後続を残します。'],
  [/相手の[^。\n]{0,20}(?:クリーチャー|エレメント)[^。\n]{0,32}持ち主の手札に戻/,'相手を手札に戻す','出た時の能力がある味方を戻されても、出し直せるマナを残します。'],
  [/相手の手札[^。\n]{0,40}(?:捨て|墓地に置)/,'相手の手札を減らす','必要なカードを抱えすぎず、手札補充は相手が手札を減らした後に回します。'],
  [/自分の墓地から[^。\n]{0,45}(?:手札に|出す|戻す)/,'墓地を使う','墓地から移動する前に再利用候補を山札へ戻すと、狙いを外せます。'],
  [/自分の山札の上[^。\n]{0,35}マナゾーンに置/,'マナを伸ばす','増えたマナで大型を出される前に、攻撃役を並べるか手札を減らすかを選びます。'],
  [/(?:^|[、。]|自分は)カードを[0-9]+枚(?:まで)?引(?:く。|いてもよい|き、)/m,'手札を引き直す・増やす','相手がドローにマナを使った直後は、次のターンに向けて場の主導権を取りやすいタイミングです。'],
  [/^.{0,4}侵略[ :［\[-]/m,'侵略','侵略できる攻撃役をメインステップで取り除きます。攻撃が始まってからでは入れ替わる可能性があります。'],
  [/^革命チェンジ/m,'革命チェンジ','チェンジ元の文明・種族・コストを見て、条件を満たす攻撃役を優先して止めます。'],
  [/^ブロッカー/m,'ブロック','本命の攻撃の前にタップさせるか、小型の攻撃を先に通してブロックの判断を迫ります。'],
  [/^スピードアタッカー/m,'即時攻撃','場が空でも手札からすぐに攻められるので、ブロッカーを残してターンを渡します。'],
  [/^スレイヤー/m,'スレイヤー','パワー勝負を避け、バトルをせずに場から離す効果を優先します。'],
  [/^マッハファイター/m,'登場直後のバトル','アンタップ中でも狙われるため、守りたい小型は一度に出しすぎないようにします。']
];
function classify(face){
  const text=face.abilityText.normalize('NFKC').replace(/\([^()]*\)/g,'').replace(/^[■\s]+/gm,'');
  const combat=combatGuide(face);
  if(combat?.counter)return {role:[null,'攻撃先と条件',combat.counter],text};
  const move=manaExchange(text);
  if(move){
    const label=move.delta?'マナを増やして一部を'+move.dest+'に移す':move.optional?'マナを増やすか回収するかを選ぶ':'マナから'+move.dest+'へ移す';
    const counter=move.dest==='手札'?'相手がマナから手札に戻した札に注目。残ったマナで今使えるか、次のターンまでかかるかを見ます。':
      move.dest==='墓地'?'マナから墓地に置いた札が次の展開に使われるかを見て、墓地対策のタイミングを決めます。':
      move.delta?'相手がマナを増やした後に残る文明と、起きているマナを確認します。':'入れ替え後に相手がそろえた文明から、次に使える札を絞ります。';
    return {role:[null,label,counter],text};
  }
  if(forcedChoice(text))return {role:[null,'相手が選ぶ破壊','こちらが破壊する1体を選ぶときは、次のターンに必要な味方を残し、役目を終えた1体を選びます。'],text};
  if(handExchange(text))return {role:[null,'手札の入れ替え','捨てたカードにも注目します。墓地から使える札なら、手札が減っても次の攻めに備えましょう。'],text};
  const role=roles.find(([pattern,label])=>pattern.test(text)&&!(label==='手札を引き直す・増やす'&&/相手[はが]、?カードを/.test(text)));
  return {role,text};
}
function response(f,tags){
  if(tags.includes('S・トリガー'))return 'シールドから使われた後も動けるよう、重要な攻撃役を出す前に攻撃順を決めます。';
  if(/進化/.test(f.typeText)&&!f.typeText.includes('S-MAX'))return '相手が進化元をそろえる前に、条件に合うカードの数を減らしましょう。';
  if(f.typeText==='呪文'&&f.cost>0)return 'コスト'+f.cost+'を払えるマナが相手にそろう前に、使われた後の立て直しに必要な札を1枚確保します。';
  if(f.typeText==='クリーチャー'&&Number(f.powerText)>0){
    const t=f.abilityText.replaceAll('とき','時');
    if(attack.test(t))return '攻撃時の能力を止めたいなら、攻撃を宣言される前に動きます。ブロックしても、すでに発動した能力は止まりません。';
    if(/このクリーチャーが破壊された時/.test(t))return '相打ちでも破壊時の能力を使われます。手札へ戻せるなら、相手がもう一度出すのに必要なマナと比べて選びます。';
    if(entry.test(t))return '登場時の効果は倒しても取り消せません。手札に戻すと出し直されるので、次の相手ターンのマナも確認します。';
    return '';
  }
  return '';
}
export function buildMatchups(cards,details,tagsFor,eligible){
  const pool=new Map(),index=new Map();
  for(const c of cards){
    const faces=details.get(c.id).faces;
    const items=faces.map(f=>{
      const {role,text}=classify(f),tags=tagsFor(f);
      const triggers=timing(text.replaceAll('とき','時'));
      // A reactive creature is not interchangeable with a simple entry effect.
      const reactive=/」で始まる能力|相手のターン中|相手が[^。\n]{0,40}(?:出した|出す|唱えた)時|かわりに勝つ/.test(text);
      const trigger=tags.includes('S・トリガー');
      const simple=!reactive&&!eventTactics[c.id]&&!/^ウェーブストライカー/m.test(text)&&faces.length===1&&!/S・トリガー・プラス|ステイ・バースト/.test(text)&&['クリーチャー','呪文'].includes(f.typeText)&&(!eligible||eligible.has(c.id));
      const guard=combatGuide(f)?.key??/攻撃(?:することが)?できない/.test(text);
      const cost=/手札[^。\n]{0,14}捨て/.test(text);
      const keys=simple&&role?.[0]&&f.cost>0&&f.cost<20?[[f.typeText,f.civilizationText,triggers,trigger,guard,cost,role[1]].join('|')]:[];
      const item={f,c,role,tags,keys};
      for(const k of keys){
        if(!pool.has(k))pool.set(k,[]);
        pool.get(k).push(item);
      }
      return item;
    });
    index.set(c.id,items);
  }
  return (id,i,excluded)=>{
    const {c,f,role,tags,keys}=index.get(id)[i];
    const plan=plans[id];
    const counter=(Array.isArray(plan)?plan[i]:plan)||role?.[2]||response(f,tags);
    let trade='';
    if(Number.isInteger(f.cost)&&f.cost<30)for(const k of keys){
      const candidate=pool.get(k)?.find(x=>x.c!==c&&!excluded.includes(x.c.id)&&Math.abs(x.f.cost-f.cost)<=1&&
        (x.f.cost!==f.cost||x.f.powerText&&f.powerText&&x.f.powerText!==f.powerText||x.tags.some(t=>!tags.includes(t))));
      if(!candidate)continue;
      const diff=candidate.f.cost-f.cost;
      const why='「'+role[1]+'」という役割';
      const compare=diff?'候補のコストは'+candidate.f.cost+'で、1'+(diff>0?'重く':'軽く')+'なります。':
        candidate.f.powerText!==f.powerText&&f.powerText&&candidate.f.powerText?'同じコストでパワー表記は'+f.powerText+'から'+candidate.f.powerText+'に変わります。':'候補は同じコストで、'+candidate.tags.filter(t=>!tags.includes(t)).join('・')+'も持っています。';
      trade='<h4>入れ替え候補</h4><p><a href="'+cardPath(candidate.c.id)+'">'+e(candidate.c.name)+'</a>'+e(why+'が共通です。'+compare+'使える条件と対象の違いを比べましょう。')+'</p>';
      break;
    }
    return (counter?'<h4>攻防のポイント</h4><p>'+e(counter)+'</p>':'')+trade;
  };
}
