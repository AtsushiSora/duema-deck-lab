import {CHARACTER_ERAS} from './character-roster.js';
// Stable IDs are the only title data used in matches. Never accept a display name from the network.
export const honorTiers={bronze:'ブロンズ',silver:'シルバー',gold:'ゴールド',rainbow:'虹'};
export const honorList=[];
function series(metric,description,targets,names,tiers,ids={},secret=false){
 targets.forEach((target,i)=>honorList.push({
  id:ids[target]||metric+'-'+target,name:names[i],rule:description.replace('#',target),metric,target,
  tier:Object.keys(honorTiers)[Number(tiers[i])],secret
 }));
}
series('wins','手動CPU戦で累計#勝',[1,5,10,25,50,100,200,300,500,1000],
 ['初勝利','勝負の芽吹き','十勝の剣士','勝ち筋の探求者','勝利の先導者','百勝の将','戦場の支配者','三百の凱歌','常勝の王者','千勝の覇王'],'0001122233',{1:'first'});
series('games','手動CPU戦を#戦終える',[1,10,50,100,300,500,1000],
 ['最初の決闘','対戦の常連','盤面の観察者','百戦の旅人','歴戦の戦士','対戦の求道者','千戦の記憶'],'0011223');
series('hours','プレイ時間が#時間に到達',[1,3,5,10,25,50,100,200,500,1000],
 ['研究開始','ラボの新人','カード研究員','デッキ職人','ラボの常連','熟練調整師','百戦錬磨','ラボの賢者','時を超える者','永遠の決闘者'],'0001112233');
series('streak','連勝チャレンジで#連勝',[1,3,5,7,10,15,20,30],
 ['連勝への一歩','三連の勢い','連勝の達人','七つの勝ち星','無敗の十傑','連勝の猛者','不敗の進撃','無双の頂点'],'00112233',{5:'five',10:'ten'});
for(const [i,rank] of ['シルバー','ゴールド','プラチナ','マスター'].entries()){
 series('points','CPUランク戦で'+rank+'に昇格',[(i+1)*100],[['銀の挑戦者','黄金の実力者','白金の決闘者','頂点の決闘者'][i]],'0123'[i],{400:'master'});
}
series('ranked','CPUランク戦で#勝',[1,5,10,25,50,100],
 ['昇格への一歩','ランクの新星','勝ち点ハンター','昇格の名手','頂上の常連','ランク戦の覇者'],'001122');
series('legends','レジェンドデュエルで#勝',[1,5,10,25,50],
 ['伝説への挑戦者','伝説の追跡者','時代の証人','伝説を継ぐ者','伝説を超えし者'],'01123',{1:'legend'});
series('bosses','レジェンドのボスに累計#勝',[1,5,10],['決戦の覇者','強敵キラー','最終決戦の王'],'122',{1:'boss'});
series('streak','連勝チャレンジで#連勝',[100],['百戦無敗'],'3');
// Keep the historical IDs, including heroes-46 and the first six era-…-1 awards.
series('heroes','レジェンドで異なる#人に勝利',[5,10,20,30,50,60,75,90],
 ['ライバル探し','十人抜き','世代を渡る者','時代の征服者','五十の伝説','六十の軌跡','伝説の開拓者','頂に迫る者'],'01123333',{50:'heroes-46'});
series('heroes','レジェンドで異なる#人に勝利',[100],['伝説の覇者'],'3');
series('legendBosses','レジェンドで異なるボス#人に勝利',[5,10,18],
 ['決戦の旅人','強敵を渡り歩く者','全ボス制覇'],'123');
series('mastered','裏レジェンドで異なる#人に勝利',[1,5,10,25,50,75,100],
 ['裏への第一歩','再戦の名手','限界への挑戦者','裏の実力者','裏の五十傑','極限の先駆者','裏伝説の覇者'],'1122333');
