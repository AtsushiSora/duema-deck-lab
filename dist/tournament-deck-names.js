// Editorial archetypes for the selectable original-format lists. Keys identify
// individual recipes (including teammates), never a player or an event alone.
const championNames=new Map(Object.entries({
 'dmgp2022b-0':'青魔導具',
 'dmgp2023-2nd-0':'青黒魔導具',
 'dmgp2023b-0':'赤単我我我',
 'dmgp2024-2ndb-0':'ファイアー・バード',
 'dmgp2024b-0':'赤青マジック',
 'dmgp2024b-1':'アナカラーCOMPLEX',
 'dmgp2024b-2':'黒緑アビス',
 'dmgp2025-2ndb-0':'赤黒邪王門',
 'dmgp2025-2ndb-1':'青単サイバー',
 'dmgp2025-2ndb-2':'ゼーロビッグバン',
 'dmgp2025b-0':'青黒COMPLEX',
 'dmgp2026b-0':'バイケン',
 'dmjuniorgp2024-0':'巨大天門',
 'dmjuniorgp2025-0':'トリーヴァアルファディオス',
 'dmnt19-0':'JO退化',
 'dmnt23-0':'青魔導具',
 'dmnt24-0':'青緑ジャイアント',
 'dmnt25-0':'緑単グランセクト',
 'dmscs04-0':'JO退化',
 'dmscs04_02-0':'赤緑ボルシャック',
 'dmscs04_03-0':'アナカラーハンデス',
 'dmscs04_04-0':'赤緑アポロヌス',
 'dmscs05a-0':'サガループ',
 'dmscs05b-0':'アナカラージャオウガ',
 'dmscs06a-0':'フィオナアカシック',
 'dmscs06b-0':'フィオナアカシック',
 'dmscs07a-0':'巨大天門',
 'dmscs07a-1':'天門',
 'dmscs07a-2':'ファイアー・バード',
 'dmscs07b-0':'ファイアー・バード',
 'dmscs08a-0':'青単サイバー',
 'dmscs08b-0':'4色ディスペクター',
 'dmscs08b-1':'4色ディスペクター',
 'dmscs08b-2':'4色ディスペクター',
 'dmscs09a-0':'4色バンデ',
 'dmscs09a-1':'トリーヴァ創世竜ループ',
 'dmscs09a-2':'トリーヴァドッコイループ',
 'saikyoiketteisen-0':'赤単我我我'
}).map(([key,name])=>['champion-'+key+'-original',name]));

export const championName=id=>championNames.get(id);

export function shortEvent(event){
 return String(event||'').replace(/^グランプリ/,'DMGP')
  .replace(/（オリジナル）(大会当時の構成)?$/,'')
  .replace(/ (Day2|2日目)( ローグデッキピックアップ)?$/,'')
  .replace(/ 日本一決定戦$/,'');
}

// Resolve only exact old auto-generated names. Never write back to the
// collection, a user's custom title, a tournament snapshot or a saved run.
export function deckNameForDisplay(deck,environment,t=deck?.tournament){
 if(!t)return deck?.name;
 if(deck.name===t.player+' · '+t.event){
  return championName(deck.historicalId)||championName(deck.templateId)||championName(deck.id)||deck.name;
 }
 if(deck.name===environment?.name+'（'+t.player+'）'&&environment?.tournament?.player===t.player)return environment.name;
 return deck.name;
}
