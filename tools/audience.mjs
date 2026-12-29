// Render locally only. Accept the JSON results of guide/acquisition.sql, never individual events.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const modes={cpu:'CPU対戦',streak:'連勝チャレンジ',legend:'レジェンド',strongest:'最強CPU',cup:'トーナメント',rank:'CPU対戦（旧）',event:'大会・新弾',friend:'友達と対戦',random:'ランダム対戦'};
const rate=(v,n)=>n&&v!=null?(100*v/n).toFixed(1)+'%':'未計測';
export function dashboard(data){
 const rows=data[0]?.results??data.results??data;
 const days=rows.filter(r=>r.kind==='day').sort((a,b)=>a.label.localeCompare(b.label));
 const matches=rows.filter(r=>r.kind==='mode').sort((a,b)=>b.total-a.total);
 if(days.length!==7||days.some((d,i)=>!/^\d{4}-\d\d-\d\d$/.test(d.label)||!Number.isFinite(Date.parse(d.label))||Date.parse(d.label)-Date.parse(days[0].label)!==86400000*i)||
 rows.some(row=>['total','fresh','played','starts'].some(k=>row[k]!=null&&(!Number.isSafeInteger(row[k])||row[k]<0)))||
 matches.some(m=>!Object.hasOwn(modes,m.label)))throw Error('集計結果と期間を確認してください');
 const known=days.filter(d=>d.total!=null),sum=k=>known.reduce((n,d)=>n+d[k],0);
 const avg=known.length===7?sum('total')/7:null;
 const cards=[['1日平均',avg==null?'未集計':avg.toFixed(1)],['初観測 / 日',avg==null?'未集計':(sum('fresh')/7).toFixed(1)],['再訪 / 日',avg==null?'未集計':((sum('total')-sum('fresh'))/7).toFixed(1)],['100まで',avg==null?'—':Math.max(0,100-avg).toFixed(1)],['初日対戦完了',avg==null?'未集計':rate(sum('starts'),sum('fresh'))]];
 for(const [key,label] of [['d1','翌日再訪'],['d7','7日後の再訪'],['guide','紹介からアプリへ']]){
  const r=rows.find(d=>d.kind==='rate'&&d.label===key);
  cards.push([label,avg==null?'未集計':rate(r?.starts,r?.total)+(r?.total?' ('+r.starts+'/'+r.total+')':'')]);
 }
 return `<!doctype html><html lang="ja"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>利用状況 | デッキラボ</title>
 <style>body{max-width:900px;margin:auto;padding:4vw;background:#091825;color:#eff7ff;font:15px/1.6 system-ui}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:10px}article{padding:16px;background:#132c3c;border-radius:14px}strong{display:block;font-size:21px;color:#8aefdb}table{width:100%;font-variant-numeric:tabular-nums}td,th{padding:7px 3px;text-align:right;border-bottom:1px solid #345161}td:first-child,th:first-child{text-align:left}progress{accent-color:#39d4bb;width:100%}small{color:#bfd5e7}</style>
 <h1>1日100人への進捗</h1><p>${days[0].label} 〜 ${days[6].label}（日本時間）　記録あり ${known.length}/7日</p>
 <section>${cards.map(([label,n])=>'<article>'+label+'<strong>'+n+'</strong></article>').join('')}</section>
 ${avg==null?'<p>未記録日はゼロとせず、7日分がそろうまで平均は保留します。</p>':'<progress aria-label="100までの進捗" max="100" value="'+avg+'"></progress>'}
 <table><tr><th>日付</th><th>利用</th><th>初観測</th><th>再訪</th><th>対戦完了</th></tr>${days.map(d=>'<tr><td>'+d.label.slice(5)+'</td>'+[d.total,d.fresh,d.total==null?null:d.total-d.fresh,d.played].map(n=>'<td>'+(n??'—')+'</td>').join('')+'</tr>').join('')}</table>
 <h2>モード別の対戦完了</h2>${matches.map(m=>'<p>'+modes[m.label]+'　'+m.total+'ブラウザ・'+m.starts+'戦</p>').join('')||'未計測'}
 <p><small>同意したブラウザのみ。初観測は保存されている記録内での初回です。実人数とは異なります。再訪率は対象日を迎えた初観測者、紹介からの移動率は追加同意した紹介閲覧者が分母です。オンライン対戦の完了は片側のみの記録です。</small></p></html>`;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(dashboard(JSON.parse(readFileSync(process.argv[2],'utf8'))));
