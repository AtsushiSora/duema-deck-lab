import {COLLABORATION_PRINT_NAMES2745} from './collaboration-print-names2745.js';
// Explicitly verified print-name variations. Do not erase significant spaces globally.
// Official DMEX17-044 image supplies the missing <ヘヴィ.Star> suffix in its old HTML/catalogue title.
// The alternate delta glyph denotes the same card (official QA 32408).
// Official DMEX04-052 title verifies the spaces around the Twinpact separator.
// Official DM28-110 and DMPCD02-a13 verify the Fairy Accelerator spacing variation.
// Official DM28-086 and DMPCD02-a11 verify the Memory Accelerator spacing variation.
// Official DMR23-023 image and title identify the upward arrow; keep the base DMR21 Gene distinct.
// Official DMRP19-S01 and DMRP19-009 images supply suffixes omitted by the old HTML titles.
// Official PROMOY15-072 image prints 幕明け, matching DMX26-004 and DMEX08-289;
// only its HTML title says 幕開け. Keep the historical ID/name as a print alias.
const aliases=new Map([['絶十','絶十 <九極.Star>'],['メテヲシャワァ','メテヲシャワァ <バジュラ.Star>'],['【問3】ジーン&#x2934','【問3】ジーン⤴'],['ゲンムエンペラー','ゲンムエンペラー <ヘヴィ.Star>'],['幻緑の双月 / 母なる星域','幻緑の双月/母なる星域'],['終断δ ドルハカバ','終断Δ ドルハカバ'],["鼓舞の化身(ダンシング・トーテム)","鼓舞の化身"],['神拳の超人(アヴァランチ・ジャイアント)','神拳の超人'],['光封樹(トラップ・ツリー)','光封樹'],['DX ブリキング','DXブリキング'],['月の死神ベル・ヘル・デ・スカル','月の死神 ベル・ヘル・デ・スカル'],['守護炎龍レヴィヤ・ターン','守護炎龍 レヴィヤ・ターン'],["\\\"BC\\\" ヒット","\"BC\" ヒット"],['【問2】ノロン&#x2934','【問2】ノロン⤴'],['覇翼フェアリー・アクセラー','覇翼 フェアリー・ アクセラー'],['助太刀メモリー・アクセラー','助太刀 メモリー・アクセラー']]);
export function canonicalCardName(value){const name=String(value).normalize('NFKC').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();return aliases.get(name)??name;}
aliases.set('新時代の幕開け','新時代の幕明け');
// Official DM18-138 and all3 original-name prints have the identical printed name and ruby.
aliases.set('炎のたてがみ(バーニング・ヘアー)','炎のたてがみ');
// All nine physical official print titles omit the HTML-only DMC55 middle dot.
aliases.set('暗黒導師ブラック・ルシファー','暗黒導師ブラックルシファー');
// DMR12-028/028M and PROMOY12-090 images verify the same God Eater name, with different HTML spacing.
aliases.set('神撃のカツドン DASH','神撃の カツドン DASH');
// DMRP19-007 printed image and official detail heading supply the suffix omitted by the historical catalogue.
aliases.set('魔王と天使','魔王と天使 <アブゾ・ドルバ.Star>');
// Phase2565: six full official original/reprint images verify these three exact printed-name pairs.
aliases.set('ケングレンオー 〜出発〜','ケングレンオー ~出発~');
aliases.set('青銅の鎧(ブロンズ・アーム・トライブ)','青銅の鎧');
aliases.set('終断デルタ ドルハカバ','終断Δ ドルハカバ');
// Official DMBD14-015 heading supplies the separator spacing; retain old name-only imports.
aliases.set("爆龍覇 リンクウッド /「お前の相手はオレだ、ザ=デッドマン!」","爆龍覇 リンクウッド / 「お前の相手はオレだ、ザ=デッドマン!」");
// The character title is cosmetic; the official lower name remains the game name.
for(const [printName,gameName] of COLLABORATION_PRINT_NAMES2745)aliases.set(canonicalCardName(printName),canonicalCardName(gameName));
const verifiedTargets=new Set(aliases.values());
export const hasVerifiedCardNameAlias=value=>verifiedTargets.has(canonicalCardName(value));

// Exact historical display names, verified against the complete official printed faces.
const nameCorrections2716=new Map([["ジョパンダ大佐","ジョパンダ大佐 <ケンジ.Star>"],["初不","初不 <マジェスティック.Star>"],["QX.","QX. <ゴエモンキー!.Star>"],["オウ禍武斗","オウ禍武斗 <サンマ.Star>"],["\\\"罰怒\\\"ブランド Ltd.","“罰怒”ブランド Ltd."],["モモスター -熱丸-","モモスター -熱丸- <トリプル.Star>"],["デンジャデオン","デンジャデオン <ラグマ.Star>"],["BAKUOOON","BAKUOOON <5000GT.Star>"]]);
// DM26-RP3 28/77 https://dm.takaratomy.co.jp/card/detail/?id=dm26rp3-028
for(const suffix of ['', ' / ジョリー・ザ・スパーク'])nameCorrections2716.set('鉄初逆夢 ザ・ウィニー'+suffix,'銃初逆夢 ザ・ウィニー'+suffix);
for(const [oldName,newName] of nameCorrections2716){const target=String(newName).normalize('NFKC').replace(/[“”]/g,'"').replace(/[‘’]/g,"'");aliases.set(oldName,target);verifiedTargets.add(target);}
// Interpret old saved declarations without mutating the saved object or adding a card name.
export function correctedPrintedName2716(value){const key=String(value??'').normalize('NFKC').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim();return nameCorrections2716.get(key)??value;}

// Full official DM26RP4 image titles; retain old imports and pending declarations.
for(const [oldName,newName]of [["秘王邪状 メモッタ","秘王邪伏 メモッタ"],["深淵竜爵 ボルカーボルシャック","深淵竜爵 ボルカ=ボルシャック"]]){nameCorrections2716.set(oldName,newName);aliases.set(oldName,newName);verifiedTargets.add(newName);}
