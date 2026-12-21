import {escapeHTML as e} from './assets/shared.js';

function versionParts(value){
 if(typeof value!=='string'||!/^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(value))throw Error('対戦アプリのバージョンを確認してください');
 return value.split('.').map(Number);
}

export function bulletin({release,issues},path,version,friendVersion=null){
 const app=versionParts(version);
 const day=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
 const ids=new Set();
 const friend=friendVersion&&versionParts(friendVersion);
 if(!day(release.date)||!/^[-a-z0-9]+$/.test(release.id)||path!=='/cards/'+release.id+'/')throw Error('新弾の案内と特集ページを確認してください');
 const entries=issues.toSorted((a,b)=>b.date.localeCompare(a.date)).map(row=>{
  const {id,title,date,fixedIn,pendingNote}=row;
  let {status,note}=row;
  if(!day(date)||!title||!note||!/^[-A-Z0-9]+$/.test(id)||ids.has(id)||!['確認中','対応中','修正済み'].includes(status))throw Error('不具合の公開情報を確認してください');
  if(status==='修正済み'){
   const required=versionParts(fixedIn);
   const diff=app.findIndex((part,i)=>part!==required[i]);
   if(diff>=0&&app[diff]<required[diff]){
    if(!pendingNote?.trim())throw Error('修正前の案内を確認してください '+id);
    status='対応中';
    note=pendingNote;
   }
  }
  ids.add(id);
  if(friend&&row.friendNote&&status==='修正済み'){
   const required=versionParts(fixedIn);
   const diff=friend.findIndex((n,i)=>n!==required[i]);
   if(diff>=0&&friend[diff]<required[diff]){
    status='友達対戦は対応中';
    note='CPU対戦では修正済みです。'+row.friendNote;
   }
  }
  return `<section class="issue-row" id="issue-${id}"><small><time>${date}</time>　${id}</small>
   <b data-fixed="${status==='修正済み'}">${status}</b><h3>${e(title)}</h3><p>${e(note)}</p></section>`;
 });
 return `<a class="release-news" href="${path}"><small>新弾特集　${release.date} 発売</small><strong>${e(release.name)} の収録カードを見る →</strong></a>
 <h2 id="issues" data-app-version="${version}">対戦の不具合・修正履歴</h2>
 <p>対戦アプリ v${version} の対応状況です。${friend?'<span data-friend-version="'+friendVersion+'">友達対戦には v'+friendVersion+' のルールを使用しています。</span>':''}個別のお問い合わせ内容は掲載しません。</p>
 ${entries.join('')||'<p>掲載中の項目はありません。</p>'}`;
}
