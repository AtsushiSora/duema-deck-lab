// Stable character IDs are separate from deck compositions and keep old wins.
export const CHARACTER_ERAS=Object.freeze([
 {id:'shobu',label:'勝舞編',normal:['shobu','hakuoh','kurojo','mimi','tenchi','george'],bosses:['zakira']},
 {id:'katta',label:'勝太編',normal:['katta','basara','lucifer','kojiro','benchan','butchake','hokaben','yodel'],bosses:['yomi','izumo','basara-final']},
 {id:'joe',label:'ジョー編',normal:['joe','kira','boltz','cap','momo','hyde','himiko'],bosses:['zero','abaku','gendle']},
 {id:'win',label:'ウィン編',normal:['win','kaiza','ugata','boy','karen','fargo','issa'],bosses:['kaiza-final']},
 {"id":"masters","label":"五文明編","normal":["lab-flare","lab-tide","lab-dusk","lab-grove","lab-dawn"],"bosses":["lab-crown"]},
 {"id":"duo","label":"双星編","normal":["lab-surf","lab-moon","lab-wood"],"bosses":["lab-stars"]},
 {"id":"horizon","label":"地平線編","normal":["lab-storm","lab-reef","lab-dawnwood"],"bosses":["lab-eclipse"]},
 {"id":"aurora","label":"極光編","normal":["lab-ember","lab-brook"],"bosses":["lab-aurora"]},
 {"id":"mirage","label":"幻夢編","normal":["lab-mirage-1","lab-mirage-2","lab-mirage-3","lab-mirage-4","lab-mirage-5","lab-mirage-6","lab-mirage-7","lab-mirage-8","lab-mirage-9"],"bosses":["lab-mirage-10"]},
 {"id":"meteor","label":"流星編","normal":["lab-meteor-1","lab-meteor-2","lab-meteor-3","lab-meteor-4","lab-meteor-5","lab-meteor-6","lab-meteor-7","lab-meteor-8","lab-meteor-9"],"bosses":["lab-meteor-10"]},
 {"id":"abyssal","label":"深海編","normal":["lab-abyssal-1","lab-abyssal-2","lab-abyssal-3","lab-abyssal-4","lab-abyssal-5","lab-abyssal-6","lab-abyssal-7"],"bosses":["lab-abyssal-8"]},
 {"id":"lunar","label":"月蝕編","normal":["lab-lunar-1","lab-lunar-2","lab-lunar-3","lab-lunar-4","lab-lunar-5","lab-lunar-6"],"bosses":["lab-lunar-7"]},
 {"id":"blaze","label":"炎舞編","normal":["lab-blaze-1","lab-blaze-2","lab-blaze-3","lab-blaze-4","lab-blaze-5"],"bosses":["lab-blaze-6"]},
 {"id":"zenith","label":"天頂編","normal":["lab-zenith-1","lab-zenith-2","lab-zenith-3","lab-zenith-4","lab-zenith-5"],"bosses":["lab-zenith-6"]},
 {"id":"tideway","label":"潮流編","normal":["lab-tideway-1","lab-tideway-2"],"bosses":["lab-tideway-3"]},
 {"id":"resonance","label":"共鳴編","normal":["lab-resonance-1","lab-resonance-2","lab-resonance-3","lab-resonance-4"],"bosses":["lab-resonance-5"]}
]);
export const EXTRA_CHARACTER_IDS=Object.freeze(CHARACTER_ERAS.flatMap(e=>[...e.normal,...e.bosses]).filter(id=>!['shobu','katta','joe','win','hakuoh','basara','kira','kaiza'].includes(id)));
export const CHARACTER_NAMES=Object.freeze({
 "lab-resonance-1":"星詠みのシオ","lab-resonance-2":"光輪のユイ","lab-resonance-3":"策士のハル","lab-resonance-4":"彗星のアキ","lab-resonance-5":"紅蓮のカナタ",
"lab-tideway-1":"潮読みのナギ","lab-tideway-2":"赤潮のレン","lab-tideway-3":"海図のミナト","lab-mirage-1":"夢追いのノノ","lab-mirage-2":"閃光のリク","lab-mirage-3":"白紙のハク","lab-mirage-4":"夜祭のエン","lab-mirage-5":"水牢のシズク","lab-mirage-6":"疾走のライ","lab-mirage-7":"星読みのマオ","lab-mirage-8":"書記のコトハ","lab-mirage-9":"樹海のジン","lab-mirage-10":"秘術のミオ","lab-meteor-1":"竜騎のツバサ","lab-meteor-2":"彗星のカナタ","lab-meteor-3":"逆潮のシオ","lab-meteor-4":"竜王のタケル","lab-meteor-5":"邪眼のレイ","lab-meteor-6":"黄金のヒビキ","lab-meteor-7":"灰燼のカイ","lab-meteor-8":"聖域のイオ","lab-meteor-9":"終幕のセツ","lab-meteor-10":"深層のクオン","lab-abyssal-1":"門番のカナ","lab-abyssal-2":"水晶のアオ","lab-abyssal-3":"封印のユラ","lab-abyssal-4":"修羅のクロ","lab-abyssal-5":"深森のキリ","lab-abyssal-6":"影絵のネネ","lab-abyssal-7":"冥王のオウ","lab-abyssal-8":"白夜のシロ","lab-lunar-1":"紅蓮のゴウ","lab-lunar-2":"月影のコウ","lab-lunar-3":"皆既のユエ","lab-lunar-4":"断崖のロク","lab-lunar-5":"双剣のセナ","lab-lunar-6":"黒潮のトワ","lab-lunar-7":"強襲のガク","lab-blaze-1":"炎舞のアヤ","lab-blaze-2":"巨壁のジュン","lab-blaze-3":"爆走のバン","lab-blaze-4":"赤雷のマキ","lab-blaze-5":"連撃のヤエ","lab-blaze-6":"天空のセイ","lab-zenith-1":"竜花のリン","lab-zenith-2":"結晶のナオ","lab-zenith-3":"回廊のメグル","lab-zenith-4":"白銀のソラ","lab-zenith-5":"電脳のトキ","lab-zenith-6":"不死鳥のアスカ","lab-ember":"火花のヒナタ","lab-brook":"水鏡のスイ","lab-aurora":"極光のアカリ","lab-storm":"疾風のソウ","lab-reef":"潮騒のナギサ","lab-dawnwood":"樹海のイツキ","lab-eclipse":"日蝕のレイ","lab-surf":"波乗りのハヤテ","lab-moon":"月影のミナモ","lab-wood":"森羅のカナデ","lab-stars":"双星のアスカ","lab-flare":"紅蓮のカガリ","lab-tide":"潮騒のナギ","lab-dusk":"宵闇のシオン","lab-grove":"樹海のアオバ","lab-dawn":"白夜のトウカ","lab-crown":"竜冠のリュウセイ",shobu:'切札勝舞',hakuoh:'白凰',kurojo:'黒城凶死郎',mimi:'黄昏ミミ',tenchi:'天地龍牙',george:'ジョージ',zakira:'ザキラ',katta:'切札勝太',basara:'赤城山バサラ',lucifer:'ルシファー',kojiro:'コジロー',benchan:'べんちゃん',butchake:'ぶっちゃけ',hokaben:'ホカベン',yodel:'ヨーデル',yomi:'ヨミ',izumo:'イズモ','basara-final':'赤城山バサラ〈最終決戦版〉',joe:'切札ジョー',kira:'キラ',boltz:'ボルツ',cap:'キャップ',momo:'うららかもも',hyde:'ハイド',himiko:'ヒミコ',zero:'ゼーロ',abaku:'鬼札アバク',gendle:'ジェンドル',win:'斬札ウィン',kaiza:'プリンス・カイザ',ugata:'ウガタ',boy:'覚知山ボウイ',karen:'カレン',fargo:'霞ヶ関ファルゴ',issa:'最上川イッサ','kaiza-final':'プリンス・カイザ〈最終決戦版〉'});
export const characterEra=id=>CHARACTER_ERAS.find(e=>e.normal.includes(id)||e.bosses.includes(id));
export const isCharacterBoss=id=>!!characterEra(id)?.bosses.includes(id);
export const challengeKind=id=>isCharacterBoss(id)?'ボス':['shobu','katta','joe','win'].includes(id)?'主人公':['hakuoh','basara','kira','kaiza'].includes(id)?'ライバル':'キャラクター';
export function characterCleared(id,progress={},manualResults={}){return [progress?.[id]?.wins,manualResults?.['character:'+id]?.wins].some(n=>Number.isSafeInteger(n)&&n>0);}
export function characterEraCleared(era,progress,manualResults){
 return !!era&&[...era.normal,...era.bosses].every(id=>characterCleared(id,progress,manualResults));
}
export function characterUnlockState(id,{progress={},manualResults={},unlocks={}}={}){const era=characterEra(id);if(!era)return{unlocked:false,remaining:[],era:null};const remaining=era.normal.filter(id=>!characterCleared(id,progress,manualResults));return{unlocked:!isCharacterBoss(id)||unlocks?.[id]===true||remaining.length===0,remaining,era};}
export function recordCharacterUnlocks(unlocks={},progress={},manualResults={}){let next=unlocks||{};for(const era of CHARACTER_ERAS)if(era.normal.every(id=>characterCleared(id,progress,manualResults)))for(const id of era.bosses)if(next[id]!==true){if(next===unlocks)next={...unlocks};next[id]=true;}return next;}
