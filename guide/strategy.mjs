import {shieldGuide,shieldDecisions} from './shield-tactics.mjs';
import {combatGuide} from './combat-guide.mjs';
import {manaExchange} from './effect-guidance.mjs';
import {featuredPairs} from './playbook.mjs';
import {drawTactics} from './draw-tactics.mjs';
import {eventTactics} from './event-tactics.mjs';
import {twinTactics} from './twin-tactics.mjs';
import {attack,change,ddd,destroyed,entry,evolved,summoned,timing} from './timing.mjs';
// Static strategy examples use only this printing's face, never the simulation flags.
// Suggested partners are not tournament results. Keep observed pairs in their own sections.
import {cardPath,escapeHTML as e} from './assets/shared.js';

const early={光:'dmr09-076',水:'dmr09-084',闇:'dmr09-092',火:'dmr09-100',自然:'dmr09-108'};
const holes={光:'dm36-077',水:'dm36-085',闇:'dm36-093',火:'dm36-101',自然:'dm36-109'};
const tribes={'ビートジョッキー':'dmrp01-084','メタリカ':'dmsd02-011','ムートピア':'dmrp01-070','マフィ・ギャング':'dmrp01-077','グランセクト':'dmrp01-092'};
const ordinary=/^(?:クリーチャー|NEOクリーチャー|G-NEOクリーチャー|ドリーム・クリーチャー|エグザイル・クリーチャー)$/;

