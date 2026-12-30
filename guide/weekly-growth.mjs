// Local only. Accept aggregate D1 results and optional Rakuten totals for matching periods.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const fields='since until reports observed daily_mean goal_days last_gap active new_browsers returning_count entrants started start_pct x_browsers'.split(' ');
const count=x=>Number.isSafeInteger(x)&&x>=0;
function day(x){
 if(typeof x!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x)||!Number.isFinite(Date.parse(x))||
    new Date(x).toISOString().slice(0,10)!==x)throw Error('集計日を確認してください');
 return Date.parse(x)/86400000;
}
export function weeklyGrowth(data,clicks=[]){
 const rows=data?.[0]?.results??data?.results??data;
 if(!Array.isArray(rows)||rows.length!==2||!Array.isArray(clicks))throw Error('直近2週分の集計を指定してください');
 for(const r of rows){
  if(Object.keys(r).length!==fields.length||!fields.every(k=>Object.hasOwn(r,k))||
    day(r.until)-day(r.since)!==6||!count(r.reports)||r.reports>7||!count(r.observed)||r.observed>r.reports||
    fields.slice(4).some(k=>r[k]!==null&&(!Number.isFinite(r[k])||r[k]<0))||
    r.goal_days>r.observed||r.start_pct>100||r.started>r.entrants||r.x_browsers>r.entrants||
    r.active!==null&&r.active!==r.new_browsers+r.returning_count)throw Error('週次集計の項目と件数を確認してください');
 }
 if(day(rows[0].since)-day(rows[1].until)!==1)throw Error('直近の週を先に、連続する2週を指定してください');
 const totals=new Map();
 for(const item of clicks){
  if(Object.keys(item).length!==4||item.measurement!=='decklab'||!count(item.clicks)||totals.has(item.since)||
    !rows.some(r=>item.since===r.since&&item.until===r.until))throw Error('楽天の計測ID、集計期間、クリック数を確認してください');
  totals.set(item.since,item.clicks);
 }
 const show=(v,unit='')=>v==null?'未計測':v+unit;
 return rows.map(r=>[
  '## '+r.since+' 〜 '+r.until,
  '日次集計 '+r.reports+'/7日　利用記録あり '+r.observed+'日',
  '1日平均 '+show(r.daily_mean)+'（利用記録のある日）　100以上 '+(r.observed?r.goal_days+'日':'未計測')+'　最終日の目標まで '+show(r.last_gap),
  'アプリ利用 '+show(r.active)+'　初観測 '+show(r.new_browsers)+'　再訪 '+show(r.returning_count),
  'サイト訪問 '+show(r.entrants)+'　対戦開始 '+show(r.started)+'　開始率 '+show(r.start_pct,'%'),
  'X専用リンクから '+show(r.x_browsers)+'　楽天クリック '+show(totals.get(r.since)),
  r.reports<7?'集計期間に欠測あり。前週との単純比較はできません。':''
 ].filter(Boolean).join('\n')).join('\n\n')+'\n\n利用状況は任意参加のブラウザ単位。楽天は計測ID別のクリック数です。';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const load=file=>JSON.parse(readFileSync(file,'utf8'));
 console.log(weeklyGrowth(load(process.argv[2]),process.argv[3]?load(process.argv[3]):[]));
}
