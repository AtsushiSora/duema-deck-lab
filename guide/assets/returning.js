import {jstDay} from './shared.js';

// Use edition and publication IDs only. Never store a profile or a timestamp.
export function news(root,storage){
  const key='guide.seenEditions.v1';
  const links=[...root.querySelectorAll('[data-edition-key]')];
  try{
    const seen=JSON.parse(storage.getItem(key)||'null');
    const current=links.map(a=>a.dataset.editionKey);
    if(Array.isArray(seen))for(const [i,a] of links.entries()){
      if(seen.includes(current[i]))continue;
      const badge=document.createElement('span');
      badge.className='new-badge';badge.textContent='前回から更新';
      a.prepend(badge);
    }
    storage.setItem(key,JSON.stringify(current));
  }catch{/* Storage is optional. */}
}

export async function rankings(root){
  try{
    const response=await fetch('/api/highlights',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)});
    if(!response.ok)return;
    const data=await response.json();
    const now=Date.now();
    if(!data?.groups||data.until!==jstDay(now-86400000))return;
    const container=root.querySelector('.rank-groups');
    const sections=[];
    for(const [key,title] of [['card','閲覧されたカード'],['recipe','閲覧されたデッキ'],['rising','閲覧が増えたカード'],['item','楽天へのクリック']]){
      const rows=data.groups[key];
      if(!Array.isArray(rows))continue;
      const box=document.createElement('section'),head=document.createElement('h3'),list=document.createElement('ol');
      head.textContent=title;
      for(const r of rows.slice(0,3)){
        if(typeof r?.name!=='string'||typeof r.href!=='string'||!/^\/(cards|decks|guides)\/[a-z0-9_/-]+\/(?:\?print=[a-z0-9_+-]+)?$/i.test(r.href))continue;
        const li=document.createElement('li'),a=document.createElement('a');
        a.textContent=r.name;a.href=r.href;li.append(a);list.append(li);
      }
      if(list.children.length<2)continue;
      box.append(head,list);sections.push(box);
    }
    container.replaceChildren(...sections);
    root.querySelector('small').textContent=jstDay(now-7*86400000)+' 〜 '+data.until+'（日本時間）・サイト内の閲覧とクリックを集計。増加は前の7日間との差です。購入件数は含みません。';
    root.hidden=!sections.length;
  }catch{/* No sample data or invented rankings on an error. */}
}