const cellPartners={
  'dmrp20-km3':['dmrp20-km4','闘気'],'dmrp20-km4':['dmrp20-km5','権威'],'dmrp20-km5':['dmrp20-km3','思想'],
  'dmex18-011':['dmex18-012'],'dmex18-012':['dmex18-011']
};
function partner(face,text,tags,id){
  const {typeText:type,cost,civilizations:colors,race}=face;
  const color=colors[0];
  const creature=ordinary.test(type);
  if(face.name==='13番目の計画')return [null,'初動を補う45枚構築','追加する5枚を、たとえば序盤に使う札2枚、必要な札を探す手段2枚、対策札1枚に分け、40枚の時と初手を比べます。'];
  if(type==='キング・セル'&&cellPartners[id]){
    const [other,third]=cellPartners[id];
    return [other,'足りないセルを探す','と組み合わせます。'+(third?'残る1種は《新世界王の'+third+'》です。':'この2種類で《新世界秩序》の組が完成します。')+'手札にそろえる必要はなく、先にマナに置いた分も数えます。'];
  }
  if(face.name==='新世界秩序')return ['dm06-110','マナを伸ばしてドラゴンを出す','でマナを伸ばします。ドラゴンがマナに落ちたら、後でこの呪文から出せる候補として数えましょう。'];
  if(face.name==='Volzeos-Balamord')return [null,'G・ストライクで反撃を防ぐ','決着しなかった時も、場に残ればG・ストライクの使用に合わせてマナを伸ばし、相手の攻撃役をタップする機会があります。'];
  const keyword=k=>tags.includes(k);
  if(creature&&cost>=100)return ['dmr05-110','高コストのクリーチャーを集めた構築','山札の上4枚にあれば、コスト7以上のクリーチャーとして手札に加えられます。引いた後にどう場に出すか、支払いを軽くする条件や別の出し方も確認します。'];
  if(type.includes('GRクリーチャー'))return ['dmsd08-020','超GRを使うデッキ','3マナでGR召喚しながらマナを伸ばします。超GRのほかのカードにもマナ枚数を条件とする能力があれば、次のGR召喚の準備ができます。'];
  if(type.includes('サイキック')){
    if(type==='サイキック・クリーチャー'&&cost>0&&cost<=7&&holes[color])
      return [holes[color],'超次元デッキ',color+'のコスト7以下を出す選択肢に、コスト'+cost+'のこの面が入ります。超次元ゾーンに用意し、呪文の効果も生かせる場面で呼び出します。'];
    return [null,'超次元デッキ','呼び出す側が指定する文明・カードの種類・コストを、出したい面と照合します。覚醒後の面を使いたいときは、変化の条件を満たす味方も一緒に選びます。'];
  }
  if(type.includes('ドラグハート')){
    if(/ウエポン|フォートレス/.test(type)&&cost>0&&(cost<=2||cost<=4&&colors.includes('火')))
      return ['dmr13-031','ドラグナーを使うデッキ','登場時にこのコスト'+cost+'の面を超次元ゾーンから出す組み合わせです。龍解する前に装備や場の効果を生かす順番を考えます。'];
    return [null,'ドラグナーを使うデッキ','先に出せる面の文明とコストに合うドラグナーを選びます。変化後の能力を使う前に、龍解のための攻撃役やマナを確保します。'];
  }
  if(/デュエルメイト|デュエリスト/.test(type))return [null,'デュエルメイトの構築','対応する名前を組み合わせ、必要なカードを使う順に並べて考えます。同時にそろえたい仲間と、単独でも使える札を分けて準備しましょう。'];
  if(/禁断|零龍|キング・セル|キング・クリーチャー|ディメンジョン|ルール・プラス|土地|Mono Artifact/.test(type))
    return [null,'専用の構築','この面の役割は通常のマナカーブと分けて考えます。準備に使うカードを先に決め、条件がそろうまで相手の攻撃を受ける防御枠を残しましょう。'];
  if(type.includes('オーラ'))return ['dmsd08-020','オーラを重ねるデッキ','GR召喚で先に装着先を増やしておくと、攻撃役を強化するか、別のGRクリーチャーに戦力を分散するかを選べます。'];
  if(id==='dm03-035')return ['dm06-110','シールドで受けるデッキ','フェアリー・ライフでマナを増やしておくと、マナからシールドに移した後の落ち込みを補えます。マナにあるS・トリガーを優先して戻しましょう。'];
  if(type==='呪文'){
    if(keyword('S・トリガー')&&id!=='dm03-035')
      return ['dm03-035','シールドで受けるデッキ','序盤にマナへ置いたこの呪文をシールドに移す組み合わせです。戻した後はマナが1枚減ります。次に必要な文明は残しましょう。'];
    if(/自分の墓地/.test(text))return ['dmr22-053','墓地を使う呪文デッキ','先に3枚引いて2枚捨てると、手札を整えながら墓地に必要な札を置けます。回収したいカードと墓地に残すカードを分けて選びます。'];
    if(/自分の山札の上/.test(text)&&id!=='dmr05-086')
      return ['dmr05-086','山札の上を整えるデッキ','手札から2枚を選んで山札の上に戻し、この呪文で使う順番を準備します。途中で山札をシャッフルする効果がある場合は、先に済ませましょう。'];
    if(cost>=6)return ['dm08-043','大型呪文を使うデッキ','4マナの時点で1枚引きつつマナを伸ばすと、次のマナチャージで6マナが目安です。'+(cost===6?'この呪文を通常の支払いで狙えます。':'コスト'+cost+'までの間を守る札も残します。')];
    if(id!=='dm02-039')return ['dm02-039','必要な呪文を探す構築','山札に残っていれば、この呪文を直接探せます。'+(cost>0?'同じターンに両方を通常のコストで唱える目安は合計'+(cost+3)+'マナです。':'使うための条件を整えてから探しましょう。')];
  }
  if(creature&&colors.includes('火')&&cost>=1&&cost<=2&&!/進化|召喚できない/.test(text))
    return ['dmrp18-km2','火の速攻デッキ','このカードを召喚してから、その上に我我我をスター進化させます。火の仲間を召喚したターンなので、軽減を両方使えば合計'+(cost+2)+'マナが目安です。先にほかの味方で攻撃しておけば、我我我が離れた時にもう一度攻められます。'];
  if(creature&&keyword('ブロッカー')&&/^このクリーチャーは、?(?:相手プレイヤーを)?攻撃(?:できない|することができない)。?$/m.test(text)&&cost<5)
    return ['dm26-006','守りから攻撃に転じるデッキ','ブロッカーを複数並べた後、この呪文で相手プレイヤーに攻撃できるようにします。攻撃に回した分だけ、返しのターンにブロックできる数が減ります。'];
  if(creature&&!face.abilityText.trim())return ['dmr07-042','能力のないクリーチャーを並べる構築','先に1マナのアクア・ティーチャーを出すと、このカードを召喚したときに1枚引けます。召喚を伴わずに出す場合は引けません。'];
  if(creature&&keyword('ブロッカー')&&colors.includes('光')&&cost>=5&&!/召喚.*でしか|召喚以外|出すことができない/.test(text))
    return ['dm16-007','光のブロッカーデッキ','手札から同時に出せるのは進化ではない光のブロッカーが最大2体。もう1体も手札に残すと、1枚の呪文で守れる範囲が広がります。'];
  if(creature&&destroyed.test(text)&&id!=='dmrp09-s06')
    return ['dmrp09-s06','味方の破壊を生かすデッキ','ゼオスの攻撃時に破壊する味方として選ぶと、相手の除去を待たずに破壊時の能力を使えます。墓地に置く前に破壊を置き換える効果がないか確認します。'];
  if(creature&&colors.length===1&&attack.test(text)&&cost>=2&&!/攻撃できない|攻撃することができない|スピードアタッカー|出たターン/.test(text))
    return ['dm29-017','攻撃時の能力で攻めるデッキ','1マナの呪文で次の召喚を1軽くしてスピードアタッカーを付けると、通常は合計'+cost+'マナで召喚したターンから攻撃時の能力を狙えます。火の支払いも確保します。'];
  if(creature&&colors.length<=2&&cost>=4&&race?.includes('ドラゴン'))
    return ['dm06-062','ドラゴンデッキ','先にコッコ・ルピアを残せば、コスト'+cost+'のドラゴンを召喚する支払いは、ほかの補正がなければ'+(cost-2)+'マナが目安です。先に除去された場合のマナも見積もります。'];
  if(creature&&colors.length<=2&&cost>=3){
    const tribe=race?.split('/').find(t=>tribes[t]);
    if(tribe)return [tribes[tribe],tribe+'デッキ','同じ種族を続けて召喚するほど軽減が生きます。このカードはほかの補正がなければ'+(cost-1)+'マナが目安です。余るマナで次に出す仲間を選びます。'];
  }
  if(creature&&cost>=7)return ['dmr05-110','高コストのクリーチャーを集めた構築','上から4枚にこのコスト'+cost+'のカードがあれば手札に加えられます。ほかにも7以上を厚くしつつ、序盤のマナ加速は減らしすぎないようにします。'];
  if(creature&&colors.length>1)return ['dm11-055','多色クリーチャーを使うデッキ','先に2マナで多色のこのカードを探せます。マナには'+colors.join('・')+'をそろえ、手札に加えた後にすぐ使えるか考えます。'];
  if(creature&&cost>=4&&early[color])return [early[color],color+'のクリーチャー中心の構築','先に2マナの軽減役を出します。このカードをそのターン最初の'+color+'のクリーチャーとして召喚すると、ほかの補正がなければ'+(cost-1)+'マナで出せます。'];
  if(creature&&face.civilizationText==='無色'&&cost>0)return ['dmr08-055','無色のカードを使うデッキ','マナに置いたこのカードを回収できるので、序盤はマナとして使い、後で手札に戻す選択を残せます。'];
  if(creature&&colors.includes('自然'))return ['dmr14-019','自然のクリーチャー中心の構築','山札の上5枚から自然のクリーチャーを1体探します。序盤にこのカードを用意したいなら、ほかにも同じ役割の候補を増やしておきましょう。'];
  if(creature&&cost<=3&&id!=='dm04-024')return ['dm04-024','小型を並べるデッキ','後半に引いたこのカードを手札の補充につなげます。ミスト・リエスを先に置いてから味方を出すのがポイントです。'];
  if(type==='S-MAX進化クリーチャー')return ['dm36-070','進化元なしで切り札を用意','で山札の上から6枚を見て、このカードがあれば手札に加えられます。進化元は不要なので、すでに手札にある場合は先に守りを固める仲間を探せます。'];
  if(type.includes('進化')&&type.includes('クリーチャー'))return ['dm36-070','進化先と進化元をそろえる構築','上から6枚の中にあれば、進化先のこのカードを手札に加えられます。すでに手札にあるなら、条件に合う進化元のクリーチャーを探す手もあります。'];
  if(type.includes('クリーチャー')&&!type.includes('タマシード'))return ['dm01-110','必要な戦力を山札から探す構築','3マナで山札からこのクリーチャーを探し、残ったマナと手札を確認します。次のターンに使うなら、相手に見せた後の対策も想定しましょう。'];
  return ['dm01-022',type+'を軸にした構築','種類を問わず山札から1枚探せるので、このカードと組み合わせる札のうち、手札に足りない方を選べます。相手に見せずに準備できます。'];
}


