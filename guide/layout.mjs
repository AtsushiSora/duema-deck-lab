import previews from './page-covers.json' with {type:'json'};
import {escapeHTML as e,cardPath,bookmark} from './assets/shared.js';
export const paths={1:'/',2:'/guides/sleeves/',3:'/guides/deck-cases/',4:'/guides/storage/',5:'/about/',8:'/guides/measure/',9:'/privacy/',10:'/contact/',13:'/cards/guide/',14:'/decks/starter/',15:'/decks/dm24-sd2/',16:'/decks/meta/',17:'/decks/beginner/',18:'/decks/budget/',19:'/guides/playmats/',20:'/terms/',21:'/cards/dm26rp4/',22:'/cards/ranking/',23:'/cards/compare/',24:'/faq/',25:'/updates/',26:'/decks/solo/',27:'/decks/free-play/',28:'/decks/cpu/',29:'/decks/simulator/',30:'/decks/diagnosis/',31:'/decks/online/',32:'/decks/streak/',33:'/decks/legend/'};
export const origin='https://duema-deck-lab.com';
const nav={'/':'おすすめ','/cards/':'カード','/decks/':'デッキ','/guides/':'サプライ'};
export const brandName='デュエマデッキラボ';
const tagline='カード・デッキ・サプライ';
const brand=brandName+'｜'+tagline;
const logo=icon=>`<a class="brand" href="/" aria-label="${brand}"><img width="56" height="46" alt="" src="/${icon}.svg"><span>${brandName}<small>${tagline}</small></span></a>`;
const savedURL='/cards/?saved=1';
const navigation=[
  ['/','ホーム','M3 10 12 2l9 8v11h-6v-7H9v7H3Z'],
  ['/cards/','カード検索','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'],
  ['/decks/','デッキ','M3 5l10-2 3 16-10 2zM16 5l6 2-3 13-2-.5'],
  [savedURL,'お気に入り','M12 21C-8 8 7-1 12 7c5-8 20 1 0 14Z']
];
function siteHeader(path,current){
  const tabs=Object.entries(nav).map(([k,v])=>`<a href="${k}" ${[path,current].includes(k)?'aria-current="page"':''}>${v}</a>`).join('');
  return `<header><div class="wrap masthead"><button type="button" class="guide-back" aria-label="前の画面に戻る" hidden><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${logo('dragon')}
    <details id="menu"><summary aria-label="メニュー"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg></summary>
    <nav aria-label="メニュー"><a href="${savedURL}">お気に入り</a><a href="/cards/events/">大会採用カード</a><a href="/decks/#collection">所持カード</a><a href="/decks/list/">購入リスト</a><a href="/guides/measure/">採寸メモ</a><a href="/about/">このサイトについて</a><a href="/faq/">よくある質問</a><a href="/contact/">お問い合わせ</a><a href="/updates/" data-news-link data-release="${e(paths[21].split('/')[2])}">お知らせ・修正状況</a><label class="theme-setting">配色<select id="theme-choice"><option value="auto">端末に合わせる</option><option value="light">ライト</option><option value="dark">ダーク</option></select></label></nav></details>
    ${path==='/'?`<form action="/cards/" role="search">${search}</form>`:''}
    <nav class="tabs" aria-label="カテゴリ">${tabs}</nav></div></header>`;
}
function shortcuts(current){
  return '<nav class="dock" aria-label="ショートカット">'+navigation.map(([url,label,d])=>
    `<a href="${url}" ${url===current?'aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>${label}</a>`).join('')+'</nav>';
}
function shareLinks(path,title){
  const entry=previews[path]||(/^\/decks\/(winners|practice|meta)\/[^/]+\/$/.test(path)?[null,title.split('｜')[0]]:null);
  if(!entry)return '';
  const label=path.startsWith('/decks/winners/')?'大会の優勝デッキをチェック':path===paths[21]?'新弾の注目カードをチェック':path.startsWith('/decks/meta/')?'デッキの回し方と対策を確認':'デュエマデッキラボでチェック';
  const text=entry[1]+'｜'+label+' #デュエマ';
  const url=origin+path;
  return '<details class="share-story"><summary>このページを共有</summary><p>'+e(text)+'</p>'+
    '<a rel="noopener noreferrer" target="_blank" href="https://twitter.com/intent/tweet?'+e(new URLSearchParams({text,url}).toString())+'">Xで共有 ↗</a>　'+
    '<a rel="noopener noreferrer" target="_blank" href="https://line.me/R/share?text='+encodeURIComponent(text+'\n'+url)+'">LINEで送る ↗</a><div class="share-tools" hidden><button type="button" class="sub" data-post-copy>投稿文をコピー</button><button type="button" class="sub" data-post-image>紹介画像を保存</button></div><small role="status"></small></details>';
}
export function page(path,title,desc,main,index=true){
  const current=Object.keys(nav).find(k=>k!=='/'&&path.startsWith(k));
  const section=current?.slice(1,-1);
  const cover=previews[path]?.[0]||(section?'cover-'+section+'.png':'share.jpg');
  const caption=({cards:'カードを探す',decks:'デッキを組む',guides:'サプライを選ぶ'})[section]||'次の一枚が、勝負を変える。';
  const name=e(path==='/'?title:title+'｜'+brandName);
  const trail=[['/','ホーム']];
  if(current&&current!==path)trail.push([current,nav[current]]);
  if(path.startsWith('/cards/sets/')&&path!=='/cards/sets/'||path===paths[21])trail.push(['/cards/sets/','歴代パック・デッキ']);
  if(path.startsWith(paths[16])&&path!==paths[16])trail.push([paths[16],'環境デッキ']);
  if(path!=='/')trail.push([path,title.split('｜')[0]]);
  const schema=path==='/'?{'@type':'WebSite',name:brand,url:origin+'/'}:{
    '@type':'BreadcrumbList',
    itemListElement:trail.map(([url,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+url}))
  };
  const json=JSON.stringify({'@context':'https://schema.org',...schema}).replaceAll('<','\\u003c');
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title><meta name="description" content="${e(desc)}">${index?'':'<meta name="robots" content="noindex,follow">'}
<link rel="canonical" href="${origin+path}"><meta property="og:title" content="${name}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${origin}/${cover}"><meta property="og:image:alt" content="${brandName}　${e(previews[path]?.[1]||caption)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="ja_JP"><meta property="og:site_name" content="${brandName}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${name}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${origin}/${cover}"><meta name="twitter:image:alt" content="${e(title)}"><script type="application/ld+json">${json}</script><meta property="og:url" content="${origin+path}"><meta property="og:type" content="${path==='/'?'website':'article'}">
<link rel="icon" href="/mark.svg">${path==='/'?'<link rel="preload" as="image" href="/sky.jpg">':''}<link rel="stylesheet" href="/style.css"><link rel="modulepreload" href="/shared.js"><link rel="modulepreload" href="/catalog.js"><link rel="modulepreload" href="/client.js">${path==='/cards/'?['reading','market','discover','navigation','collection'].map(file=>'<link rel="modulepreload" href="/'+file+'.js">').join(''):''}<script type="module" src="/client.js"></script></head>
<body>${siteHeader(path,current)}
<main class="wrap">${path==='/'?'':`<div class="crumb">${trail.map(([url,label])=>url===path?e(label):`<a href="${url}">${e(label)}</a>`).join(" / ")}</div>`}${main}${shareLinks(path,title)}</main>
<footer><div class="wrap">${logo('mark')}<nav><a href="/about/">このサイトについて</a><a href="/terms/">利用規約</a><a href="/privacy/">プライバシー</a><a href="/faq/">よくある質問</a><a href="/contact/">お問い合わせ</a><a href="/updates/">お知らせ・修正状況</a></nav><small>個人運営の非公式ガイドです。商品の価格・在庫・送料は販売店でご確認ください。</small></div></footer>${shortcuts(current||path)}<div id="feedback" role="status"></div></body></html>`;
}
const items={17:['初心者向け','最初の2ターンを練習'],18:['低予算デッキ','2,000円で選ぶ'],16:['環境デッキ','入賞数と40枚のレシピ'],14:['構築済みデッキ','攻め・守り・技を比較'],15:['40枚の構築例','守りの王道を1枚変更'],13:['6枚の使い方','相性のよい組み合わせ'],2:['スリーブ','サイズと必要枚数'],3:['デッキケース','束の厚みを測る'],4:['ストレージ','収納ボックスの容量を比べる'],19:['プレイマット','机に合う大きさ'],8:['採寸メモ','買い物前にコピー']};
export function grid(ids){
  return '<div class="grid">'+ids.map(id=>`<a href="${paths[id]}" class="item" data-topic="${id}"><span><b>${items[id][0]}</b><small>${items[id][1]}</small></span><i>›</i></a>`).join('')+'</div>';
}
export const search=`<div class="search"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/></svg><input type="search" name="q" aria-label="カード名・種族・能力名・収録番号" placeholder="カード名・収録番号"><button>検索</button></div>`;
export const headline=(en,ja,link='',label='すべて見る')=>`<div class="heading"><div><small>${en}</small><h2>${ja}</h2></div>${link?`<a href="${link}">${label}　→</a>`:''}</div>`;
const features=[
  [13,'次の一枚が、','勝負を変える。'],
  [17,'はじめての','デッキ選び'],
  [18,'予算2,000円で','デッキを選ぼう']
];
const supplies=[2,3,4,19].map(id=>[id,items[id][0]]);
// Approved image links are appended in publication order. This is not the card release date.
export function spotlightCandidates(rankedCards,cardImages,evidence,deckCount){
  if(!cardImages.size)return [];
  const order=new Map([...cardImages.keys()].map((id,i)=>[id,i]));
  const all=[];
  for(const card of rankedCards){
    const editions=[card.id,...card.prints].filter(id=>cardImages.has(id));
    if(!editions.length)continue;
    // A reprint must not reset a card's listing order or change the preferred available art.
    const added=Math.min(...editions.map(id=>order.get(id)));
    const matches=evidence.get(card.id)||[];
    const wins=matches.filter(({d})=>d.result==='優勝');
    const year=Math.max(0,...wins.map(({d})=>d.year));
    all.push({card,edition:editions[0],adoptions:matches.length,added,year,wins:wins.filter(({d})=>d.year===year).length});
  }
  const latest=Math.max(0,...all.map(r=>r.year));
  const winners=latest?all.filter(r=>r.year===latest).sort((a,b)=>b.wins-a.wins||a.added-b.added).slice(0,21):[];
  const remaining=all.filter(r=>!winners.includes(r));
  const frequent=remaining.filter(r=>r.adoptions>=4).sort((a,b)=>b.adoptions-a.adoptions).slice(0,14);
  const recent=remaining.filter(r=>!frequent.includes(r)).sort((a,b)=>b.added-a.added).slice(0,14);
  return [...winners.map(r=>({...r,group:'winner',reason:r.year+'年度 優勝デッキ採用'})),
    ...frequent.map(r=>({...r,group:'frequent',reason:`大会採用 ${r.adoptions}/${deckCount}デッキ`})),
    ...recent.map(r=>({...r,group:'recent',reason:'新着の商品画像'}))];
}
export function spotTemplate({card:{id,name,civ,type},edition,group,reason},image,source=''){
    return `<template data-spot="${group}"><div class="spot">
      <div class="spot-product">${image}<small>楽天市場 ↗</small></div>
      <div class="spot-info"><a class="spot-detail" href="${cardPath(id)}?print=${encodeURIComponent(edition)}"><strong class="spot-reason">${e(reason)}</strong><b>${e(name)}</b><small>${e(civ)}・${e(type)}</small><span>詳細を見る ›</span></a>
      ${source}</div>
      ${bookmark(id,name)}</div></template>`;
}
export function home(rankedCards,cardImages,evidence=new Map(),deckCount=0,catalogStamp='',release='',picks=''){
  const slides=features.map(([id,line1,line2])=>`<a class="slide" href="${paths[id]}">
    <span><strong>${line1}<br>${line2}</strong><span class="feature-link">特集を見る <i>›</i></span></span></a>`).join('');
  const dots=features.map(([,a,b],i)=>`<button type="button" aria-label="${a+b}" aria-current="${i===0}"></button>`).join('');
  const cats=supplies.map(([id,label],i)=>`<a href="${paths[id]}"><span class="product-art art${i}"></span>${label}</a>`).join('');
  const spots=spotlightCandidates(rankedCards,cardImages,evidence,deckCount)
    .map(pick=>spotTemplate(pick,cardImages.get(pick.edition)));
  return `<h1 class="sr-only">${brand}</h1>
    <div class="cover"><section class="carousel" aria-label="特集"><div class="slides">${slides}</div><div class="indicators" hidden>${dots}</div></section>
    <nav class="supplies" aria-label="サプライを選ぶ">${cats}</nav></div>
    ${release}
    ${spots.length?`<section class="spotlight" hidden><div class="pick-heading"><h2>注目のカード<b>広告</b></h2><a href="/cards/">一覧へ <i>›</i></a></div>
    <div class="spots"></div><!-- daily-ranking -->${spots.join('')}
    <small>画像から購入すると、当サイトに報酬が入る場合があります。</small></section>`:''}
    <div class="resume-guide"><a href="${savedURL}" id="saved-resume" hidden>お気に入り</a><div id="deck-recent" hidden></div></div>
    <section id="recent" aria-labelledby="recent-title" data-catalog="${e(catalogStamp)}" hidden>
      <div class="heading"><h2 id="recent-title">最近見たカード</h2><button type="button" class="clear-recent">履歴を消す</button></div>
      <div class="recent-strip"></div>
      ${cardImages.size?'<small class="photo-note">商品画像から楽天市場で購入すると、当サイトに報酬が入る場合があります。</small>':''}
    </section>
    <section id="lab-picks" hidden aria-labelledby="lab-picks-title"><h2 id="lab-picks-title">みんなの注目ランキング</h2>
      <small></small><div class="rank-groups"></div></section>
    ${picks}
    ${headline('DECKS','目的からデッキを探す','/decks/')}${grid([17,18,16,14])}`;
}
function inline(text){
  return e(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,target)=>{
    const url=paths[Number(target.slice(0,2))]||target;
    if(!/^(https:\/\/|\/|mailto:)/.test(url))throw Error(target);
    return `<a href="${url}">${label}${url.startsWith('https:')?' ↗':''}</a>`;
  }).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(?:  |\\)\n/g,'<br>');
}
const starterDecks={dm24sd1:'攻めの王道',dm24sd2:'守りの王道',dm25sd1:'技の王道',dm25sd2:'力の王道'};
export function storeLink(label,query,productURL){
  const url=productURL||'https://search.rakuten.co.jp/search/mall/'+encodeURIComponent('デュエマ '+query)+'/';
  return `<a class="btn store-link" href="${e(url)}" aria-label="${e(label)}（${e(query)}）">${e(label)} ↗</a>`;
}
// Only the Markdown subset used by the site's own editorial files.
export function markdown(source,byName){
  const link=name=>byName.has(name)?`<a href="${cardPath(byName.get(name).id)}">${e(name)}</a>`:inline(name);
  return source.trim().split(/\n\s*\n/).map(block=>{
    if(block==='---')return '<hr>';
    const lines=block.split('\n');
    if(block.startsWith('### '))return '<h3>'+link(block.slice(4))+'</h3>';
    if(block.startsWith('## '))return '<h2>'+inline(block.slice(3))+'</h2>';
    if(block.startsWith('|')){
      const rows=lines.map(line=>line.trim().slice(1,-1).split('|').map(x=>x.trim()));
      return '<div class="scroll"><table>'+rows.filter((_,i)=>i!==1).map((row,i)=>'<tr>'+row.map((v,j)=>i?`<td>${j?inline(v):link(v)}</td>`:`<th>${inline(v)}</th>`).join('')+'</tr>').join('')+'</table></div>';
    }
    if(block.startsWith('> '))return '<aside><pre>'+e(lines.map(l=>l.slice(2).trimEnd()).join('\n'))+'</pre><button class="copy">コピーする</button></aside>';
    if(/^(- |\d+\. )/.test(block)){
      const tag=block.startsWith('-')?'ul':'ol';
      return `<${tag}>`+lines.map(l=>'<li>'+inline(l.replace(/^(- |\d+\. )/,''))+'</li>').join('')+`</${tag}>`;
    }
    const product=block.match(/\(https:\/\/dm\.takaratomy\.co\.jp\/product\/(dm\d+sd\d+)\/\)/)?.[1];
    const deck=starterDecks[product];
    const label=block.startsWith('元の構成は')?'楽天市場で元のデッキを検索':'楽天市場でこのデッキを検索';
    const searchDeck=deck?storeLink(label,deck+' '+product.toUpperCase().replace('SD','-SD')):'';
    return '<p>'+inline(block)+'</p>'+searchDeck;
  }).join('\n');
}