const chapterNames={
 shobu:['熱血の継承者','炎を継ぐ決闘王'],katta:['切札の使い手','最後の切札'],
 joe:['創造の達人','無限の創造主'],win:['深淵の攻略者','深淵を統べる者'],
 masters:['五文明の覇者','五文明の統率者'],duo:['双星の導き手','双星を結ぶ者'],
 horizon:['地平線の旅人','地平の彼方へ'],aurora:['極光の騎士','極光の守護神'],
 mirage:['夢を渡る者','幻夢の支配者'],meteor:['流星の追跡者','星を駆ける者'],
 abyssal:['深海の探究者','海底の覇王'],lunar:['月蝕の観測者','月影の統治者'],
 blaze:['炎舞の剣士','紅蓮の舞手'],zenith:['天頂の挑戦者','天空の覇者'],resonance:['共鳴の奏者','共鳴の指揮者'],tideway:['潮流の航海士','七つの海の覇者']
};
for(const {id,label,normal,bosses} of CHARACTER_ERAS){
 const target=normal.length+bosses.length,[title,master]=chapterNames[id];
 series('era-'+id,'レジェンドの'+label+'で全員に勝利',[target],[title],'2',{[target]:'era-'+id+'-1'});
 series('mastered-'+id,'裏レジェンドの'+label+'で全員に勝利',[target],[master],'3',{[target]:'mastered-'+id});
}
export function legendHonorFacts(saved){
 const facts={heroes:0,legends:0,bosses:0,legendBosses:0,mastered:0};
 for(const era of CHARACTER_ERAS){
  let cleared=0,mastered=0;
  for(const id of [...era.normal,...era.bosses]){
   // Both ledgers can describe the same match. Only explicit expert wins count for 裏.
   const expert=saved.legendMastered?.[id]===true;
   const wins=Math.max(amount(saved.heroProgress?.[id]?.wins),amount(saved.manualResults?.['character:'+id]?.wins),Number(expert));
   if(!wins)continue;
   cleared++;
   if(expert)mastered++;
   facts.legends+=wins;
   if(era.bosses.includes(id)){facts.bosses+=wins;facts.legendBosses++;}
  }
  facts.heroes+=cleared;
  facts.mastered+=mastered;
  facts['era-'+era.id]=cleared;
  facts['mastered-'+era.id]=mastered;
 }
 return facts;
}
series('strongest','最強CPUに#勝',[1,3,10],['対策突破','読み合いの達人','最強を超えし者'],'123',{1:'strong'});
series('expert','最強CPUの超高難易度で#勝',[1,5,10],['極限突破','難攻不落の攻略者','超越の決闘王'],'233');
series('lead','手動CPU戦で先攻を取り#勝',[1,10,50],['先手必勝','主導権の達人','先陣の王'],'012');
series('follow','手動CPU戦で後攻から#勝',[1,10,50],['後の先','返しの名手','反撃の覇者'],'012');
for(const [id,civ,title] of [['light','光','閃光'],['water','水','激流'],['dark','闇','深淵'],['fire','火','紅蓮'],['nature','自然','大地']]){
 series(id,civ+'単色デッキで#勝',[1,10],[title+'の使者',title+'の守護者'],'01');
}
for(const [n,name,tier] of [[2,'二色の調律師','0'],[3,'三色の戦術家','1'],[5,'五色の魔術師','2']]){
 series('colors'+n,n+'文明のデッキで勝利',[1],[name],tier);
}
series('bare','シールド0枚で#勝',[1,5,10],['逆転の一手','背水の達人','逆境の覇者'],'012',{1:'comeback'});
series('speed','自分の3ターン以内に#勝',[1,5,10],['電光石火','速攻の名手','光速の決着'],'122',{1:'fast'});
const hidden=[
 ['fort','鉄壁の城塞','シールドを5枚以上残して勝利',r=>r.shields>=5],
 ['last','最後の砦','シールド残り1枚で勝利',r=>r.shields===1],
 ['empty','手ぶらの勝者','手札0枚で勝利',r=>r.handLeft===0],
 ['edge','山札のきわ','山札残り1〜3枚で勝利',r=>r.deckLeft>=1&&r.deckLeft<=3],
 ['mana','大いなる蓄え','マナゾーンに10枚以上置いて勝利',r=>r.manaLeft>=10],
 ['marathon','長期戦の達人','自分の10ターン目以降に勝利',r=>r.ownTurns>=10],
 ['army','大軍勢','自分のバトルゾーンに5枚以上並べて勝利',r=>r.fieldSize>=5],
 ['sprint','疾風の逆転劇','後攻で自分の3ターン以内にシールド0枚で勝利',r=>r.first===1&&r.shields===0&&r.ownTurns>0&&r.ownTurns<=3]
];
hidden.forEach(([key,name,rule],i)=>series(key,rule,[1],[name],'11132223'[i],{},true));
const byId=new Map(honorList.map(h=>[h.id,h]));
export const findHonor=id=>byId.get(id);
export const equippedHonor=data=>data.achievements.includes(data.equipped)?findHonor(data.equipped):undefined;
export function equipHonor(data,id){
 if(id!==''&&(!findHonor(id)||!data.achievements.includes(id)))return data;
 return {...data,equipped:id};
}
const amount=n=>Number.isSafeInteger(n)&&n>0?n:0;
const colorKeys={光:'light',水:'water',闇:'dark',火:'fire',自然:'nature'};
export function countHonorGame(stats,row){
 const next={...stats};
 const inc=key=>{next[key]=amount(stats[key])+1};
 inc('games');
 if(row.winner!==0)return next;
 inc('wins');
 if(row.first===0)inc('lead');
 if(row.first===1)inc('follow');
 if(row.shields===0)inc('bare');
 if(row.ownTurns>0&&row.ownTurns<=3)inc('speed');
 if(row.ranked)inc('ranked');
 if(row.legend)inc('legends');
 if(row.boss)inc('bosses');
 if(row.strongest)inc('strongest');
 if(row.strongest&&row.expert===true)inc('expert');
 const colors=[...new Set((Array.isArray(row.colors)?row.colors:[]).filter(c=>Object.hasOwn(colorKeys,c)))];
 if(colors.length===1)inc(colorKeys[colors[0]]);
 if([2,3,5].includes(colors.length))inc('colors'+colors.length);
 for(const [key,,,test] of hidden)if(test(row))next[key]=1;
 return next;
}
// Reconstruct only facts actually retained in older saves. Keep lifetime counters beyond the 200-game log.
export function restoreHonorStats(stats,games){
 if(!stats||typeof stats!=='object'||Array.isArray(stats))return games.reduce(countHonorGame,{});
 return Object.fromEntries(honorList.filter(h=>amount(stats[h.metric])).map(h=>[h.metric,stats[h.metric]]));
}
export function honorProgress(data,facts={}){
 const progress={...data.honorStats,points:data.points};
 for(const [metric,n] of Object.entries(facts))progress[metric]=Math.max(amount(progress[metric]),amount(n));
 return progress;
}
export function unlockHonors(data,facts,now=Date.now()){
 const progress=honorProgress(data,facts),owned=new Set(data.achievements);
 const added=honorList.filter(h=>!owned.has(h.id)&&progress[h.metric]>=h.target);
 if(!added.length)return data;
 const earnedAt={...data.earnedAt};
 for(const h of added)earnedAt[h.id]=now;
 return {...data,honorsInitialized:true,earnedAt,achievements:[...owned,...added.map(h=>h.id)]};
}