// A caution is independent of the short play tip. Check restrictions before
// using a numerical example, and never use a different face's power or cost.
function caution(face,text,tags){
  if(face.name==='地封龍 ギャイア')return '能力の書き出しを確認しましょう。《ウマキン☆プロジェクト》のように別の言葉から始まる能力は、登場時に使えてもギャイアでマナに送れません。';
  if(face.name==='ア:ニーオ:マクア')return '相手が対象のクリーチャーを出そうとしたら、マナに送るかを選べます。各ターンに一度なので、小型を通して本命に備える手もあります。';
  if(face.name==='黒豆だんしゃく')return '相手のクリーチャーがいったん場に出てからマナへ送ります。相手の登場時能力はすでにトリガーしているため、マナへ送っても止まりません。';
  if(change.test(text)&&/^ファイナル革命/m.test(text))return 'ファイナル革命を使いたいなら、革命チェンジで出します。同じターンにほかのファイナル革命を使っていたら、同名の2枚目でも使えません。';
  if(change.test(text))return '革命チェンジで出すことが条件です。手札から通常召喚した場合、この能力は使えません。攻撃できるチェンジ元を残しましょう。';
  if(ddd.test(text))return 'D・D・Dで出た時の効果は、通常召喚では使えません。ほかに「出た時」の能力があれば、そちらは条件を別に確認します。';
  if(evolved.test(text)&&text.includes('または進化元になる時'))return '進化元なしで出しただけでは、この能力は使えません。先にこのカードを出しておき、次に別のクリーチャーを上に重ねて進化元にする手もあります。';
  if(evolved.test(text)&&text.includes('またはタップした時'))return '進化元なしで出した場合、登場時にはこの能力を使えません。その後、このクリーチャーがタップした時には使えます。';
  if(face.name==='13番目の計画')return '増やす5枚はゲーム前に決めます。相手を見てから対策札を後付けする枠ではありません。';
  if(face.name==='サファイア・ミスティ')return '場に12枚、マナに27枚なら合計39枚です。場からマナに1枚移すだけでは合計は増えません。';
  if(face.name==='Volzeos-Balamord')return 'ブロックされないのは出たターン中です。シールドをすべて割っても、勝つには次の攻撃が必要です。';
  if(face.name==='新世界秩序')return 'ドラゴンでない自分のクリーチャーも手札に戻ります。戻す前の味方をそのまま攻撃の人数に数えないようにします。';
  if(face.typeText==='キング・セル'&&text.includes('アンタップする'))return '自身をアンタップする条件は手札からマナに置くことです。山札から直接マナに置く時と区別しましょう。';
  const {typeText:type,cost,powerText}=face;
  if(type==='S-MAX進化クリーチャー')return '自分のS-MAX進化クリーチャーが2体以上になったら、1体を残してほかは手札に戻します。次の1体を出す前に、どちらを場に残すか決めましょう。';
  if(type.includes('GRクリーチャー'))return '超GRの順番は選べません。特定の1枚が出なくても、残りのマナで守りを用意できる段階でGR召喚しましょう。';
  if(/サイキック|ドラグハート/.test(type))return 'メインデッキで引きたいのは、この面にたどり着くための札です。先に呼び出す手段を確保し、別の面に変わった後にも同じ能力を使えるとは限らない点に注意しましょう。';
  if(/デュエルメイト|デュエリスト|禁断|零龍|キング・|ディメンジョン|ルール・プラス|土地|Mono Artifact/.test(type))
    return '対戦形式で使えるか、準備に必要なカードがそろっているかを先に確認します。通常の40枚に含める札と、開始時に別の場所に置く札を分けましょう。';
  if(/^このクリーチャーは、?相手プレイヤーを攻撃(?:できない|することができない)。?$/m.test(text))return '相手プレイヤーには攻撃できません。シールドを割る役と、とどめを刺す役を別に確保します。';
  if(/^このクリーチャーは、?攻撃(?:できない|することができない)。?$/m.test(text))return '攻撃役の数には含めずに打点を計算します。守りが不要になったら、タップして使う能力の支払いや条件に合う進化元に回せます。';
  if(/可能なら毎ターン攻撃|毎ターン攻撃しなければ/.test(text))return '攻撃できるターンに待ち続けることはできません。先にブロッカーをタップするか、攻撃後に残す守りを用意しましょう。';
  if(/^ステイ・バースト/m.test(text))return '呪文面を使うには本体をタップして手札も1枚捨てます。後で攻撃に使いたいなら、攻撃に入る前にどちらを優先するか決めます。';
  if(/^革命チェンジ/m.test(text))return '攻撃役を手札へ戻せなければ、予定した入れ替えができません。戻す味方の上や下にあるカードも含め、場から失うものを確かめましょう。';
  if(summoned.test(text))return '召喚が条件の能力は、単に「出す」効果では使えません。早く出す手段を選ぶときは、召喚するという指定があるか確認します。';
  if(/墓地進化/.test(text))return '墓地の進化元を先に手札へ回収すると、出す条件が崩れます。墓地に残すカードを決めた後で、ほかの墓地利用を進めましょう。';
  if(/進化/.test(type)&&!/S-MAX|超無限/.test(type))return 'このカードのコストだけを確保しても、進化元がなければ動けません。条件を満たすカードを先に準備し、進化させずに使う予定の戦力と分けます。';
  if(/自分の手札をすべて捨て/.test(text))return '手札をまとめて失う前に、そのターンに使える札を先に使います。手札から次の相手ターンに使う予定の防御札も失わないか確認しましょう。';
  if(/相手は自身の|相手は自分自身の/.test(text)&&/相手は(?:自身|自分自身)の[^。]{0,36}選/.test(text))return '相手が選ぶ処理は、こちらが一番対処したい札を残される前提で考えます。先に候補を減らせると結果を絞り込めます。';
  if(destroyed.test(text))return '手札やマナに直接戻されると、破壊された時の能力は使えません。相手の除去の種類を見て、自分で破壊する手段を残します。';
  if(/自分のシールドを[^。]{0,16}(?:手札に加え|墓地に置)/.test(text))return '自分のシールドを減らした後に何回攻撃を受けられるか計算します。残り1つを使う前には、次の攻撃を止める手段が必要です。';
  if(/自分の山札の上から(\d+)枚を墓地に置/.test(text)){
    const n=text.match(/自分の山札の上から(\d+)枚を墓地に置/)[1];
    return '山札から'+n+'枚を墓地に置く処理があります。続けて使うときは、ほかのドローと次のターンの1枚を含めて山札の残りを数えます。';
  }
  if(tags.includes('ブロッカー'))return '能力の支払いや攻撃でタップすると、起こす手段がない限り次の攻撃をブロックできません。止める予定の相手を先に決めておきます。';
  if(tags.includes('スレイヤー'))return 'スレイヤーはバトルそのものが起きないと働きません。バトル前に手札へ戻されると、狙った交換はできません。';
  if(tags.includes('S・トリガー'))return 'シールドから手札に加わる場合と、最初から手札にある場合で使えるタイミングが変わります。手札に来たときの支払いもデッキに用意します。';
  if(/^(水晶)?チャージャー$/m.test(text))return '手札から唱えた後は墓地のかわりにマナゾーンに置くため、墓地の呪文を数える時には含められません。';
  if(/自分の墓地/.test(text))return '墓地のカードを先にマナや手札へ移すと、参照できる枚数や候補が減ります。相手が墓地を山札に戻せる場合は、準備したターンに使う手もあります。';
  if(attack.test(text))return '攻撃する時の能力を狙うなら、攻撃を宣言できる状態を残します。登場後すぐ動けないときは、相手に1ターン対処されることも考えて出しましょう。';
  if(entry.test(text))return '登場時の効果をもう一度使うなら、一度手札に戻して出し直す手段と、そのためのマナも必要です。';
  if(type==='呪文'&&cost>0)return '通常の支払いでこの呪文を唱え、さらに2コストの札を使うなら合計'+(cost+2)+'マナが目安です。必要な文明を両方の支払いに残せる順番でタップしましょう。';
  if(type.includes('クロスギア'))return '装備先がいないと強化を攻撃に生かせません。先に出した味方が除去されたときのために、次の装備先も用意します。';
  if(type.includes('オーラ'))return '重ねたオーラごと場を離れると、失う戦力が大きくなります。攻撃する前に、ほかの味方にも分けた方がよいか比べます。';
  if(type.includes('城'))return '強化したシールドが先に狙われても守れるか考えます。ひとつに役割を集めすぎず、ほかの防御札も確保します。';
  if(Number(powerText)>0&&Number(powerText)<=2000)return '基本パワー'+powerText+'はパワー2000以下を処理する《クリムゾン・ハンマー》の範囲です。小型をまとめて失うと困る場面では、後続を手札に残しましょう。';
  if(Number(powerText)>0)return '基本パワー'+powerText+'を超える相手と正面から戦う前に、強化やタップで有利な相手を選べるか考えます。パワーに関係なく場から離す効果には後続を用意しましょう。';
  return 'このカードを場に残すことが次の動きに必要なら、先に相手の除去を使わせるか、同じターンに後続まで使える手札を整えます。';
}

