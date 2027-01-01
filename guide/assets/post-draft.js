// Only the public page and its published list are used, never a viewer's private collection.
export function draftLink(base,day,seed){
 const url=new URL(base);
 url.searchParams.set('dlx',day.replaceAll('-','')+'-deck-'+seed.toString(16).padStart(8,'0'));
 return url.href;
}
export function prepareStory(story){
 const jump=story.querySelector('a'),status=story.querySelector('[role=status]');
 const intent=new URL(jump.href);
 const day=new Date(Date.now()+32400000).toISOString().slice(0,10);
 const link=draftLink(intent.searchParams.get('url'),day,crypto.getRandomValues(new Uint32Array(1))[0]);
 const rows=[...document.querySelectorAll('.recipe-view:first-of-type .recipe-unit a')];
 const cards=(rows.length?rows:[...document.querySelectorAll('.recipe-unit a')]).map(a=>({
   name:a.querySelector('span')?.textContent,n:Number(a.querySelector('b')?.textContent.slice(1))
 })).filter(r=>r.name&&r.n).sort((a,b)=>b.n-a.n).slice(0,3);
 const path=location.pathname,release=path==='/cards/dm26rp4/',win=path.startsWith('/decks/winners/');
 const title=document.querySelector('h1')?.textContent.trim()||document.title;
 const label=win?'大会優勝デッキ':release?'新弾ピックアップ':cards.length?'デッキ紹介':'デュエマデッキラボ';
 const note=win||cards.length?cards.map(r=>r.name+' ×'+r.n).join('、'):release?'注目カードの使い方と収録リストをチェック！':'';
 const copy=note?'【'+label+'】'+Array.from(title).slice(0,42).join('')+'\n'+Array.from(note).slice(0,60).join('')+'\n#デュエマ':intent.searchParams.get('text');
 story.querySelector('p').textContent=copy;
 intent.searchParams.set('text',copy);intent.searchParams.set('url',link);jump.href=intent.href;
 const tools=story.querySelector('.share-tools');tools.hidden=false;
 tools.querySelector('[data-post-copy]').onclick=async()=>{
   const text=copy+'\n'+link;
   try{await navigator.clipboard.writeText(text);status.textContent='投稿文とリンクをコピーしました。'}
   catch{status.textContent=text;}
 };
 tools.querySelector('[data-post-image]').onclick=()=>{
  try{
   const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=675;
   const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,1200,675);
   bg.addColorStop(0,'#071d45');bg.addColorStop(1,'#1647a0');
   ctx.fillStyle=bg;ctx.fillRect(0,0,1200,675);
   ctx.fillStyle='#72fcda';ctx.fillRect(68,67,10,44);
   ctx.font='bold 38px sans-serif';ctx.fillText(label,104,104,1000);
   ctx.fillStyle='white';ctx.font='bold 64px sans-serif';
   const chars=Array.from(title);
   ctx.fillText(chars.slice(0,16).join(''),68,218,1060);
   ctx.fillText(chars.slice(16,32).join('')+(chars.length>32?'…':''),68,296,1060);
   const lines=cards.length?cards.map(c=>c.name+'　×'+c.n):[note||'使い方をデュエマデッキラボでチェック'];
   ctx.font='bold 38px sans-serif';
   lines.forEach((line,i)=>{ctx.fillStyle='#ffdd81';ctx.fillText('0'+(i+1),68,393+66*i);ctx.fillStyle='#edf6ff';ctx.fillText(line,154,393+66*i,965)});
   ctx.fillStyle='#d5f5ff';ctx.font='32px sans-serif';ctx.fillText('デュエマデッキラボ   /   duema-deck-lab.com',68,612);
   const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='decklab-'+day+'.png';a.click();
   status.textContent='投稿するときに保存した画像を添付できます。';
  }catch{status.textContent='画像を作成できませんでした。投稿文をコピーできます。'}
 };
}