// Unknown dates (including legacy awards) stay unknown, even if the account is imported today.
export function honorDates(ids,dates){
 const valid=ids.filter(id=>findHonor(id)&&Number.isSafeInteger(dates?.[id])&&dates[id]>0&&dates[id]<=8640000000000000);
 return Object.fromEntries(valid.map(id=>[id,dates[id]]));
}
export function mergeHonors(local,remote,preferCloud=false){
 const ids=source=>Array.isArray(source?.achievements)?source.achievements.filter(id=>findHonor(id)):[];
 const a=ids(local),b=ids(remote),achievements=[...new Set([...a,...b])].sort();
 const earnedAt=honorDates(a,local?.earnedAt),other=honorDates(b,remote?.earnedAt);
 for(const [id,stamp] of Object.entries(other))earnedAt[id]=Math.min(earnedAt[id]||Infinity,stamp);
 const from=preferCloud&&remote?remote:local;
 return {version:1,achievements,earnedAt,equipped:ids(from).includes(from?.equipped)?from.equipped:''};
}
export function applyHonors(data,cloud){
 const merged=mergeHonors(data,cloud,true);
 const ids=[...new Set([...data.achievements,...merged.achievements])];
 ids.sort((a,b)=>(merged.earnedAt[a]||0)-(merged.earnedAt[b]||0));
 return {...data,achievements:ids,equipped:merged.equipped,earnedAt:merged.earnedAt};
}
export function nextHonors(data,facts){
 const progress=honorProgress(data,facts),seen=new Set();
 return honorList.filter(h=>!h.secret&&!data.achievements.includes(h.id)&&!seen.has(h.metric)&&seen.add(h.metric))
  .map(h=>{
   const left=h.target-(progress[h.metric]||0);
   const unit=h.metric.startsWith('era-')||h.metric.startsWith('mastered-')?'人':
    ({points:'pt',games:'戦',hours:'時間',heroes:'人',legendBosses:'人',mastered:'人',streak:'連勝'}[h.metric]||'勝');
   return {...h,left,unit,ratio:1-left/h.target};
  }).filter(h=>h.left>0&&(!(h.metric.startsWith('era-')||h.metric.startsWith('mastered-'))||h.ratio>0))
  .sort((a,b)=>b.ratio-a.ratio||a.left-b.left).slice(0,3);
}