// Use a worked decision when the printed clause gives enough information.
// Conditions in earlier clauses still apply; no simulation results are assumed.
function decision(face,text,tags){
  if(face.name==='砕神兵ガッツンダー')return '基本パワー1000でも、攻撃先が6000以上なら10000に上がります。パワー5000の相手を攻撃すると上がらないので、先にどちらを狙うかが重要です。';
  if(face.name==='「勝利」の頂カイザー「刃鬼」')return '相手のシールドが5つなら、ほかの味方で先に1つ割るとスピードアタッカーの条件を失います。召喚時と攻撃時の両方でハンター・W・メクレイドを狙うなら、刃鬼から攻めましょう。';
  if(face.name==='「無月」の頂 ＄スザーク＄')return '無月の門・絶はコストを支払わなくても召喚です。相手のターンの終わりに魔導具を6つそろえて出せば、破壊と手札を捨てさせる効果を使い、次の自分の攻撃時にも狙えます。';
  if(face.name==='「色災」の頂 カラーレス・レインボー')return '召喚時と攻撃時のどちらも呪文面を唱えるか選べます。1回目で墓地から回収した後は、残った文明と山札の枚数を確認しましょう。2回唱えると、合計10枚が山札からマナに移ります。';
  if(face.name==='終末の監視者 ジ・ウォッチ')return '召喚時に相手の主力を戻し、攻撃時には新しく出されたブロッカーを戻せます。2体までなので、出し直されるとこちらが不利になるクリーチャーは場に残す手もあります。';
  if(face.name==='地封龍 ギャイア')return '《天災 デドダム》のように「このクリーチャーが出た時」で始まる能力がある相手は、場に出るかわりにマナへ。相手の手札補充を止められますが、次のターンに使えるマナは増えます。';
  if(face.name==='黒豆だんしゃく')return '《地封龍 ギャイア》との違いは、場に出る前に止められるかどうかです。黒豆だんしゃくは、登場後も対処が必要な相手を場に残さないために使います。';
  if(face.name==='ア:ニーオ:マクア')return '場を離れた時は、相手のアンタップしているクリーチャーが対象です。攻撃済みの相手と、次に攻撃してくる相手を分けて考えましょう。';
  if(summoned.test(text)&&/出た時、?または相手プレイヤーを攻撃する時/.test(text))
    return '召喚時に加え、相手プレイヤーに攻撃を宣言した時にも使えます。クリーチャーへの攻撃では使えないため、攻撃先を選ぶ前に確認します。';
  if(summoned.test(text)&&/出た時、?または攻撃する時/.test(text))
    return '召喚して最初の効果を使った後も、攻撃する時にもう一度使えます。召喚をせずに場に出した場合も、攻撃の機会を作ればそちらの条件を満たせます。';
  const p=Number(face.powerText);
  let m;
  if((m=text.match(/(?:相手の(?:パワー|コスト)(\d+)以下の|(?:パワー|コスト)(\d+)以下の相手の)(?:クリーチャー|エレメント)/))){
    const unit=m[0].includes('パワー')?'パワー':'コスト';
    return unit+(m[1]||m[2])+'ちょうどの相手も範囲に入ります。'+(unit==='パワー'?'他の効果で弱らせるなら、この能力の処理までパワーが下がったままかを確認します。':'パワーが高くてもコストが低い相手を優先すると、小型だけを狙うよりも戦力差を縮められます。');
  }
  if((m=text.match(/(?:攻撃中、?このクリーチャーのパワーを\+|^パワーアタッカー\s*\+)(\d+)(?:する。|$)/m))&&p>0)
    return '攻撃中の補正だけを加えると、パワーは'+p+'から'+(p+Number(m[1]))+'になります。攻撃を終えるとこの上昇分は残らないため、返しのバトルは元の値で見積もります。';
  if((m=text.match(/このターン、?(?:その|そのクリーチャーの|その相手のクリーチャーの)パワーを[-−](\d+)する/)))
    return 'パワーを'+m[1]+'下げて0以下まで届かない相手は、同じターン中に他の低下効果やバトルを重ねて対処できるか考えます。';
  if((m=text.match(/自分の山札の上から(\d+)枚を(?:見る|表向きにする)/))){
    const n=Number(m[1]);
    if(n>1&&n<=10)return '山札の上'+n+'枚を確認する前に、欲しい札が手札やマナ、墓地に何枚見えているか数えます。候補が残り少ないときは、見つからなくても次に動けるようにしましょう。';
  }
  if(/自分の手札を1枚捨てる。こうして捨てた手札以下のコスト/.test(text))
    return 'コスト5の相手を狙うなら、捨てる手札もコスト5以上が必要です。重い札をすべてマナに置くと、狙える範囲が狭くなります。';
  if((m=text.match(/(?:^|時、|。)カードを(\d+)枚引く。/m))){
    const n=Number(m[1]);
    if(n>0&&n<=10)return '山札が残り'+(n+1)+'枚なら、'+n+'枚引くだけで残りは1枚です。次の通常ドローまでに決められない場合は、先に山札を回復する手段を探します。';
  }
  if(/相手のクリーチャーを?1体[^。\n]{0,18}持ち主の手札に戻/.test(text))
    return '出た時にカードを引ける相手を手札に戻すと、出し直しで再び引かれます。同じ攻撃を防げるなら、出し直しに多くのマナが必要な方を優先します。';
  if(/相手のクリーチャーを?1体[^。\n]{0,10}(?:破壊する|持ち主の墓地に置)/.test(text))
    return '破壊された時に後続を出せる相手には、破壊しても次の攻撃が通らないことがあります。残りの攻撃を止める相手から順に候補を比べます。';
  if(/相手のクリーチャーを?1体(?:まで)?(?:選び、|を選び、|を)?タップする/.test(text))
    return '相手のブロッカーをタップした後、シールドに向かうか、そのブロッカーを攻撃して次のターンも守らせないかを選びます。';
  if(/相手のクリーチャーを?1体[^。\n]{0,10}持ち主のマナゾーンに置/.test(text))
    return '相手のマナが1枚増えるため、次に使えるカードのコストが上がります。破壊された時の能力を使わせたくない相手を優先しましょう。';
  if(face.typeText==='呪文'&&/相手の手札(?:からカード)?を1枚(?:、)?見ないで選/.test(text))
    return '相手の手札が残り1枚なら、見ないで選ぶ場合でも対象が決まります。相手が手札を使い切る前に唱えるか、補充した直後を狙うかを判断しましょう。';
  if(/相手は(?:自分自身|自身)の手札をすべて/.test(text))
    return '相手が手札をまとめて補充した直後ほど、大きな差をつけられます。すでに場に出ている相手への対処が間に合うかも見ておきましょう。';
  if(/自分の山札からクリーチャーを1(?:体|枚)(?:さが|探)/.test(text))
    return '山札を探す前に、次のターンまでに使えるマナを数えます。すぐに防御が必要なら、切り札より先に出せるブロッカーを探す手があります。';
  if(/このターン、そのクリーチャーはブロックされない/.test(text))
    return 'シールドが残り0の相手には、とどめを刺せる味方に使うとブロッカーを越えられます。攻撃そのものを中止する効果には別の対策が必要です。';
  if((m=text.match(/このターンの攻撃中、[^。\n]{0,40}パワーは\+(\d+)される/)))
    return '例えばパワー3000の味方に使うと、攻撃中だけ'+(3000+Number(m[1]))+'になります。攻撃を終えた後に狙われても守れる味方を選びましょう。';
  if((m=text.match(/^マナドライブ(\d+)/m)))
    return 'マナドライブの目安はマナ'+m[1]+'枚です。あと1枚なら、先にマナを増やしてからGR召喚します。指定された文明も数えておきます。';
  if(face.typeText==='クロスギア'&&face.cost>0&&face.cost<=10&&/このカードのコストをもう一度支払う/.test(text)){
    const bonus=text.match(/^これをクロスしたクリーチャーのパワーは、?\+(\d+)され/m);
    const tip=bonus?'基本パワー2000の味方なら、この上昇分を加えて'+(2000+Number(bonus[1]))+'です。':
      /これをクロスしたクリーチャーが攻撃する時/.test(text)?'攻撃時の能力をすぐ使うなら、攻撃できる味方に先にクロスします。':
      '先に場に置いておけば、次のターンはクロスする分だけ残して味方を出せます。';
    return '通常の支払いで場に置くのに'+face.cost+'マナ、クロスにさらに'+face.cost+'マナ。同じターンなら計'+(face.cost*2)+'マナです。'+tip;
  }
  if(/これをクロスしたクリーチャーが攻撃する時/.test(text))
    return 'すでに攻撃できる味方に先にクロスすれば、そのターン中に攻撃時の効果を狙えます。次のターンまで待つ場合は、装備先が除去されるリスクも考えます。';
  if(tags.includes('マッハファイター')&&p>0)
    return '出したターンはアンタップしている相手も攻撃候補です。基本パワー'+p+'未満で、次のターンに能力を使われると困る相手がいるか探します。';
  if(tags.includes('ジャストダイバー'))
    return '出した直後の保護を生かし、次の自分のターンに何をするか決めてから出します。相手が個別に選ばずに場を一掃できるなら後続も残しましょう。';
  if(tags.includes('G・ストライク'))
    return '相手の攻撃中にシールドから見せる場合、すでに始まった攻撃は止まりません。この後で攻撃しそうな相手を選びましょう。';
  if(tags.includes('スピードアタッカー')&&face.cost>0&&face.cost<100)
    return '手札に残せば、相手の守りが薄くなったターンにすぐ攻められます。通常の支払い分の'+face.cost+'マナと、ブロッカー対策のマナを分けて考えましょう。';
  if(face.typeText==='呪文'&&tags.includes('S・トリガー')&&face.cost>0&&face.cost<100)
    return '手札から使うなら通常'+face.cost+'マナです。シールドから使う前に、いま効果を生かせるか、次の自分のターンに'+face.cost+'マナを払う余裕があるかを比べます。';
  return '';
}

