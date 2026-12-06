// Read the official response; weekday-looking filenames are identifiers, not a calendar rule.
export const QR_ABILITY_SOURCE='https://dm.takaratomy.co.jp/card/qr_ability/';
export const QR_ABILITIES2713=Object.freeze({
 sun:{text:'スピードアタッカー（このクリーチャーは召喚酔いしない）',grant:{speedAttacker:true}},
 mon:{text:'このクリーチャーはブロックされない。',grant:{unblockable:true}},
 tues:{text:'パワーアタッカー＋2000（攻撃中、このクリーチャーのパワーは＋2000される）',grant:{attackBonus:2000}},
 wed:{text:'このクリーチャーは攻撃されない。',grant:{cannotBeAttacked:true}},
 thurs:{text:'呪文の効果によって、相手がバトルゾーンにあるクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。',grant:{spellUntargetable:true}},
 fri:{text:'このクリーチャーがバトルゾーンに出た時、相手の「ブロッカー」を持つクリーチャー１体を破壊する。',grant:{g2713QrEntry:1}},
 sat:{text:'このクリーチャーがバトルに勝った時、カードを１枚引いてもよい。',grant:{g189BattleWin:[{op:'Draw',n:1,optional:true}]}}
});
export function qrAbilityImage2713(key){return Object.hasOwn(QR_ABILITIES2713,key)?'https://dm.takaratomy.co.jp/img/ability/dmx22b-069_'+key+'.jpg':null;}
export function qrAbilityReading2713(key,meta={}){
 if(!Object.hasOwn(QR_ABILITIES2713,key))throw Error('公式QR能力を確認できません');
 return {key,source:QR_ABILITY_SOURCE,image:qrAbilityImage2713(key),text:QR_ABILITIES2713[key].text,...meta};
}
export function validQrAbilityReading2713(value){return !!value&&Object.hasOwn(QR_ABILITIES2713,value.key)&&value.source===QR_ABILITY_SOURCE&&value.image===qrAbilityImage2713(value.key)&&value.text===QR_ABILITIES2713[value.key].text;}
export function parseOfficialQrAbility2713(html){
 if(typeof html!=='string'||html.length>1024*1024)throw Error('公式QRページを確認できません');
 const images=[...html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]).filter(tag=>/\bclass\s*=\s*(["'])[^"']*\btoday_ability\b[^"']*\1/i.test(tag));
 if(images.length!==1)throw Error('公式QRページの能力を確認できません');
 const src=images[0].match(/\bsrc\s*=\s*(["'])([^"']+)\1/i)?.[2],url=src&&new URL(src,QR_ABILITY_SOURCE).href;
 const key=Object.keys(QR_ABILITIES2713).find(key=>url===qrAbilityImage2713(key));
 return qrAbilityReading2713(key);
}
