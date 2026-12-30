// Compare the Search Console totals for two complete weeks. Do not combine brand spellings or average daily positions.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {lessons} from './search-practice.mjs';
import {cardPath} from './assets/shared.js';
import {metaPages} from './meta.mjs';

export const searchTargets=['デュエマデッキラボ','デュエマ・デッキラボ','/',...metaPages,...Object.keys(lessons).map(cardPath),'デュエマ 無料対戦','デュエマ 無料 対戦','デュエマ 一人回し シミュレーター','デュエマラボ','赤零ジョーカーズ 対策','赤ゼロジョーカーズ 対策','赤ゼロジョーカーズ 回し方','デュエマ 一人回し','デュエマ 対戦シミュレーター','デュエマ デッキ診断','/decks/solo/','/decks/free-play/','/decks/diagnosis/','/decks/budget/','/decks/practice/','デュエマ CPU対戦','/decks/cpu/','/decks/online/','/decks/streak/','/decks/legend/'];
const day=86400000;
function start(value){
 const t=Date.parse(value);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==value)throw Error('集計日が不正です');
 return t;
}
function checked({from,to,rows,final}){
 if(final!==true||start(to)-start(from)!==6*day||!Array.isArray(rows))throw Error('集計済みの7日間を指定してください');
 const result=new Map();
 for(const {target,impressions,clicks,position} of rows){
  const valid=n=>n===null||Number.isSafeInteger(n)&&n>=0;
  if(!searchTargets.includes(target)||result.has(target)||!valid(impressions)||!valid(clicks)||
    (impressions!==null&&clicks>impressions)||!(position===null||impressions>0&&Number.isFinite(position)&&position>=1))
    throw Error('対象の重複・集計値・掲載順位を確認してください');
  result.set(target,[position,impressions,clicks,impressions>0&&clicks!=null?100*clicks/impressions:null]);
 }
 return result;
}
export function compareSearch({previous,current}){
 const p=checked(previous),c=checked(current);
 if(start(current.from)-start(previous.to)!==day)throw Error('集計週が連続していません');
 const change=(a,b,rate=false)=>{
  const show=n=>n==null?'未確認':rate?n.toFixed(2)+'%':String(n);
  const delta=a==null||b==null?null:Math.round((b-a)*100)/100;
  return show(a)+' → '+show(b)+(delta==null?'':'（'+(delta>0?'+':'')+delta+(rate?'pt':'')+'）');
 };
 return ['Google検索　'+previous.from+'〜'+previous.to+' → '+current.from+'〜'+current.to,
 '平均掲載順位は数値が小さいほど上位。未確認の項目は順位圏外やゼロとして扱いません。',
 '|検索語またはページ|平均掲載順位|表示回数|クリック数|クリック率|','|---|---:|---:|---:|---:|',
 ...searchTargets.map(k=>'|'+k+'|'+[0,1,2,3].map(i=>change(p.get(k)?.[i],c.get(k)?.[i],i===3)).join('|')+'|')].join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const source=process.argv[2]||new URL('search-week.private.json',import.meta.url);
 console.log(compareSearch(JSON.parse(readFileSync(source,'utf8'))));
}