// Compare single-face cards only. Prefer the same race, then a shared
// keyword. Never compare printed power as if it guaranteed a battle result.
// Prefer the relevant difference when two cards fill a similar slot.
// The two directions deliberately explain different use cases.
const sameSlots=[
  ['dm24rp2-063','dm13-011',
    'はほかのウェーブストライカーが2体以上いる時に回収するか選べます。ジェニスなら単独でも働き、アンタップした時にも墓地から回収します。',
    'は単独でも登場時とアンタップ時に回収します。トロンボは3体目として出すと回収するか選べるので、墓地に残したい時は見送れます。'],
  ['dmr18-070','dmx16-064',
    'は最初の1枚を置いた後、マナに5文明がそろえばさらに1枚増やせます。トリブランカで2枚目を狙うなら、山札に残ったコマンドの割合を見ます。',
    'は最初の1枚がコマンドなら、さらに1枚増やせます。ボアロジーでは4文明から始めて、最初の1枚で5文明目をそろえる手もあります。'],
  ['dmex18-041','dmex15-b024',
    'は破壊した相手と同じ名前の後続も制限できます。フューチャー・ハンドはデュエリストも選べますが、クリーチャーとの両方を一度には破壊できません。',
    'はデュエリストにも対処できます。同名が2体並んでいるなら、この呪文で1体を破壊すると残る1体の攻撃とブロックも次の自分のターン開始まで止まります。'],
  ['dm32-034','dmrp03-023',
    'は盾から使える一方、爆進メガバーストはパワー2000以下を3体まで破壊できます。自分の進化クリーチャーがいれば、6000以下の1体を破壊する効果も選べます。',
    'は小型が横に並ぶ相手に向きます。ジバボン３兄弟は自分の場とマナのジョーカーズが計6枚以上なら、12000以下も破壊できます。最後の盾で追加効果を使う場合は次の自分のターンの終わりに敗北する点に注意します。'],
  ['dmr16g-020','dmbd06-015',
    'は先に1枚引き、見せた手札のコストが上限です。手札に軽いカードしか残らない構築なら、先に相手全体をタップしてから引くマスター・スパークが安定します。',
    'は相手全体をタップできます。ゼニスパークでゼニス・クリーチャーを見せれば、範囲内でタップした相手を次の相手ターンのはじめにも起こさずに済みます。']
];

