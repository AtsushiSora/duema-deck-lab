import {escapeHTML as e} from './assets/shared.js';

export function bulletin({release,issues},path){
 const day=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
 const ids=new Set();
 if(!day(release.date)||!/^[-a-z0-9]+$/.test(release.id)||path!=='/cards/'+release.id+'/')throw Error('新弾の案内と特集ページを確認してください');
 const entries=issues.toSorted((a,b)=>b.date.localeCompare(a.date)).map(row=>{
  const {id,title,date,status,note}=row;
  if(!day(date)||!title||!note||!/^[-A-Z0-9]+$/.test(id)||ids.has(id)||!['確認中','対応中','修正済み'].includes(status))throw Error('不具合の公開情報を確認してください');
  ids.add(id);
  return `<section class="issue-row" id="issue-${id}"><small><time>${date}</time>　${id}</small>
   <b data-fixed="${status==='修正済み'}">${status}</b><h3>${e(title)}</h3><p>${e(note)}</p></section>`;
 });
 return `<a class="release-news" href="${path}"><small>新弾特集　${release.date} 発売</small><strong>${e(release.name)} の収録カードを見る →</strong></a>
 <h2 id="issues">対戦の不具合・修正履歴</h2>
 <p>確認中、対応中、修正済みの順に更新します。個別のメールの内容は掲載しません。</p>
 ${entries.join('')||'<p>掲載中の項目はありません。</p>'}`;
}