function attackDifference(name,key){
  if(!key)return '';
  const limit={
    none:'攻撃できません',
    playerOnly:'クリーチャーを攻撃できません',
    creaturesOnly:'相手プレイヤーを攻撃できません',
    lightTargets:'光以外のクリーチャーを攻撃できません'
  }[key];
  return name+(limit?'は'+limit+'。':'には攻撃の条件があります。');
}
export function buildComparisons(cards,details){
  const groups=new Map(),out=new Map();
  const limits=new Map(cards.filter(c=>c.type==='クリーチャー'&&!c.faces).map(c=>[c.id,combatGuide(details.get(c.id).faces[0])?.key]));
  // Match only ordinary, single-base evolutions. Never treat a partial
  // tribe name, an alternative zone or an extra condition as a match.
  const bases=new Map();
  for(const c of cards){
    if(c.type!=='クリーチャー'||c.faces||c.civ.includes('/'))continue;
    const f=details.get(c.id).faces[0];
    if(!(f.cost>=1&&f.cost<=6)||c.race.includes('カレンダー'))continue;
    // Use simple bodies only. An obligatory entry effect such as discarding
    // your hand can remove the very evolution we want to play next.
    const lines=f.abilityText.normalize('NFKC').replace(/\([^()]*\)/g,'').split('\n');
    if(!lines.every(line=>/^(?:ブロッカー|スレイヤー|スピードアタッカー|W・ブレイカー|S・トリガー|パワーアタッカー\s*\+\d+|このクリーチャーは、?(?:相手プレイヤーを)?攻撃(?:できない|することができない)。|このクリーチャーは、?毎ターン攻撃しなければならない。)?$/.test(line.trim())))continue;
    for(const key of [c.civ+'のクリーチャー',...c.race.split('/').filter(Boolean)]){
      const slot=c.civ+'|'+key,previous=bases.get(slot);
      const score=f.cost*1000+f.abilityText.length;
      if(!previous||previous.score>score)bases.set(slot,{other:c,cost:f.cost,score});
    }
  }
  for(const c of cards){
    if(c.type!=='進化クリーチャー'||c.faces)continue;
    const f=details.get(c.id).faces[0];
    const rule=f.abilityText.normalize('NFKC').match(/^進化[:―-]\s*(?:自分の)?([^。\n]+?)(?:・クリーチャー)?1体の上に置く。?$/m);
    if(!rule||!(f.cost>0&&f.cost<=20))continue;
    const base=bases.get(c.civ+'|'+rule[1]);
    if(!base||base.cost>=f.cost)continue;
    const body='は「'+rule[1]+'」の条件に合う'+base.cost+'コストの進化元です。先に出して場に残せれば、次は通常'+f.cost+'マナで進化できます。相手の除去を警戒し、両方を同じターンに召喚するなら、軽減なしで計'+(f.cost+base.cost)+'マナが目安です。';
    out.set(c.id,{other:base.other,heading:'進化元の候補',body});
  }
  for(const c of cards){
    if(c.faces||!['クリーチャー','呪文'].includes(c.type))continue;
    const f=details.get(c.id).faces[0];
    if(!(f.cost>0&&f.cost<=20))continue;
    if(c.type==='クリーチャー'&&!(Number(c.power)>0&&Number(c.power)<=30000))continue;
    const key=[c.type,c.civ,f.cost].join('|');
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(c);
  }
  for(const group of groups.values())for(const c of group){
    let best,score=-Infinity;
    const races=c.race.split('/').filter(Boolean);
    for(const b of group){
      if(c===b||b.name===c.name)continue;
      const shared=races.find(r=>b.race.split('/').includes(r));
      const common=c.tags.find(k=>!k.includes('ブレイカー')&&b.tags.includes(k));
      let body,rank;
      if(c.type==='呪文'){
        const key=['S・トリガー','G・ストライク','チャージャー'].find(k=>b.tags.includes(k)!==c.tags.includes(k));
        if(!key)continue;
        const roles=[
          [/カードを[0-9０-９]+枚(?:まで)?引/,'ドロー'],[/相手の[^。\n]{0,36}破壊する/,'破壊'],
          [/自分の墓地から[^。\n]{0,42}手札に戻/,'墓地回収'],[/自分の山札の上から[^。\n]{0,26}マナゾーンに置/,'マナ加速'],
          [/相手の[^。\n]{0,42}持ち主の手札に戻/,'手札への除去'],[/相手の[^。\n]{0,36}タップする/,'タップ']
        ];
        const role=roles.find(([pattern,label])=>[c,b].every(card=>{
          const text=details.get(card.id).faces[0].abilityText;
          return pattern.test(text)&&(label!=='マナ加速'||!manaExchange(text.normalize('NFKC')));
        }));
        if(!role)continue;
        const why={'S・トリガー':'シールドから使える受け札','G・ストライク':'シールドから見せて次の攻撃を止める札','チャージャー':'唱えた後にマナを伸ばせる札'}[key];
        body='どちらにも'+role[1]+'に関わる効果があります。'+why+'を増やすなら、'+key+'を持つ'+(c.tags.includes(key)?'このカード':'比較先')+'が候補です。';
        rank=common?1:0;
      }else{
        const d=Number(c.power)-Number(b.power);
        if(!d||!(shared||common))continue;
        const sameLimit=limits.get(c.id)===limits.get(b.id);
        rank=(sameLimit?20:0)+(shared?10:0)+(common?3:0)-Math.abs(d)/10000;
        const difference=attackDifference('このカード',limits.get(c.id))+attackDifference('比較先',limits.get(b.id));
        body=(shared?'同じ種族「'+shared+'」で、':'どちらも'+common+'を持ち、')+'基本パワーはこのカードが'+c.power+'、比較先が'+b.power+'です。'+(!sameLimit?difference:d>0?'パワーを優先する枠なら、このカードが'+d+'上回ります。':'基本値で'+(-d)+'差があるため、このカードの能力を生かせる場面を想定して選びましょう。');
      }
      if(rank>score){best={other:b,body};score=rank}
    }
    if(best)out.set(c.id,best);
  }
  const pool=new Map(cards.map(c=>[c.id,c]));
  for(const [id,{compare:[peer,body]}] of Object.entries(shieldDecisions)){
    if(!pool.has(id))continue;
    if(!pool.has(peer)||id===peer)throw Error('トリガーの比較先を確認 '+id+' / '+peer);
    out.set(id,{other:pool.get(peer),body,heading:'守り方を比べる',editorial:true,compareLink:true});
  }
  for(const [a,b,first,second] of sameSlots){
    if(!pool.has(a)||!pool.has(b))continue;
    out.set(a,{other:pool.get(b),body:first,editorial:true});
    out.set(b,{other:pool.get(a),body:second,editorial:true});
  }
  return out;
}

// Sample five cards without replacement. Count the actual main deck only,
// independent of opening effects, tutoring and whether either can be played.
export function openingPair(total,a,b){
  if(![total,a,b].every(Number.isSafeInteger)||a<1||b<1||total<5||a+b>total)return null;
  const miss=n=>{
    let q=1;
    for(let i=0;i<5;i++)q*=Math.max(0,total-i-n)/(total-i);
    return q;
  };
  return {single:1-miss(a),both:1-miss(a)-miss(b)+miss(a+b)};
}
function exampleOdds(byID,example,common){
  if(!example||!common)return '';
  const {d,count,main}=example,other=byID.get(common);
  const size=[...main.values()].reduce((sum,n)=>sum+n,0);
  if(!other||size!==d.mainCount)return '';
  const n=main.get(common),odds=openingPair(size,count,n);
  if(!odds)return '';
  const percent=x=>(x*100).toFixed(1)+'%';
  return `<h4>最初の5枚にそろう確率</h4><p>${e(d.event)}の${e(d.result)}デッキ（メイン${size}枚）の例です。このカード${count}枚と<a href="${cardPath(common)}">${e(other.name)}</a>${n}枚を採用しています。</p>
    <p>このカードが1枚以上ある確率は${percent(odds.single)}、両方が1枚以上ある確率は${percent(odds.both)}です。</p><small>掲載構成から無作為に5枚引く計算です。開始時の特殊処理や追加ドローは含みません。同時採用の例で、コンボの成功率ではありません。</small>`;
}
export function strategyGuide(card,faces,byID,tagsFor,note,comparison,matchups,example,common,playbook,gr){
  const tactic=eventTactics[card.id],twin=twinTactics[card.id],draw=drawTactics[card.id];
  const defenses=faces.map(face=>shieldGuide(card.id,face));
  const shield=defenses.find(Boolean);
  const questions=shield?.questions??tactic?.questions??(draw?.faq?[draw.faq]:[]);
  if(gr?.compare){
    const [peer,body]=gr.compare;
    comparison={other:byID.get(peer),body,heading:'超GRの候補を比べる'};
  }else if(tactic){
    const [peer,body]=tactic.compare;
    comparison={other:byID.get(peer),body,heading:'役割を比べる'};
  }
  const parts=faces.map((face,i)=>{
    const text=face.abilityText.normalize('NFKC').replaceAll('とき','時').replace(/\([^()]*\)/g,'').replace(/^[■◆●\s]+|[ \t]+/gm,'');
    const tags=tagsFor(face);
    const drawFace=draw?.faces?draw.faces[i]:draw;
    const specific=drawFace||twin?.faces[i]||tactic||gr?.combo;
    const [id,deck,how]=specific?.pair||i===0&&featuredPairs[card.id]||defenses[i]?.pair||partner(face,text,tags,card.id);
    const other=byID.get(id);
    if(id&&(!other||id===card.id))throw Error('組み合わせを確認 '+card.id+' / '+id);
    const label=drawFace?.label||face.name?.split(/\s*\/\s*/)[i]||face.name||face.typeText;
    const when=defenses[i]?.timing??drawFace?.timing??gr?.timing??timing(text);
    const combat=combatGuide(face);
    const heading=faces.length>1?'<h3>'+e(label)+'</h3>':'';
    const link=other?'<a href="'+cardPath(id)+'">'+e(other.name)+'</a>':'';
    const wave=/^ウェーブストライカー/m.test(text);
    const choice=wave?'場にほかのウェーブストライカーが2体以上いることが条件です。'+(entry.test(text)?'登場時の能力を使いたいなら、このクリーチャーを3体目以降に出します。':'条件を維持できるか、攻撃やブロックで仲間を失う前に確認します。'):specific||defenses[i]||gr?'':combat?.choice||decision(face,text,tags);
    const alternative=drawFace?.compare;
    const peer=alternative?{other:byID.get(alternative[0]),body:alternative[1],heading:'役割を比べる'}:comparison;
    const compare=peer&&peer.other.id!==id?'<h4>'+e(peer.heading||'同じ文明・コストで比較')+'</h4><p><a href="'+cardPath(peer.other.id)+'">'+e(peer.other.name)+'</a>'+e(peer.body)+'</p>':'';
    const compareLink=peer?.compareLink&&compare?'<a class="compare-pair" href="/cards/compare/?pair='+encodeURIComponent(card.id)+','+encodeURIComponent(peer.other.id)+'">この2枚を並べて見る →</a>':'';
    return '<section class="strategy-face">'+heading+
      (when?'<small>能力のタイミング　'+e(when)+'</small>':'')+
      (choice?'<h4>判断のポイント</h4><p>'+e(choice)+'</p>':'')+
      '<h4>構築例　'+e(deck)+'</h4><p>'+link+e(how)+'</p>'+
      '<h4>注意点</h4><p>'+e(defenses[i]?.caution||specific?.caution||combat?.caution||caution(face,text,tags))+'</p>'+
      (twin?'':compare+compareLink)+(defenses[i]||drawFace||twin?.faces[i]||tactic||comparison?.editorial?'':matchups(card.id,i,[id,comparison?.other.id]))+'</section>';
  });
  return '<details class="strategy"><summary>詳しい解説<span>枚数・使い方・対策</span></summary>'+
    (note?'<p class="strategy-note">'+e(note)+'</p>':'')+
    (shield||draw||tactic?'<small>手順や組み合わせは当サイトの提案です。採用枚数の目安などはカード情報から自動作成しています。</small>':gr?.combo?'<small>攻撃順の例は当サイトの対戦アプリで検証しました。採用枚数の目安などはカード情報から自動作成しています。</small>':twin?'<small>両面の使い分けと構築例は当サイトの提案です。採用枚数の目安などはカード情報から自動作成しています。</small>':'<small>以下はカード情報から自動作成した例です。大会での採用例がある場合は別に掲載しています。</small>')+
    (gr?.combo?'<p><a href="https://dm.takaratomy.co.jp/rule/qa/31971/" target="_blank" rel="noopener noreferrer">公式Q&amp;Aで攻撃時のマナドライブの処理順を確認 ↗</a></p>':'')+
    questions.map(([number,label])=>'<p><a href="https://dm.takaratomy.co.jp/rule/qa/'+number+'/" target="_blank" rel="noopener noreferrer">公式Q&amp;A　'+e(label)+' ↗</a></p>').join('')+
    playbook+parts.join('')+exampleOdds(byID,example,common)+'</details>';
}
