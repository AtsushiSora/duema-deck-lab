import {createHash} from 'node:crypto';
import {weeklyShelf,directory,recipePanel} from './recipe-ui.mjs';
import {bulletin} from './updates.mjs';
import {renderArchive,setHistory,quantities} from './set-archive.mjs';
import {addSetPrints,collectSets,archivePath,setPath} from './set-index.mjs';
import {drawLessons} from './draw-tactics.mjs';
import {shieldTags,shieldTag,shieldGuide} from './shield-tactics.mjs';
import {grGuide} from './gr-guide.mjs';
import {createPlaybook} from './playbook.mjs';
import {buildMatchups} from './matchups.mjs';
import {STARTER25_DATA} from '../dist/starter25-data.js';
import {coverage,references,history,records,recordDate} from './events.mjs';
import {readFileSync,readdirSync,mkdirSync,writeFileSync,copyFileSync,existsSync,unlinkSync} from 'node:fs';
import {assets,checkFiles,photoPages} from './output.mjs';
import {gzipSync} from 'node:zlib';
import {pageSize,defaultOrder,defaultCatalog} from './assets/catalog.js';
import {fileURLToPath} from 'node:url';
import {cardPrintings} from '../dist/card-printings.js';
import {escapeHTML as e,cardPath,printingPath,tile,bookmark,recentSummary,resultTile,resultPrinting,productLabel,editionLinks,debutKey,photoSlot} from './assets/shared.js';
import {paths,origin,page,grid,search,headline,home,markdown,storeLink} from './layout.mjs';
import {playAdvice} from './play-guide.mjs';
import {strategyGuide,buildComparisons} from './strategy.mjs';
import {showcase} from './showcase.mjs';
import {renderFeatures,featureLinks,tierGuide,suppliesByDeck} from './features.mjs';
import {weeklyRows,renderMeta,metaDecks,metaPath} from './meta.mjs';
import {rankingCatalog} from './sales.mjs';
import {readAds,destinations,supplyArticles,alternatives} from './ads.mjs';

import {preview,affiliate,adsPath,outputDir} from './edition-mode.mjs';
const verification=preview?'':process.env.GUIDE_SEARCH_VERIFICATION||'';
if(verification&&!/^[a-zA-Z0-9_-]{10,200}$/.test(verification))throw Error('Search Console の確認用文字列を確認してください');
const root=fileURLToPath(new URL('./',import.meta.url));
const read=name=>JSON.parse(readFileSync(root+name,'utf8'));
const content={};
for(const file of readdirSync(root+'content')){
  const [title,...body]=readFileSync(root+'content/'+file,'utf8').trim().split('\n');
  content[Number(file.slice(0,2))]={title:title.slice(2),body:body.join('\n').trim()};
}
const meta=read('metadata.json'), products=read('products.json');
const notes=read('play-notes.json'),strategyNotes=read('strategy-notes.json');
const tips=new Map();
for(const section of content[13].body.split('\n### ').slice(1)){
  const [text,ref]=section.split('[公式のカード詳細を見る]');
  const [name,,...tipsBody]=text.trim().split('\n\n');
  tips.set(name,{text:tipsBody.join('\n\n'),print:ref.match(/\?id=([\w-]+)/)[1]});
}
const details=new Map(read('../dist/details.json').cards.map(c=>[c.id,c]));
// Linked cards split one reverse face's printed fields across multiple entries.
// Complete the guide's copy only, keeping the app data and printing IDs intact.
for(const [id,other] of [['dmpcd03-a01','dmpcd03-a02'],['dmpcd03-a02','dmpcd03-a01'],['dmpcd03-a03','dmpcd03-a01'],['dmex17-001','dmr02-v01']]){
  const face=details.get(id).faces[1],source=details.get(other).faces[1];
  if(face.name!==source.name)throw Error('リンク先が不一致 '+id);
  if(!face.typeText)face.typeText=source.typeText;
  if(face.cost==null){face.cost=source.cost;face.costText=source.costText}
}
const copit=details.get('dmex04-021').faces[1];
if(copit.name!=='101匹コピット大冒険')throw Error('呪文面が不一致');
copit.typeText||='呪文';

// Match only explicit keyword lines, not mentions in another ability.
const keywords=['W・ブレイカー','T・ブレイカー','Q・ブレイカー','スピードアタッカー','ブロッカー','S・トリガー',...shieldTags,'G・ストライク','マッハファイター','スレイヤー','EXライフ','スター進化','ジャストダイバー','革命チェンジ','ガードマン','チャージャー','パワード・ブレイカー','ワールド・ブレイカー','侵略','革命','ガチンコ・ジャッジ','ステイ・バースト','スマッシュ・バースト','ブレイカー','キリフダッシュ','メテオバーン','マナ武装','マナドライブ','ニンジャ・ストライク','タップトリガー','マナ進化','墓地進化','進化','NEO進化','シンパシー','G・ゼロ','フシギバース','ムゲンクライム','アビスラッシュ','エスケープ','パワーアタッカー','エターナル・Ω','サバイバー','ハンティング','ハイパー化','メクレイド','ハイパーエナジー'];
function tagsFor(face){
  const lines=(face.abilityText||'').normalize('NFKC').replace(/S\(シールド\)・トリガー/g,'S・トリガー').split('\n').map(s=>s.replace(/^[■\s]+|^\{GS\} */g,'').trim());
  const variant=shieldTag(face);
  return keywords.filter(k=>shieldTags.includes(k)?variant===k:lines.some(l=>{
    const text=l.split(/[(:　]/)[0].trim();
    return text===k||text===k+' '+k||text===k+k||text.startsWith(k)&&/^([+0-9 -]|―)/.test(text.slice(k.length));
  }));
}
// Normal printings in https://dm.takaratomy.co.jp/product/dm24sd2/ (in set order).
// The guide's edition picker is independent of saved game artwork IDs.
const starter=new Map(['dmrp09-s03','dmex16-021','dmrp05-002','dmbd09-009','dmr18-012',
  'dm16-007','dmex16-072','dm22ex1-062','dm23rp2-045','dm23rp1-070','dmr05-110']
  .map((id,i)=>[id,'dm24sd2-'+String(i+1).padStart(3,'0')]));
// https://dm.takaratomy.co.jp/product/dm24sd1/ lists the 12 regular printings in order.
const attackStarter=new Map(['dmrp18-km2','dmrp06-m01','dmrp02-m02','dm22rp1-006','dmrp07-008','dmrp01-024',
  'dm22rp2-043','dmrp18-083','dmrp01-084','dmrp19-084','dmrp18-085','dm01-100']
  .map((id,i)=>[id,'dm24sd1-'+String(i+1).padStart(3,'0')]));
const attackCounts=[4,1,2,4,4,2,4,4,4,3,4,4];
const setPrints=read('../tools/dm26rp4-editions-2821.json');
const standardNumbers=new Map(setPrints.filter(p=>!p.alternate).map(p=>[p.canonicalId,p.id]));
const rawById=new Map(read('../dist/cards.json').cards.map(card=>[card.id,card]));
// A missing spell civilization must not inherit the creature's color.
for(const [id,{spellFace}] of rawById){
  const spell=details.get(id)?.faces[1];
  if(!spellFace||spell?.typeText!=='呪文'||spell.civilizationText||spell.name!==spellFace.name||spell.cost!==spellFace.cost)continue;
  if(!spellFace.civilizations?.length||spellFace.civ!==spellFace.civilizations.join('/'))continue;
  spell.civilizationText=spellFace.civ;
  spell.civilizations=[...spellFace.civilizations];
}
const strategyDetails=new Map([...details].map(([id,d])=>{
  const abilityText=rawById.get(id)?.abilityErrata?.abilityText;
  return [id,abilityText&&d.faces.length===1?{...d,faces:[{...d.faces[0],abilityText}]}:d];
}));
const cards=[...rawById.values()].filter(c=>!c.deckSelectionError&&c.id!=='dm23bd4-010').map(c=>{
  if(!/^[a-z0-9+$-]+$/i.test(c.id))throw Error(c.id);
  // 61/77 uses ヒョウサン on the printed card. Keep the existing game ID.
  if(c.id==='dm26rp4-061')c={...c,name:setPrints.find(p=>p.id===c.id).name};
  const {faces}=details.get(c.id);
  const prints=cardPrintings(c.id).map(p=>p.id);
  const tip=tips.get(c.name);
  if(tip&&!prints.includes(tip.print))prints.push(tip.print);
  const starterPrint=starter.get(c.id)||attackStarter.get(c.id);
  if(starterPrint&&!prints.includes(starterPrint))prints.push(starterPrint);
  const number=standardNumbers.get(c.id);
  const main=c.type==='cell'&&c.spellFace?faces[1]:faces[0];
  return {id:c.id,...(number&&number!==c.id?{number}:{}),name:c.name,civ:(main!==faces[0]?main.civilizationText:c.civ)||'文明表記なし',cost:main.costText||'—',
    costs:faces.map(f=>f.cost).filter(n=>n!=null),type:faces.map(f=>f.typeText).join(' / '),
    ...(faces.length>1?{faces:faces.map(f=>({...(f.name&&!c.name.includes(f.name)?{faceName:f.name}:{}),type:f.typeText,civ:f.civilizationText||c.civ||'文明表記なし',cost:f.costText||'—',amount:f.cost??null,tags:tagsFor(f),race:f.race||''}))}:{}),
    ...(tip||notes[c.id]?{guide:true}:{}),
    power:faces.map(f=>f.powerText||'—').join(' / '),
    tags:[...new Set(faces.flatMap(tagsFor))],
    race:faces.map(f=>f.race).join(' '),prints:prints.slice(1)};
});
const byName=new Map(cards.map(c=>[c.name,c])), byID=new Map(cards.map(c=>[c.id,c]));
const drawIDs=new Set(drawLessons.flatMap(([, ,ids])=>ids));
const eligible=cards.filter(c=>rawById.get(c.id).limit!==0);
const comparisons=buildComparisons(eligible,strategyDetails);
const playbook=createPlaybook(rawById,byID,metaDecks,tagsFor);
// Keep shop-only reprints on the existing page, even when a listing is paused.
// The battle app's selectable art and saved deck identifiers stay unchanged.
const reserved=new Set(cards.flatMap(c=>[c.id,...c.prints,c.number].filter(Boolean).map(id=>id.toLowerCase())));
for(const [id,cardId] of Object.entries(read('product-printings.json'))){
  const card=byID.get(cardId);
  if(!card||!/^dm[a-z0-9]+-[a-z0-9]+$/i.test(id)||reserved.has(id.toLowerCase()))throw Error('収録番号の重複または不正 '+id);
  card.prints.push(id);
  reserved.add(id.toLowerCase());
}
addSetPrints(byID,reserved,read('../tools/target10000-hidden-print-discovery-2715.json').rows,
  read('../tools/virtual-product-pools-2761.json').products);
const editions=new Set(cards.flatMap(c=>[c.id,...c.prints]));
const {sets,exceptions,earlierPromos}=read('release-dates.json');
function releaseDate(print){
  const id=print.toLowerCase(),set=id.split('-')[0];
  const date=exceptions[id]??sets[set];
  if(date)return date;
  const promo=/^promoy(\d+)$/.exec(set);
  if(promo)return (2001+Number(promo[1]))*10000;
  throw Error('発売時期を release-dates.json に追加してください '+print);
}
for(const card of cards){
  const prints=[card.id,...card.prints];
  if(earlierPromos[card.id])prints.push(earlierPromos[card.id]);
  card.debut=prints.map(releaseDate).reduce((a,b)=>debutKey(a)<=debutKey(b)?a:b);
}
if(byID.size!==cards.length||[...tips.keys()].some(k=>!byName.has(k)))throw Error('Card data changed');
for(const [id,url] of Object.entries(products))if(!editions.has(id)||!url.startsWith('https://item.rakuten.co.jp/'))throw Error(id);
const paused=new Set(read('paused.json'));
for(const id of paused){
  if(!destinations.has(id))throw Error('停止対象が不明 '+id);
  delete products[id];
}
const {ads,cardImages}=readAds(adsPath,editions,paused);
if(affiliate&&!ads.size)throw Error('本番用の楽天広告がありません');
const output=root+outputDir;
mkdirSync(output,{recursive:true});
// Retire the previous generated icon only when it is an unchanged copy.
const oldIcon=output+'/card-fan.svg';
if(existsSync(oldIcon)&&readFileSync(oldIcon).equals(readFileSync(root+'assets/card-fan.svg')))unlinkSync(oldIcon);
for(const file of assets)copyFileSync(root+'assets/'+file,output+'/'+file);
// Avoid rewriting thousands of unchanged card pages in synced workspaces.
function write(file,text){
  const path=output+file;
  try{
    if(readFileSync(path).equals(Buffer.from(text)))return;
  }catch(error){if(error.code!=='ENOENT')throw error}
  writeFileSync(path,text);
}
const urls=[];
function render(path,title,desc,body,index=true){
  const dir=decodeURIComponent(path);
  mkdirSync(output+dir,{recursive:true});
  let html=page(path,title,desc,body,index);
  if(path==='/'&&verification)html=html.replace('</head>','<meta name="google-site-verification" content="'+verification+'"></head>');
  write(dir+'index.html',html);
  if(index)urls.push(origin+path);
}
const count=cards.length.toLocaleString('ja-JP');
// Match historical print IDs without changing the source deck or the app's saved IDs.
const byPrinting=new Map(cards.flatMap(c=>c.prints.map(p=>[p,c.id])));
const tournaments=coverage(records,byID);
const evidence=new Map();
for(const d of records){
  const main=new Map();
  for(const row of d.cards){
    const id=byID.has(row.id)?row.id:byPrinting.get(row.id);
    if(!id)throw Error('大会デッキの収録版が不明 '+row.id);
    main.set(id,(main.get(id)||0)+row.count);
  }
  for(const [id,count] of main){
    if(!evidence.has(id))evidence.set(id,[]);
    evidence.get(id).push({d,count,main});
  }
}
for(const id of [...Object.keys(notes),...Object.keys(strategyNotes)])if(!byID.has(id))throw Error('解説の対象が不明 '+id);
const score=c=>evidence.get(c.id)?.length||0;
const copies=c=>evidence.get(c.id)?.reduce((n,x)=>n+x.count,0)||0;
cards.sort((a,b)=>score(b)-score(a)||copies(b)-copies(a));
const featured=cards.filter(score);
const frequent=new Set(featured.slice(0,50).map(c=>c.id));
import {combos,swaps} from './pairs.mjs';
const matchups=buildMatchups(cards,strategyDetails,tagsFor,new Set(eligible.map(c=>c.id)));
const pairBlocks=new Map();
const pairSections=[[combos,'相性のよい組み合わせ'],[swaps,'役割が近い代替候補']].map(([pairs,title])=>{
  const sections=pairs.map(([a,b,label,why])=>{
    if(!byID.has(a)||!byID.has(b)||a===b||!why)throw Error('組み合わせを確認 '+a+' '+b);
    for(const [id,other] of [[a,b],[b,a]]){
      if(!pairBlocks.has(id))pairBlocks.set(id,[]);
      pairBlocks.get(id).push(`<section><small>${title}　${e(label)}</small>${tile(byID.get(other))}<p>${e(why)}</p></section>`);
    }
    const first=byID.get(a),second=byID.get(b);
    return `<details class="pair" data-color="${e(first.civ.split('/')[0])}">
      <summary>${e(label)}<small>${e(first.name)} ${pairs===combos?'+':'／'} ${e(second.name)}</small></summary>
      <p>${e(why)}</p>${tile(first)}${tile(second)}</details>`;
  });
  return `<details class="pair-section" ${pairs===combos?'open':''}><summary>${title}　${sections.length}組</summary><div class="pair-grid">${sections.join('')}</div></details>`;
}).join('');
const pairLink='<a class="more" href="/decks/pairs/">相性のよいカード・代替候補を見る →</a>';
render('/decks/pairs/','組み合わせと代替カード','一緒に使う順番や、手持ちのカードと入れ替えるときに変わる役割を比べます。',
  '<h1>組み合わせと代替カード</h1><p>手持ちのカードを使って、まず1枚だけ入れ替えてみましょう。文明や役割が変わる例もあります。大会に出る前には<a href="https://dm.takaratomy.co.jp/rule/regulation/">現在の殿堂レギュレーション ↗</a>をご確認ください。</p>'+pairSections);
const archive='<a class="more" href="/cards/events/">大会デッキからカードを探す →</a>';
const groups=[];
for(let i=0;i<featured.length;i+=40){
  const slice=featured.slice(i,i+40);
  groups.push(`<details class="archive" ${i?'':'open'}><summary>${i+1}〜${i+slice.length}件目　採用 ${score(slice[0])}〜${score(slice.at(-1))}件</summary><ol start="${i+1}">${slice.map(c=>`<li><a href="${cardPath(c.id)}">${e(c.name)}</a> <small>${score(c)}件・計${copies(c)}枚</small></li>`).join('')}</ol></details>`);
}
const linkedCards=cards.filter(c=>!score(c)&&tournaments.has(c.id));
const coverageList='<h2>公式の大会リストに掲載されたほかのカード</h2><p>優勝デッキの集計には含めていません。</p>'+
  [...new Set(linkedCards.map(c=>tournaments.get(c.id)[0].year))].sort((a,b)=>b-a).map(year=>{
    const list=linkedCards.filter(c=>tournaments.get(c.id)[0].year===year).sort((a,b)=>a.name.localeCompare(b.name,'ja'));
    return '<details class="archive"><summary>直近の掲載例が'+year+'年度のカード　'+list.length+'種類</summary><ul>'+list.map(c=>'<li><a href="'+cardPath(c.id)+'">'+e(c.name)+'</a></li>').join('')+'</ul></details>';
  }).join('');
render('/cards/events/','大会デッキの採用カード一覧',
  `大会デッキ${records.length}件に入った${featured.length}種類を採用件数順に紹介。各カードから採用枚数や組み合わせを確認できます。`,
  `<h1>大会デッキの採用カード一覧</h1><a href="/cards/ranking/">最新年度の採用ランキング →</a>　<a href="/decks/practice/">大会・新弾の40枚でCPU対戦 →</a><p>2015〜2026年度の大会記録から、当サイトに収録した${records.length}件のメインデッキを集計しました。記録の確認日　<time datetime="${recordDate}">${recordDate}</time>。全${featured.length}種類を採用デッキ数が多い順に、同数なら合計枚数順に掲載しています。</p><p>同じ大会の複数のデッキを含みます。時期やルールが異なるため、現在の流行や勝率はこの数値だけでは判断できません。</p><a href="/decks/meta/">大会での組み合わせの読み方 →</a>${groups.join('')}${coverageList}`);
// Keep ad markup out of the search index and the shopping list.
const catalogRows=defaultCatalog(cards);
const catalogPositions=new Map(catalogRows.map((card,i)=>[card.id,i]));
function neighborPath(i){
  const card=catalogRows[i];
  return card?printingPath(card.id,resultPrinting(card)):'';
}
for(const [index,card] of catalogRows.entries()){
  const ids=[card.id,...card.prints];
  const photos=ids.filter(id=>cardImages.has(id));
  if(photos.length){
    card.photos=photos;
    card.photoPage=Math.floor(index/pageSize);
  }
  const links=ids.filter(id=>products[id]);
  if(links.length)card.products=Object.fromEntries(links.map(id=>[id,products[id]]));
}
// The tournament sort starts with all cards from event lists. Include the last
// partial page's neighbors so even that page needs just one photo index.
const eventLimit=Math.ceil(featured.length/pageSize)*pageSize;
for(const [i,card] of cards.slice(0,eventLimit).entries()){
  if(card.photos)card.tournamentPage=Math.floor(i/pageSize);
}
write('/guide-prices.json','{}');
// Keep the full index for the ranking build and earlier clients.
write('/photo-links.json',JSON.stringify(Object.fromEntries(cardImages)));
for(const {file,ids} of photoPages(cards)){
  write('/'+file,JSON.stringify(Object.fromEntries(ids.map(id=>[id,cardImages.get(id)]))));
}
const catalog=JSON.stringify(cards);
const catalogStamp=createHash('sha256').update(catalog).digest('hex').slice(0,16);
write('/cards.json',catalog);
write('/cards.json.gz',gzipSync(catalog,{level:9}));

const geld=[2,3,4,5].map(n=>byID.get('dm26rp4-SPR'+n));
renderFeatures(render,byID,setPrints,records,evidence,geld);
const week=read('meta-week.json'),release=read('updates.json').release;
const lead=weeklyRows(week,metaDecks)[0];
const winner=records.filter(d=>d.result==='優勝'&&d.checkedAt).sort((a,b)=>b.checkedAt.localeCompare(a.checkedAt)||b.year-a.year)[0];
const supplyTips=new Map([
  [2,'40枚と予備を同じ柄でそろえる'],
  [3,'スリーブを付けた40枚の厚さで選ぶ'],
  [4,'予備のカードと仕切りの分も確保する'],
  [19,'机の幅と奥行きを測ってから選ぶ']
]);
const choice=new Map([
  [2,'黒と透明で裏面の見え方を比較。40枚＋予備を同じ柄で。'],
  [3,'仕切り付きとマグネット式。二重なら束の厚みと内寸を確認。'],
  [4,'HG400は二重で約300枚が目安。仕切りの数も確認。'],
  [19,'黒無地・収納袋付き。机の奥行きと表面の素材を確認。']
]);
function supplyShelf(){
  return '<div class="shelf">'+[...supplyTips].map(([id,tip])=>{
    const {label,key,name}=supplyArticles.get(id);
    const product=ads.get(key);
    return `<section data-topic="${id}" data-sku="${key}"><h2><a href="${paths[id]}">${e(label)} ›</a></h2>${product||''}
      ${!paused.has(key)?'<b>'+e(name)+'</b>':''}<small>${e(paused.has(key)?tip:choice.get(id))}</small>
      <a class="learn-choice" href="${paths[id]}">選び方を見る →</a>
      ${paused.has(key)?storeLink('楽天市場で検索',label):storeLink('楽天市場で見る',name,destinations.get(key))}</section>`;
  }).join('')+'</div>';
}
const digest=`<section class="digest"><h2>大会結果と出典</h2>
  <a data-edition-key="cs-${week.to}-${e(lead.slug)}" href="${metaPath(lead.slug)}"><small>CS入賞数 ${lead.rank}位 ・ ${e(week.from)}〜${e(week.to)}</small><strong>${e(lead.deck.name)}のレシピと対策</strong></a>
  ${winner?`<a data-edition-key="win-${e(winner.id)}" href="${winnerPath(winner.id)}"><small>${e(winner.checkedAt)} 確認 ・ ${e(winner.event)} 優勝</small><strong>${e(winner.name)}</strong></a>`:''}
</section>`;
render('/',...meta[1],home(cards,cardImages,evidence,records.length,catalogStamp,
  `<a class="release-strip" data-edition-key="pack-${e(release.id)}" href="${paths[21]}"><span>新弾特集</span><b>${e(release.name)}</b><small>収録カードを見る ›</small></a>`,
  weeklyShelf(week,weeklyRows(week,metaDecks),byID,3))+digest+'<a class="archive-entry" href="/decks/collections/">大会優勝・新弾採用デッキ <span>目的別の8特集 →</span></a>'+featureLinks()+'<a class="archive-entry" href="/cards/sets/">歴代パック・デッキ特集 <span>発売年で探す →</span></a>'+showcase(geld,byName)+
  headline('SUPPLIES','サプライを選ぶ','/guides/')+supplyShelf()+
  '<article>'+markdown(content[1].body.slice(content[1].body.indexOf('**お店に行く前に**')),byName)+'</article>'+
  (ads.size?'<small>当サイトは楽天アフィリエイトに参加しています。</small>':''));
function select(label,key,items){
  return `<label>${label}<select name="${key}">${items.map((s,i)=>`<option value="${i?s:''}">${s}</option>`).join('')}</select></label>`;
}
render('/cards/','デュエマ カード検索｜カード一覧・収録番号・採用デッキ',`デュエマのカード${count}種類から名前・収録番号・能力で検索。絵柄や再録版を見比べ、カードの使い方、相性のよいカード、大会での採用枚数を確認できます。`,
  `<div class="catalog-title"><h1>カード一覧</h1><a id="my-list" href="/decks/list/" aria-live="polite" hidden>購入リスト</a></div>
  <button id="toggle-filters" class="sub" type="button" aria-controls="filters" aria-expanded="false" hidden>検索条件を開く</button>
  <form id="filters" class="box"><div>${search}</div><div class="order-row">
  <label>並べ替え<select name="order">
    <optgroup label="登場順">
      <option value="${defaultOrder}" selected>初登場が新しい順</option><option value="debut">初登場が古い順</option>
    </optgroup>
    <optgroup label="おすすめ">
      <option value="tournament">大会採用順</option>
      ${cardImages.size?'<option value="photos">画像あり優先</option>':''}
    </optgroup>
    <optgroup label="名前・収録番号">
      <option value="name">名前 昇順</option><option value="name-desc">名前 降順</option>
      <option value="number">収録番号 昇順</option><option value="number-desc">収録番号 降順</option>
    </optgroup>
    <optgroup label="コスト・パワー">
      <option value="cost">低コスト順</option><option value="cost-desc">高コスト順</option>
      <option value="power-desc">高パワー順</option><option value="power">低パワー順</option>
    </optgroup>
    <optgroup label="分類・収録数">
      <option value="civ">文明順</option><option value="type">種類順</option><option value="prints">収録数 多い順</option>
    </optgroup>
  </select></label>
  <button class="sub" id="refine" type="button" aria-expanded="true" aria-controls="refinements" hidden>絞り込み</button></div>
  <div class="filters" id="refinements">
  <div class="civil-select">${select('文明','civ',['すべて','光','水','闇','火','自然','ゼロ','無色','文明表記なし'])}</div>
  ${select('コスト','cost',['すべて',0,1,2,3,4,5,6,7,8,9,'10+'])}
  ${select('種類','type',['すべて','クリーチャー','呪文','フィールド','タマシード','クロスギア','城'])}
  <label class="guided"><input type="checkbox" name="saved" value="1">お気に入り</label>
  <details class="advanced"><summary>能力・種族・多色・パワー</summary>
    <div class="fine-search">
    ${select('能力','ability',['すべて',...keywords.filter(k=>cards.some(c=>c.tags.includes(k)))])}
    <label>種族<input name="race" list="tribes" placeholder="ドラゴンなど" maxlength="60"></label>
    <datalist id="tribes">${[...new Set(cards.flatMap(c=>(c.faces||[c]).flatMap(f=>f.race.split('/').filter(Boolean))))].sort().map(r=>'<option value="'+e(r)+'"></option>').join('')}</datalist>
    <label>パワー下限<input name="minPower" type="number" min="0" inputmode="numeric" placeholder="指定なし"></label>
    <label>パワー上限<input name="maxPower" type="number" min="0" inputmode="numeric" placeholder="指定なし"></label>
    <fieldset><legend>同じ面に含める文明（すべて一致）</legend>${['光','水','闇','火','自然'].map(v=>'<label><input name="color'+v+'" type="checkbox" value="1">'+v+'</label>').join('')}</fieldset>
    </div></details>
  <div class="filter-actions"><button type="reset" class="sub">条件をクリア</button><button type="button" class="sub" id="save-filter">条件を保存</button></div></div>
  <details id="saved-filters" hidden></details></form>
  ${featureLinks(true)}
  <a class="archive-entry" href="${archivePath}">歴代パック・デッキ特集 <span>発売年で探す →</span></a>
  <details id="favorite-drops" hidden><summary></summary><div></div></details>
  <div class="catalog-status"><div class="result-tools"><p id="count" role="status">${count} 件</p>
  <div role="group" aria-label="表示形式">
    <button type="button" data-view="grid" aria-controls="results" aria-pressed="true" aria-label="ショップ" title="ショップ">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>
    </button>
    <button type="button" data-view="list" aria-controls="results" aria-pressed="false" aria-label="リスト" title="リスト">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g fill="currentColor" stroke="none"><circle cx="3" cy="5" r="1.5"/><circle cx="3" cy="12" r="1.5"/><circle cx="3" cy="19" r="1.5"/></g>
        <path d="M8 5h14M8 12h14M8 19h14"/>
      </svg>
    </button>
    <button type="button" data-view="album" aria-controls="results" aria-pressed="false" aria-label="アルバム" title="アルバム">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" stroke="none" d="M2 2h5v5H2zM9.5 2h5v5h-5zM17 2h5v5h-5zM2 9.5h5v5H2zM9.5 9.5h5v5h-5zM17 9.5h5v5h-5zM2 17h5v5H2zM9.5 17h5v5h-5zM17 17h5v5h-5z"/>
      </svg>
    </button>
  </div></div>
  <details><summary>検索のヒント</summary><a class="more" href="/cards/events/">大会デッキから採用カードを探す →</a>
  <p class="lab-tip"><b>ラボドラのヒント</b>　「天門」でも「ヘブンズ・ゲート」が見つかります。絵柄まで指定するなら収録番号を入力してみよう。</p>
  <p class="muted">登場順は登録済みの収録・配布情報のうち最も早い時期が基準です。絵柄を変更しても変わりません。配布月が不明なプロモは各年度（4月〜翌年3月）の最後にまとめます。</p>
  <p class="muted">全カードの「使い方」から「詳しい解説」を開くと、組み合わせや注意点を確認できます。</p>
  <p class="muted">例　<a href="/cards/?q=インフェル%20DM23RP1-TR9">インフェル DM23RP1-TR9</a> のように、名前と番号を空白で区切って探せます。</p>
  <p class="muted">種族・能力・パワー・文明・コスト・種類は同じ面で絞り込みます。天門、ST、シールドトリガーなどの略称でも検索できます。能力名は個別ページの「主な能力」が対象です。大会での採用数は、2015〜2026年の収録デッキ${records.length}件のメインデッキが対象です。</p>
  <p class="muted">収録番号順は一覧に表示中の番号、収録数順は登録された収録番号の数で並べます。パワー順は絞り込んだ面の値を使い、面の指定がなければ最初に記載されたパワーを使います。パワーのないカードは最後に並びます。</p>
  </details></div><div id="results" class="tiles image-grid">${catalogRows.slice(0,pageSize).map(c=>resultTile(c,undefined,defaultOrder)).join('')}</div>
  ${cardImages.size?'<small class="photo-note">商品画像から楽天市場で購入すると、当サイトに報酬が入る場合があります。</small>':''}
  <noscript>検索にはJavaScriptが必要です。</noscript><div class="pager"><button id="prev" disabled>前へ</button><span id="page">1 / ${Math.ceil(cards.length/pageSize)}</span><button id="next">次へ</button></div>`);
const descriptions={
  ...Object.fromEntries([...attackStarter.values()].map((print,i)=>[print,'攻めの王道　'+(i+1)+'/12'])),
  ...Object.fromEntries([...starter.values()].map((print,i)=>[print,'守りの王道　'+(i+1)+'/11'])),
  'dmrp21-007':'7/76　緑の竜とピンクの背景',
  'dm23bd4-018':'18/60　DMRP21と同じ絵柄',
  'dm23ex2-ChoG010':'超G10/超G12　金色の背景',
  'dm23rp1-TR9':'TR9/TR9　銀色の枠と竜',
  'dm26ex3-DCR015':'DCR15/DCR15　水色の枠と緑のフード',
  'dmart23-005':'5/5　ドラムを演奏する人物'
};
const findTag=name=>'<a class="tag" href="/cards/?'+(shieldTags.includes(name)?'ability':'q')+'='+encodeURIComponent(name)+'">'+e(name)+'</a>';
const recipesByCard=new Map();
for(const [slug,deck] of Object.entries(metaDecks)){
  for(const [id,count] of Object.entries(deck.cards)){
    if(!recipesByCard.has(id))recipesByCard.set(id,[]);
    recipesByCard.get(id).push({slug,deck,count});
  }
}
import {createCatalogue} from '../dist/catalogue.js';
import {practiceLibrary,winnerPages,lessons,situation,winnerPath} from './search-practice.mjs';
import {deckActions} from './transfers.mjs';
const registry=createCatalogue(read('../dist/catalogue.json'),[...rawById.values()]);
const transfer=deckActions(registry,byID,byPrinting);
import {offlineDecks as matchLibrary} from '../dist/offline-decks.js';
const practiceDecks=practiceLibrary(matchLibrary,byID,byPrinting,transfer,render);
winnerPages(records,byID,byPrinting,transfer,render);
import {collections} from './explore.mjs';
collections(records,matchLibrary,byID,byPrinting,render);
import {trialBuilder} from '../dist/card-trial.js';
const trialFor=trialBuilder(registry);
function trialLink(id){
  const row=trialFor(id),adopted=practiceDecks.get(id);
  const recipe=adopted?'<a href="'+adopted.path+'">《'+e(adopted.name)+'》で'+adopted.count+'枚採用 ・ 40枚を見る →</a>':'';
  const matchup=adopted?matchLibrary.find(d=>adopted.path==='/decks/practice/'+d.id+'/'):null;
  const actions=matchup?transfer(matchup.name,matchup.cards):'';
  if(!row){
    const play=actions.match(/href="([^"]+\/#play=[^"]+)"/)?.[1];
    return play?'<aside class="trial-cta"><a class="btn" href="'+play+'">採用デッキでCPU対戦 →</a><small>'+recipe+'</small></aside>':recipe;
  }
  const opponent=actions.match(/href="([^"]+\/#versus=[^"]+)"/)?.[1];
  const note=row.base?'体験用に「'+row.base+'」の一部を入れ替えています。':'「'+row.deck.name+'」を使います。';
  return '<aside class="trial-cta"><a class="btn" href="'+origin+'/#trial='+encodeURIComponent(id)+'">このカードでCPU対戦 →</a><small>'+row.copies+'枚入り・ログイン不要<br>'+e(note)+'</small>'+recipe+
    (opponent?'<a class="more" href="'+opponent+'">《'+e(adopted.name)+'》を相手に練習 →</a>':'')+'</aside>';
}
const archiveSets=collectSets(cards,sets,releaseDate);
const editionsFor=setHistory(archiveSets,standardNumbers);
const hostName='ラボドラ';
function cardHint(card,examples){
  const text=card.faces?.length>1?'カード名の下で各面のコストを見比べよう。使いたい面が決まったら「使い方」で動きを確認できます。':
    examples.length?'「採用デッキ」で実際の採用枚数を確認しよう。同じカードでも、デッキによって入れる枚数や役割が変わります。':
    card.prints.length?'好きな絵柄を探すときは収録番号を選ぼう。所持枚数も絵柄ごとに分けて記録できます。':
    '「近い条件のカード」から、同じ文明とコストで役割の違うカードを探してみよう。';
  return '<details class="lab-tip"><summary>'+hostName+'のヒント</summary><p>'+text+'</p></details>';
}
function detail(c){
  const {id,name,civ,prints}=c;
  const position=catalogPositions.get(id);
  const tip=tips.get(name),versions=[id,...prints],matched=c.products||{};
  const promos=versions.map(p=>ads.get(p)).filter(Boolean).join('');
  const {faces,source,checkedAt}=details.get(id);
  const reference=!standardNumbers.has(id)&&source&&!source.startsWith('https://dm.takaratomy.co.jp/card/detail/')?source:'';
  const links=editionLinks(name,c.number||id,matched[id],reference);
  const examples=[...(evidence.get(id)||[])].sort((a,b)=>b.d.year-a.d.year);
  const distribution=new Map();
  for(const {count} of examples)distribution.set(count,(distribution.get(count)||0)+1);
  const breakdown=[...distribution].sort(([a],[b])=>a-b).map(([n,d])=>n+'枚入りが'+d+'件').join('、');
  const summary=examples.length?`収録した大会デッキ${records.length}件のうち${examples.length}件で採用。${breakdown}です。`:'';
  const rows=examples.map(({d,count})=>`<li>${d.result==='優勝'?`<a href="${winnerPath(d.id)}">優勝リスト</a>　`:''}<a href="${e(d.source)}">${e(d.year)}年度　${e(d.event)}　${e(d.result)} ↗</a>　${count}枚</li>`).join('');
  const related=new Map();
  for(const {main} of examples)for(const key of main.keys())if(key!==id)related.set(key,(related.get(key)||0)+1);
  const companions=new Map();
  // Prefer repeated pairings. Resolve ties using the latest actual list, then its copies.
  const partnersByUse=[...related].map(([key,n])=>{
    const recent=examples.find(({main})=>main.has(key));
    return {key,n,year:recent.d.year,copies:recent.main.get(key)};
  }).sort((a,b)=>b.n-a.n||b.year-a.year||b.copies-a.copies||a.key.localeCompare(b.key));
  for(const {key,n,year,copies} of partnersByUse.slice(0,3)){
    companions.set(key,`同時採用 ${n} / ${examples.length}件 ・ ${year}年度の採用例で${copies}枚`);
  }
  for(const [a,b,label] of combos)if(a===id||b===id)companions.set(a===id?b:a,label);
  const comparison=comparisons.get(id);
  const substitutes=new Map();
  for(const [a,b,label,why] of swaps)if(a===id||b===id)substitutes.set(a===id?b:a,label+'　'+why);
  if(comparison&&comparison.other.id!==id&&!substitutes.has(comparison.other.id)){
    if(!comparison.heading)substitutes.set(comparison.other.id,'同じ文明・コストで比較');
    else if(comparison.editorial)substitutes.set(comparison.other.id,comparison.heading);
  }
  function suggestions(select,title){
    if(!select.size)return '';
    const content=[...select].map(([key,reason])=>{
      const other=byID.get(key),print=other.photos?.[0];
      return '<div class="related-item">'+photoSlot(other,print)+'<div>'+tile(other,print)+'<small>'+e(reason)+'</small><a class="pair-review" href="/cards/compare/?pair='+encodeURIComponent(id)+','+encodeURIComponent(key)+'">2枚を比較 →</a></div></div>';
    }).join('');
    return '<h2>'+title+'</h2><div class="tiles related-cards" data-product-photos>'+content+'</div>'+
      (content.includes('data-photo=')?'<small>画像は楽天市場への広告リンクです。購入により当サイトに報酬が入る場合があります。</small>':'');
  }
  const heading=faces.length>1&&name.includes('/')?
    name.split('/').map((part,i)=>`<span>${i?'/':''}${e(part)}</span>`).join(''):e(name);
  const specs=faces.map(f=>{
    const title=faces.length>1&&f.name!==f.typeText?`<h2>${e(f.name||name)}</h2>`:'';
    const values=[['文明',f.civilizationText||civ],['コスト',f.costText],['パワー',f.powerText]].filter(([,v])=>v);
    const traits=[['種族',String(f.race||'').split('/').filter(Boolean)],['主な能力',tagsFor(f)]]
      .filter(([,tags])=>tags.length)
      .map(([label,tags])=>`<div><dt>${label}</dt><dd>${tags.map(findTag).join(' ')}</dd></div>`).join('');
    return `<section class="face">
      <div class="face-heading"><small>${e(f.typeText)}</small>${title}</div>
      <dl class="face-values">${values.map(([k,v])=>`<div><dt>${k}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>
      ${traits?`<dl class="face-traits">${traits}</dl>`:''}
    </section>`;
  }).join('');
  const intro=tip?markdown(tip.text,byName)+'<a href="/cards/guide/">相性のよい組み合わせを読む →</a>':notes[id]?'<p>'+e(notes[id])+'</p>':'';
  // Keep editorial notes separate from generated guidance for search and indexing.
  const gr=grGuide(id,strategyDetails.get(id).faces[0]);
  const defense=faces.map(face=>shieldGuide(id,face));
  const usage=intro||faces.map((face,i)=>{
    const label=faces.length>1?face.name?.split(/\s*\/\s*/)[i]||face.name||face.typeText:'';
    return '<p class="play-advice">'+(label?'<strong>'+e(label)+'</strong>':'')+e(defense[i]?.brief??gr?.brief??playAdvice(face,tagsFor(face)))+'</p>';
  }).join('')+(defense.every(Boolean)?'':'<small>カードの情報から自動作成した使い方の例です。</small>');
  const family=geld.includes(c);
  const browseCost=family?faces[1].cost:c.costs[0];
  const assembly=family?'<section><h2>墓地からゲルドを召喚するには</h2><p>下の４種類を１枚ずつ墓地にそろえ、闇の１コストを支払って合体召喚します。同じ種類を２枚持っていても、別の種類の代わりにはなりません。</p><div class="tiles">'+geld.map(x=>x.id===id?'<p aria-current="page">'+e(x.name)+'（このカード）</p>':tile(x)).join('')+'</div></section>':'';
  const sources=(tournaments.get(id)||[]).filter(row=>!examples.some(x=>x.d.source===row.url));
  const citations=references(sources);
  const adopted=sources[0];
  const mention=adopted&&!examples.length?adopted.title+'での採用例は'+adopted.counts.join('枚・')+'枚。':'';
  const recipes=recipesByCard.get(id)||[];
  const partners=recipes.flatMap(({slug,deck})=>deck.focus.filter(other=>other!==id).map(other=>({other,slug,deck})));
  const focusLinks=[...new Map(partners.map(p=>[p.other,p])).values()].slice(0,3);
  for(const {other,deck} of focusLinks)if(!companions.has(other)&&companions.size<4)companions.set(other,deck.name+'の構築例で採用');
  const pairings=focusLinks.length?`<h2>一緒に使われるキーカード</h2><ul>${focusLinks.map(({other,slug,deck})=>`<li><a href="${cardPath(other)}">${e(byID.get(other).name)}</a>　<a href="${metaPath(slug)}">${e(deck.name)}</a>の構築例で${deck.cards[other]}枚採用</li>`).join('')}</ul>`:'';
  const first=recipes[0];
  const example=recipes.slice(0,2).map(({deck,count})=>deck.name+'の構築例で'+count+'枚').join('、');
  const stats=faces.map(f=>[f.civilizationText||civ,f.costText?'コスト'+f.costText:'',f.typeText].filter(Boolean).join('・')).join(' / ');
  const adoption=examples.length?`掲載した大会デッキ${records.length}件のうち${examples.length}件で採用。`:mention;
  // Pick a real recipe containing both cards; never infer a deck from separate lists.
  let pairingTip='';
  for(const {key,n} of partnersByUse.slice(0,3)){
    const match=recipes.find(r=>r.deck.cards[key]>0);
    if(!match)continue;
    pairingTip=`<aside class="box joint-recipe"><strong>この2枚を使うなら</strong><p><a href="${cardPath(key)}">${e(byID.get(key).name)}</a>と大会で同時採用 ${n} / ${examples.length}件。<br>構築例ではこのカードを${match.count}枚、相方を${match.deck.cards[key]}枚使います。</p><a href="${metaPath(match.slug)}">${e(match.deck.name)}の40枚と回し方を見る →</a></aside>`;
    break;
  }
  const highest=partnersByUse[0],common=highest&&[highest.key,highest.n];
  const observed=common?`<p>大会での組み合わせ　<a href="${cardPath(common[0])}">${e(byID.get(common[0]).name)}</a>と同時採用されたのは、このカードを使った${examples.length}件中${common[1]}件です。<a href="#adoptions">採用例を確認</a></p>`:'';
  const identity=[...new Set([...c.tags,...faces.flatMap(f=>(f.race||'').split('/'))].filter(Boolean))].slice(0,3);
  const keywordNote=identity.length?'特徴は'+identity.join('・')+'。':'';
  const historyList=editionsFor(c);
  const partner=common?.[0]||focusLinks[0]?.other||companions.keys().next().value;
  const together=highest?`《${byID.get(highest.key).name}》と大会デッキ${highest.n}件で同時採用。`:
    partner?'《'+byID.get(partner).name+'》との組み合わせを紹介。':'';
  const practice=practiceDecks.get(id);
  const detailTopic=lessons[id]?.[2]||(first||practice?'採用デッキ':partner?'相性のよいカード':(rows||citations)?'大会採用例':'収録番号');
  const ident=(c.number||id).toUpperCase();
  const illustrated=versions.filter(p=>cardImages.has(p)).length;
  const topics='使い方・'+detailTopic+(partner&&lessons[id]?'・相性':'')+(illustrated>1?'・絵柄比較':matched[id]?'・価格の確認':'');
  const focus=lessons[id]?lessons[id][0].replace(/([^？])$/,'$1。')+lessons[id][1].split('。')[0]+'。':
    example?example+'採用。':practice?practice.name+'で'+practice.count+'枚採用。':together||adoption||keywordNote;
  const intent=versions.length>1?'収録番号'+versions.length+'種類の'+(illustrated>1?'絵柄と':'')+'購入先を比較。':'収録番号は'+ident+'。';
  const ranked=frequent.has(id);
  const spotlight=ranked?'大会デッキ'+examples.length+'件で計'+copies(c)+'枚採用。':'';
  const description=name+'（'+stats+'）。'+spotlight+focus+(partner&&!focus.includes(byID.get(partner).name)?'《'+byID.get(partner).name+'》との組み合わせも紹介。':'')+intent+'使い方と購入先を確認できます。';
  render(cardPath(id),name+(prints.length?'':'（'+ident+'）')+'｜'+topics+(ranked&&!topics.includes('大会')?'・大会採用枚数':''),
    description,
    `<div class="name-row"><h1 id="card-name">${heading}</h1>${bookmark(id,name)}</div>
    <div class="edition-actions">
      <a class="jump-edition" href="#printing" title="絵柄・収録番号と購入先を確認"><span id="current-print">${e((c.number||id).toUpperCase())}</span></a>
      <a class="btn store-link" id="quick-product" hidden></a>
    </div>
    <nav id="neighbor" aria-label="検索結果内を移動" hidden data-page="${1+Math.floor(position/pageSize)}" data-previous="${e(neighborPath(position-1))}" data-next="${e(neighborPath(position+1))}"><button class="sub">‹ 前のカード</button><a href="/cards/">検索結果</a><button class="sub">次のカード ›</button></nav>
    <nav id="read-tabs" aria-label="カード情報" hidden><a href="#basic">基本情報</a><a href="#usage">使い方</a><a href="#adoptions">採用デッキ</a><a href="#printing">購入先</a></nav>
    <div class="detail"><div class="card-media">
    ${promos?`<section class="gallery" id="gallery" aria-label="収録番号ごとの商品画像" hidden>
      ${promos}
      <div class="photo-stage" hidden>
        <div id="edition-ad" aria-live="polite"></div>
        <button type="button" id="photo-prev" aria-label="前の絵柄">‹</button>
        <button type="button" id="photo-next" aria-label="次の絵柄">›</button>
      </div>
      <div class="photo-status"><small id="photo-position" role="status"></small><button type="button" id="photo-show" hidden>画像のある収録番号を見る ›</button></div>
    </section>`:''}
    ${prints.length?'<div id="print-options" role="group" aria-label="収録番号を選ぶ" hidden></div>':''}
    </div>
    <div class="box stats" data-color="${e(civ.split('/')[0])}">${specs}${ranked?'<a class="browse" href="#adoptions">'+e(spotlight)+' 採用例を見る ↓</a>':''}${trialLink(id)}${historyList}${cardHint(c,examples)}<a class="browse" href="/cards/?civ=${encodeURIComponent(civ.split('/')[0])}&amp;cost=${browseCost>=10?'10%2B':browseCost??''}">近い条件のカードを一覧で見る →</a>${checkedAt?`<small class="source-date">カード情報の確認日　<time datetime="${e(checkedAt)}">${e(checkedAt)}</time>　<a href="${e(reference||links.official)}">出典 ↗</a></small>`:''}<div class="tips"><h2>使い方</h2>${situation(id)}${usage}${observed}${strategyGuide(c,strategyDetails.get(id).faces,byID,tagsFor,strategyNotes[id],comparisons.get(id),matchups,examples.find(x=>x.main.has(common?.[0])),common?.[0],playbook(c,strategyDetails.get(id).faces,examples,recipes,{gr,adoption}),gr)}${drawIDs.has(id)?'<a class="browse" href="'+paths[13]+'#draw-guide">ドローと山札の使い方を比べる →</a>':''}</div></div>
    <div id="edition-summary" hidden></div>
    <section id="printing" class="box purchase" tabindex="-1"><h2>絵柄と収録番号を確認</h2>
    ${prints.length?'<small>収録番号は'+versions.length+'種類あります。番号を選ぶと、絵柄や購入先を確認できます。</small>':''}
    <label>収録番号<select id="edition" ${prints.length?'':'disabled'}>${versions.map(p=>`<option value="${e(p)}" ${c.number&&p===id?'data-number="'+e(c.number)+'"':''} ${reference&&p===id?'data-reference="'+e(reference)+'"':''}>${e((p===id&&c.number||p).toUpperCase())}${descriptions[p]?'　'+descriptions[p]:''}</option>`).join('')}</select></label>
    <div class="edition-tools"><span id="chosen" role="status"></span><button class="sub" type="button" id="copy-number" hidden>番号をコピー</button></div>
    <script type="application/json" id="products">${JSON.stringify(matched).replaceAll('<','\\u003c')}</script>
    <a id="official" href="${e(links.official)}">${reference?'このカードの出典を確認':'公式で絵柄・能力を確認'} ↗</a>

    <small role="status" id="fallback" hidden>商品画像を表示できません。収録番号を指定して検索できます。</small><noscript>選んだカードの購入先を見るにはJavaScriptを有効にしてください。</noscript><a class="btn" id="product" hidden href="${e(links.product)}">${productLabel(matched[id])}</a>
    <a id="all" href="${links.all}">楽天で同名カードを探す（別の絵柄を含む）↗</a>
    <small>検索結果には、絵柄や加工が異なるカードも含まれます。注文前に商品写真と収録番号（<b id="number">${e((c.number||id).toUpperCase())}</b>）、枚数、状態、送料を含めた合計金額をご確認ください。在庫や価格は販売店によって異なります。</small></section></div>

    <div class="compare-tools"><button id="compare-add" class="sub" hidden>比較に追加</button><a id="compare-link" href="/cards/compare/" hidden>カード比較を見る →</a></div>
    <section id="adoptions">
    ${practice?'<article class="try-recipe"><h2>このカードで練習</h2><a href="'+practice.path+'">'+e(practice.name)+' ・ '+practice.count+'枚採用のレシピと対戦方法 →</a></article>':''}
    ${!practice&&!first&&!rows&&!citations?'<p>収録済みの環境デッキ・大会記録に採用例はありません。</p><a href="/decks/">デッキ紹介を見る →</a>':''}
    ${assembly}${pairingTip}${pairings}
    ${first?`<article><h2>このカードを使う環境デッキ</h2><ul>${recipes.map(({slug,deck,count})=>
      `<li><a href="${metaPath(slug)}">${e(deck.name)}</a>　${count}枚<small>${e(deck.style)}</small></li>`).join('')}</ul>
      <p>デッキ名を選ぶと40枚の構築例と回し方を確認できます。</p></article>`:''}
    ${pairBlocks.has(id)?headline('TIPS','一緒に使う・入れ替える')+'<div class="pair-grid">'+pairBlocks.get(id).join('')+'</div>':''}
    ${rows?`<article><h2>大会デッキでの採用例</h2><p>${summary}</p><ul>${rows}</ul><small>大会当時の構築です。記録の確認日　${e(examples.map(x=>x.d.checkedAt).filter(Boolean).sort().at(-1)||recordDate)}。<a href="https://dm.takaratomy.co.jp/rule/regulation/">現在の殿堂レギュレーション ↗</a></small>${archive}</article>`:''}
    ${citations}
    ${suggestions(companions,'一緒に使うカード')}
    ${substitutes.size?'<details class="box"><summary>入れ替え・比較候補を見る</summary><p>条件や効果は異なります。「使い方」で違いを確認してください。</p>'+suggestions(substitutes,'役割やコストから比べる')+'</details>':''}
    </section>
    <section id="detail-recent" hidden data-catalog="${catalogStamp}" data-summary="${e(JSON.stringify(recentSummary(c)))}"><div class="heading"><h2>最近見たカード</h2><button type="button" class="clear-recent">履歴を消す</button></div><div class="recent-strip"></div></section>
    ${pairLink}<div class="detail-links"><a id="report-this-card" href="/contact/#card-report">このカードの不具合を報告</a><a class="more" href="/cards/">カード一覧へ →</a></div>`,Boolean(lessons[id]||intro||strategyNotes[id]||rows||first||family||citations||practice));
}
for(const c of cards)detail(c);
const recipe=content[15].body.split('\n').filter(l=>l.startsWith('|')).slice(2,-1).map(line=>{
  const [,name,before,after]=line.replaceAll('**','').split('|');
  const c=byName.get(name);
  if(!starter.has(c.id))throw Error('守りの王道の収録版を確認 '+name);
  return [starter.get(c.id),+before,+after];
});
const preset=n=>recipe.map(row=>encodeURIComponent(row[0])+':'+row[n]).join(',');
const listPath='/decks/list/';
const attackPreset=[...attackStarter.values()].map((print,i)=>print+':'+attackCounts[i]).join(',');
const attackExample='<p><a class="more" href="'+listPath+'#'+attackPreset+'">「攻めの王道」の40枚を確認する →</a></p>';
const example='<a class="btn" href="'+listPath+'#'+preset(2)+'">「守りの王道」の構築例で不足分を調べる →</a>';
const listLink='<a class="more" href="'+listPath+'">不足カード・購入リスト →</a>';
render(listPath,'不足カード・購入リスト','必要な枚数と手持ちを比べて、足りないカードだけを一覧にします。',
  `<h1>不足カード・購入リスト</h1><p>デッキを開くと、このブラウザの所持一覧から不足分を計算します。手持ちの枚数はここでも調整できます。</p>
  <script type="application/json" id="swap-data">${JSON.stringify(swaps).replaceAll('<','\\u003c')}</script>
  ${cardImages.size?'<small>PR　楽天市場の商品画像やボタンを通じて購入すると、当サイトに報酬が入る場合があります。</small>':''}
  <div id="shopping"  data-before="${preset(1)}" data-after="${preset(2)}"><p>リストにはJavaScriptが必要です。</p></div>
  <section class="box deck-kit"><h2>デッキを持ち歩くなら</h2><p data-kit-note>40枚に予備を足してスリーブの枚数を確認。二重スリーブなら、ケースの収納枚数にも余裕を持たせましょう。</p>
  <a href="${paths[2]}">スリーブのサイズを確認 →</a>　<a href="${paths[3]}">ケースの容量を確認 →</a></section>
  <h2>構築例で試す</h2><p><a href="/decks/dm24-sd2/">「守りの王道」を1枚変える例</a>で、手元のデッキと比べられます。購入リストには「守りの王道」の通常版を使います。お持ちのカードがスペシャルカード版の場合は、同名のカードとして枚数を調整してください。</p>
  ${example}<p><a href="#${preset(1)}">変更前の40枚で開く</a></p>
  ${attackExample}<p>絵柄違いは版ごとに集計します。別の版で代用する場合は、同じ1枚を二重に数えないようにしてください。デッキから開いたときは、URLにカード番号と必要枚数が含まれます。共有時はご注意ください。</p>`,false);
const starterRecipes=read('starter-recipes.json');
const fromList=list=>[{cards:list.split(',').map(pair=>{
  const [id,count]=pair.split(':');
  return {print:decodeURIComponent(id),count:Number(count)};
})}];
const boxed={
  dm24sd1:fromList(attackPreset),dm24sd2:fromList(preset(1)),
  dm25sd1:[starterRecipes[17]],dm25sd2:[starterRecipes[18]],
  dm26sd1:STARTER25_DATA.decks.map(deck=>({...deck,letter:String.fromCharCode(96+deck.number)}))
};
renderArchive(render,archiveSets,evidence,boxed,transfer);
// Use the same physical printings as the set gallery, even when the app's
// canonical card or the available shop photo belongs to a different product.
const recipeSet=[
  ...Object.entries(metaDecks).map(([slug,d])=>({key:slug,group:'meta',name:d.name,url:metaPath(slug),cards:Object.fromEntries(Object.entries(d.cards).map(([id,n])=>[byID.get(id).photos?.[0]||id,n]))})),
  ...Object.entries(boxed).flatMap(([slug,decks])=>{
    const set=archiveSets.find(s=>s.slug===slug);
    return decks.map(deck=>{
      const section=deck.letter?slug+'-'+deck.letter:'';
      const cards=Object.fromEntries([...quantities(set,[deck])].filter(([,n])=>n));
      const name=deck.name||(slug==='dm24sd1'?'攻めの王道':'守りの王道');
      return {key:section||slug,name,cards,group:section?'dm26sd1':'starter',url:setPath(slug)+(section?'?deck='+section:'')+'#lineup'};
    });
  })
];
// Compare by canonical card, counting at most the copies actually needed.
function starterBridge(slug){
  const target=metaDecks[slug];
  const candidates=recipeSet.filter(r=>r.group!=='meta').map(r=>{
    const pool=new Map();
    for(const [print,n] of Object.entries(r.cards)){
      const id=byPrinting.get(print)||print;
      pool.set(id,(pool.get(id)||0)+n);
    }
    const shared=[...pool].filter(([id])=>target.cards[id]).map(([id,n])=>[id,Math.min(n,target.cards[id])]);
    return {r,shared,total:shared.reduce((sum,[,n])=>sum+n,0)};
  });
  return candidates.sort((a,b)=>b.total-a.total)[0];
}
function bridgeHTML(slug){
  const {r,shared,total}=starterBridge(slug);
  if(!total)return '';
  const examples=shared.slice(0,3).map(([id,n])=>`<a href="${cardPath(id)}">${e(byID.get(id).name)}</a> ×${n}枚`).join('、');
  return `<h2>構築済みデッキから組み替えるなら</h2><p><a href="${e(r.url)}">${e(r.name)}</a>と共通のカードは絵柄違いを含めて${total}枚。手元にこの商品だけがある場合、残りは${40-total}枚です。</p><p>${examples}${shared.length>3?' ほか':''}</p><a href="/decks/beginner/">初心者向けデッキの回し方 →</a>`;
}
const stepUp=Object.keys(metaDecks).map(slug=>({slug,...starterBridge(slug)})).filter(x=>x.total)
  .sort((a,b)=>b.total-a.total).slice(0,3).map(({slug,r,total})=>
    `<li><a href="${e(r.url)}">${e(r.name)}</a> → <a href="${metaPath(slug)}">${e(metaDecks[slug].name)}</a>（共通${total}枚）</li>`).join('');
for(const d of recipeSet)if(Object.values(d.cards).reduce((a,b)=>a+b,0)!==40||Object.keys(d.cards).some(id=>!editions.has(id)))throw Error(d.name);
// Deck-specific alternatives. A similar role by itself does not establish
// that the replacement fits the deck's colors, costs or core mechanic.
const substitutions=new Map([
  ['liese',[['dm22rp1-049','dmrp18-083']]],
  ['atom',[['dmsd17-014','dm06-110']]],
  ['dm24sd2',[['dmr05-110','dmex17-105']]],
  ['dm26sd1-a',[['dmsd17-014','dmrp20-055']]],
  ['dm26sd1-d',[['dmrp07-071','dm11-043']]],
  ['dm26sd1-e',[['dmr22-012','promoy14-060']]],
  ['dm26sd1-m',[['dmsd17-014','dm06-110']]],
  ['dm26sd1-t',[['dmr05-110','dmex17-105']]]
]);
for(const deck of recipeSet){
  const pairs=substitutions.get(deck.key);
  if(!pairs)continue;
  const counts=new Map();
  for(const [print,count] of Object.entries(deck.cards)){
    const id=byPrinting.get(print)||print;
    counts.set(id,(counts.get(id)||0)+count);
  }
  deck.options=pairs.map(([from,to])=>{
    const [, ,role,note]=swaps.find(([a,b])=>(a===from&&b===to)||(a===to&&b===from));
    const allowed=[];
    for(let n=1;n<=counts.get(from);n++){
      const variant=new Map(counts);
      variant.set(from,counts.get(from)-n);
      variant.set(to,(counts.get(to)||0)+n);
      const cards=[...variant].filter(([,count])=>count).map(([id,count])=>({id,count}));
      if(!registry.validate({cards,format:'original'}).length)allowed.push(n);
    }
    if(!allowed.length)throw Error('入れ替え候補を確認 '+deck.name+' '+from);
    return {from,to,role,note,allowed};
  });
}
import {weeklyMatches} from './weekly-match.mjs';
const weeklyPick=weeklyMatches(records,registry,byPrinting);
const collection=`<div id="inventory-tools"><details class="box" id="collection"><summary>所持カード・枚数の管理</summary>
<p>この端末の所持カード　<b data-total></b></p>
<label>所持一覧を絞り込む<input type="search" placeholder="カード名・収録番号"></label>
<div data-shelf></div><button data-more hidden>続きを表示</button><small role="status"></small>
<details><summary>所持一覧のバックアップ</summary><button data-export>ファイルに保存</button><label>ファイルから復元<input type="file" accept=".json,application/json"></label></details>
</details>
<details class="box" id="deck-fit"><summary>手持ちで組みやすいデッキ・不足分</summary>
<label>デッキ名・カード名で探す<input data-fit-search type="search" placeholder="例　マルル、ヘブンズ・ゲート"></label>
<div class="fit-selects"><label>対象<select data-fit-group><option value="">すべて</option><option value="meta">環境デッキ</option><option value="starter">王道デッキ</option><option value="dm26sd1">DM26-SD1</option></select></label>
<label>並び順<select data-sort><option value="left">不足が少ない順</option><option value="cost">購入金額が安い順</option></select></label></div>
<div class="fit-filters" role="group" aria-label="手持ちで組めるデッキを絞り込む">
<label class="fit-switch"><input type="checkbox" data-ready>そのまま組める<strong data-ready-count aria-live="polite"></strong></label>
<label class="fit-switch"><input type="checkbox" data-swap-ready>入れ替えで組める<strong data-swap-count aria-live="polite"></strong></label>
</div><small data-swap-note hidden>収録番号を指定中は入れ替え案を表示しません。</small>
<details class="fit-options"><summary>予算・収録番号の条件</summary>
<small>各デッキを単独で組む場合です。金額と予算は元の構築の不足分のみ、送料別です。単価が不明なデッキは金額順の最後に表示します。</small>
<label>未確認の単価を仮定する（円／枚）<input type="number" inputmode="numeric" min="1" max="99999999" data-unit placeholder="例　100"></label>
<label>購入予算（円・送料別）<input type="number" inputmode="numeric" min="0" max="99999999" data-budget placeholder="例　3000"></label>
<label><input type="checkbox" data-exact> 指定の収録番号だけでそろえる</label>
<small>チェックを外すと、同じ名前の別の絵柄も使います。予算・仮の単価・収録番号の条件はこのタブの購入リストに引き継ぎます。</small>
</details>
<p data-fit-status role="status"></p>
<script type="application/json">${JSON.stringify(recipeSet).replaceAll('<','\\u003c')}</script><small data-fit-count aria-live="polite"></small>
<div data-matches></div><button class="sub" type="button" data-fit-more hidden></button></details></div>`;
import {practicePages,challengePages} from './practice-pages.mjs';
challengePages(render);
practicePages(render,process.env.DECKLAB_WEEK_COUNTS?JSON.parse(readFileSync(process.env.DECKLAB_WEEK_COUNTS,'utf8')):null);
const sample=matchLibrary[0];
const champion=winner||records.find(d=>d.result==='優勝');
const deckDirectory=directory([
  {label:'大会・新弾デッキ',name:sample.name,rows:sample.cards,url:'/decks/practice/'+sample.id+'/',more:'/decks/practice/',description:sample.category,level:'中級'},
  {label:'環境デッキ',name:lead.deck.name,rows:Object.entries(lead.deck.cards).map(([id,count])=>({id,count})),url:metaPath(lead.slug)+'#recipe',more:paths[16],description:lead.deck.style,level:'中級'},
  {label:'歴代優勝デッキ',name:champion.name,rows:champion.cards,extra:champion.extraCount,url:'/decks/winners/'+champion.id+'/',more:'#champions',description:champion.event,level:'上級'},
  ...[17,18].map(id=>({label:id===17?'初心者向け':'低予算デッキ',name:starterRecipes[id].name,rows:starterRecipes[id].cards,url:paths[id]+'#starter-recipe',more:paths[id],description:id===17?'墓地を使って展開':'進化元から侵略',level:'入門'}))
],transfer,id=>byID.get(byPrinting.get(id)||id));
render('/decks/','デュエマのデッキレシピ｜環境・初心者向け・歴代優勝デッキ','環境デッキや初心者向け・低予算の40枚を比較。歴代大会の優勝デッキを年度別に探したり、所持カードから不足枚数や予算を調べたりできます。',
  '<h1>デッキ紹介</h1><div id="deck-recent" hidden></div>'+deckDirectory+'<a class="archive-entry" href="/decks/collections/">大会優勝・新弾採用デッキ <span>目的別の8特集 →</span></a><a class="archive-entry" href="/cards/sets/?kind=deck">歴代デッキ特集 <span>商品別に探す →</span></a>'+weeklyPick+'<a class="archive-entry" href="/decks/free-play/">無料で対戦・練習する <span>一人回し・CPU戦・デッキ診断 →</span></a>'+grid([14,15,13])+'<a class="hall-link" href="#champions">歴代大会の優勝デッキを年度から探す ↓</a>'+collection+listLink+pairLink+archive+history(records,byID,byPrinting,transfer)+suppliesByDeck);
const retail=`<section class="digest retail"><h2>カードも一緒にそろえる</h2>
  <div><a href="${paths[21]}"><small>パックの中身を確認</small><strong>${e(release.name)} 新弾特集 →</strong></a>
    <p>狙いが特定の1枚なら、単品の値段と比べてから。BOXでも欲しいカードが出るとは限りません。</p>
    ${storeLink('楽天市場でBOXを検索',release.name+' BOX')}</div>
  <div><a href="${paths[14]}"><small>すぐに遊びたい人へ</small><strong>構築済みデッキを比較 →</strong></a>
    <p>攻めるなら「攻めの王道」、守るなら「守りの王道」。40枚と予備のスリーブも確認しましょう。</p>
    ${storeLink('楽天市場で構築済みデッキを検索','いきなりつよいデッキ')}</div>
  <small>楽天市場の検索結果には単品やセットも含まれます。数量と送料をご確認ください。</small></section>`;
render('/guides/','デュエマのサプライ選び｜スリーブ・ケース・ストレージ・プレイマット','40枚を持ち歩くときのサイズ、収納枚数、予算を比較。新弾BOXと構築済みデッキの選び方も紹介。',
  '<h1>サプライ</h1>'+supplyShelf()+
  `<section class="starter-kit"><div><small>初めての方へ</small><h2>40枚を持ち歩くなら、この2点</h2>
  <p><a href="${paths[2]}">スリーブ</a>は予備まで同じ柄でそろえ、厚みを測ってから<a href="${paths[3]}">ケース</a>を選びましょう。個別にそろえる組み合わせです。</p></div>
  <a class="btn" href="${paths[8]}">採寸メモを開く ›</a></section>
  <details class="extras"><summary>その他のサプライ</summary>
  <div>${[['カードローダー','大事な1枚を保護'],['カードファイル','絵柄を並べて保管'],['ダイス','数を記録']].map(([name,use])=>
    '<section><h3>'+name+'</h3><small>'+use+'</small>'+storeLink('楽天市場で検索',name)+'</section>').join('')}</div></details>`+retail+`<section class="box"><h2>予算に合わせた買い方</h2>
<p>すでに持っている用品を外し、各商品の送料込みの金額を下の予算と比べましょう。</p>
<ul><li>1,000円以内なら、まずは<a href="/guides/sleeves/">同じ柄のスリーブ</a>を40枚と予備の分だけ。</li>
<li>3,000円以内で持ち歩くなら、残りを<a href="/guides/deck-cases/">デッキケース</a>に。二重スリーブの厚さも測ります。</li>
<li>5,000円以内で自宅用もそろえるなら、余ったカードが多い人は<a href="/guides/storage/">収納</a>、机が滑る人は<a href="/guides/playmats/">マット</a>を優先します。</li></ul>
<small>金額は予算の目安です。購入前に販売価格をご確認ください。</small></section>`+headline('CHECKLIST','買い物の前に')+grid([8]));

function practiceDeck(deck,tip){
  const cards=deck.cards.map(({id,count})=>({id,count}));
  const list=cards.map(({id,count})=>encodeURIComponent(id)+':'+count).join(',');
  const game=encodeURIComponent(JSON.stringify({name:deck.name,cards}));
  return `<details ${deck.number?'id="starter-'+deck.number+'"':'id="starter-recipe"'} class="archive"><summary>${e(deck.name)}</summary><p>${e(tip)}</p>
    ${recipePanel(cards.map(({id,count})=>({card:byID.get(id),count})),tip)}
    <ul class="meta-list">${cards.map(({id,count})=>'<li><a href="'+cardPath(id)+'">'+e(byID.get(id).name)+'</a><b>'+count+'枚</b></li>').join('')}</ul>
    <a href="${e(deck.source)}">公式の構築例 ↗</a><a class="play-now" href="${origin}/#play=${game}">この40枚ですぐCPU対戦 ↗</a>
    <a class="btn try-deck" href="${origin}/#try=${game}">編集してマイデッキに保存 ↗</a>
    <a class="more" href="${listPath}#${list}">手持ちと比べて不足分を調べる →</a></details>`;
}
function beginnerPractice(){
 const lessons=[
   ['自分から攻めたい','「攻めの王道」で練習。最初に出した１体が次のターンに攻撃できるか、タップと召喚酔いを確認しましょう。',['dm01-100']],
   ['相手の攻撃を受け止めたい','「守りの王道」で練習。シールドから呪文を唱えられたとき、手札に出せるブロッカーが残っているか確かめましょう。',['dm16-007','dmrp09-s03']],
   ['墓地から仲間を呼びたい','「技の王道」で練習。墓地に置かれたカードを並べて、手札や場からどのカードを使えば出せるか探します。',['dm22rp1-017','dm22rp1-1B']]
 ];
 return '<section class="practice"><h2>① 好きな遊び方から選ぶ</h2>'+
 lessons.map(([title,tip,ids])=>'<details><summary>'+e(title)+'</summary><p>'+e(tip)+'</p><div class="tiles">'+ids.map(id=>tile(byID.get(id))).join('')+'</div></details>').join('')+'</section>';
}
const budget=`<form class="budget" id="budget"><h3>送料込みの予算チェック</h3>
<div class="examples"><span>掲載例で試す</span>${['攻め','力','守り'].map((name,i)=>'<button type="button" class="sub" data-example="'+[1650,1762,1905][i]+'">'+name+'の王道</button>').join('')}</div>
<div class="budget-fields">${['予算','商品代の合計','送料の合計','用品代'].map((label,i)=>`<label>${label}（円）<input type="number" min="0" max="99999999" step="1" inputmode="numeric" required value="${[2000,1650,0,300][i]}"></label>`).join('')}</div>
<output aria-live="polite">合計 1,950円　残り 50円</output><button class="sub" type="reset">例に戻す</button><small>入力した金額で計算します。楽天市場の価格や在庫とは連動しません。</small></form>`;
function supplyLinks(id){
  const supply=supplyArticles.get(id);
  if(!supply)return '';
  const {key,label,name}=supply;
  const main=paused.has(key)?storeLink('楽天市場で'+label+'を検索',label):
    (ads.get(key)||'')+storeLink('楽天市場でこの'+label+'を見る',name,destinations.get(key));
  const alt=alternatives.get(id);
  const first=`<div data-sku="${key}"><h3>${e(name)}</h3><p>${e(supplyTips.get(id))}</p>${main}</div>`;
  if(!alt||paused.has(alt.key))return '<section class="products">'+first+'</section>';
  return '<section class="products">'+first+'<div data-sku="'+alt.key+'"><h3>'+e(alt.name)+'</h3><p>'+e(alt.tip)+'</p>'+(ads.get(alt.key)||'')+
    storeLink('楽天市場で'+alt.name+'を見る',alt.name,destinations.get(alt.key))+'</div></section>';
}
const contactIcon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const envelope=contactIcon('M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M3 7l9 6.5L21 7');
const reportForm=`<section id="card-report" aria-labelledby="report-title">
  <div class="report-banner">
    ${contactIcon('M10 3h9a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M5 6l-2 .5a1.8 1.8 0 0 0-1.2 2.2L5 20 M14.5 8v5 M14.5 16v.2')}
    <div><h2 id="report-title">カードの不具合報告</h2><small>カード名と起きたことを教えてください。</small></div>
  </div>
  <form id="report-fields" hidden autocomplete="off">
    <label>カード名 <em>必須</em><input name="card" required maxlength="160" placeholder="例：ヘブンズ・ゲート"></label>
    <div><label>起きたこと <em>必須</em><textarea name="problem" required rows="3" maxlength="1200" placeholder="例：呪文を唱えた後、手札のブロッカーを選べませんでした。"></textarea></label>
      <div class="report-hint"><span>個人情報やルーム番号は書かないでください。</span><span id="report-length"></span></div>
    </div>
    <details class="report-options">
      <summary><span>詳しい状況 <em>任意</em><small id="report-summary">収録番号・発生した場面・再現手順</small></span>${contactIcon('m6 9 6 6 6-6')}</summary>
      <div class="report-pair">
        <label>収録番号<input name="number" maxlength="60" placeholder="例：DM24SD1-012"></label>
        <label>発生した場面<select name="scene"><option value="">場面を選択</option><option>CPU対戦</option><option>友達対戦</option><option>大会・自動対戦</option><option>デッキ編集</option><option>カード一覧・詳細</option><option>その他</option></select></label>
      </div>
      <label>本来の動き・再現手順<textarea name="expected" rows="2" maxlength="800" placeholder="直前の操作や期待した動き"></textarea></label>
    </details>
    <small id="report-version" hidden></small>
    <div class="report-send">
      <div class="report-actions">
        <button type="submit">${envelope}メールで報告</button>
        <button type="button" id="copy-report">${contactIcon('M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z M4 16H3V3h13v1')}報告文をコピー</button>
      </div>
      <div id="report-status" role="status"></div>
      <textarea id="report-text" aria-label="コピー用の報告文" rows="6" readonly hidden></textarea>
      <small>メールアプリで内容を確認して送信してください。</small>
      <a class="report-address" href="mailto:duema.decklab@gmail.com">duema.decklab@gmail.com</a>
      <small><a href="/privacy/" target="_blank" rel="noopener">個人情報の取り扱い ↗</a></small>
    </div>
  </form>
  <noscript>カード名と起きたことを上記のメールアドレスへお送りください。</noscript>
  <script type="module" src="/card-report.js"></script>
</section>`;
function contactPage(html){
  const [intro,notes]=html.split('<p>{{card-report}}</p>');
  const questions=notes.split('<h2>').slice(1).map(part=>{
    const [heading,body]=part.split('</h2>');
    return `<details><summary>${heading}</summary>${body}</details>`;
  }).join('');
  return `<div class="contact-layout">
    <section class="contact-general"><h2>${envelope}その他のお問い合わせ</h2>${intro}</section>
    ${reportForm}
    <section class="contact-info"><h2>お問い合わせの前に</h2><a class="known-issues" href="/updates/#issues">不具合の修正状況を見る →</a>${questions}</section>
  </div>`;
}
function articleText(id,body){
  const html=markdown(body,byName).replace('<p>{{budget}}</p>',budget);
  if(id===25)return html.replace('<p>{{bulletin}}</p>',bulletin(read('updates.json'),paths[21],process.env.GUIDE_APP_VERSION??read('../dist/release.json').version));
  if(id===10)return contactPage(html);
  if(![17,18,24].includes(id)&&!supplyArticles.has(id))return html;
  const [intro,...parts]=html.split('<h2>');
  if(supplyArticles.has(id)){
    const [target,reason]=new Map([
      [2,[3,'スリーブを付けた40枚が入るケースを選ぶ']],
      [3,[2,'ケースの内寸に合うスリーブを選ぶ']],
      [4,[2,'保管前にカードを傷から守るスリーブを選ぶ']],
      [19,[3,'マットと一緒に持ち歩くケースを選ぶ']]
    ]).get(id);
    return intro+supplyLinks(id)+'<a class="kit-link" href="'+paths[target]+'">'+reason+' →</a>'+parts.map(p=>'<h2>'+p).join('');
  }
  const steps=id===17?beginnerPractice()+'<h2>② 選んだデッキで遊んでみよう</h2>':'';
  return intro+steps+parts.map(part=>{
    const [heading,text]=part.split('</h2>');
    if(text.includes('id="budget"'))return tierGuide(attackPreset,preset(1))+'<h2>'+heading+'</h2>'+text;
    return '<details class="lesson"><summary>'+heading+'</summary>'+text+'</details>';
  }).join('');
}
for(const [key,{title,body}] of Object.entries(content)){
  const id=Number(key);
  if(id===1)continue;
  let extra=id===15?example:'';
  if(id===17||id===18)extra=example+pairLink+listLink;
  if(id===17&&stepUp)extra+='<h2>初心者向けデッキから環境デッキへ</h2><p>構築済みデッキから、掲載レシピに使い回せる枚数を比べました。絵柄が違う同名カードも含みます。</p><ul>'+stepUp+'</ul>';
  if([14,15,17].includes(id))extra+=suppliesByDeck;
  if(id===17||id===18)extra+='<h2>'+(id===17?'③ ':'')+'買う前に40枚で試す</h2><p>購入リストではカード名ごとの必要枚数を確認できます。同じカードでも、構築済みデッキと収録番号が異なる場合があります。</p>'+
    practiceDeck(starterRecipes[id],id===17?'「技の王道」で、墓地に置いたカードと手札の使い分けを練習しましょう。':'「力の王道」で、進化元を用意してから侵略する流れを試しましょう。購入するなら単品を集めた合計と構築済みデッキの送料込み価格を比べてください。')+
    '<h3>慣れたら「25の王道」に挑戦</h3><p>こちらは予算別の比較対象外です。アプリで試してから、手持ちでそろう枚数を確認しましょう。</p>'+
    practiceDeck(STARTER25_DATA.decks.find(d=>d.number===7),'火と光で攻める練習です。チャラ・ルピアを出した後で、手札にあるドラゴンを何マナで召喚できるか比べましょう。')+
    practiceDeck(STARTER25_DATA.decks.find(d=>d.number===20),'守りの王道からの組み替えを考える人向けです。ヘブンズ・ゲートなど共通のカードを先に数え、足りない分の合計と送料を確認しましょう。');
  if(id===13){
    const drills=[
      ['ブロックを避ける','相手の守りが2体なら、2体ともタップするか、決め手の1体にブロックされない能力を与えるかを比べます。',['046','077','049','078']],
      ['守りに残す1体を選ぶ','ブロッカーでも攻撃できる範囲が違います。守る必要がないターンにどこを攻撃できるか確かめましょう。',['048','051','055','076']],
      ['攻撃後の反撃に備える','攻撃中だけパワーを上げる方法と、ターン終了時にアンタップして反撃を避ける方法の違いを確認します。',['040','042','043','075']],
      ['手札の差を作る','相手の手札を減らす場合と、場から手札へ戻ってもう一度使える場合を比べます。',['050','054']]
    ];
    extra+=`<h2>基本カードで考える4つの場面</h2>`+drills.map(([title,body,numbers])=>`<details class="box"><summary>${title}</summary><p>${body}</p><ul>${numbers.map(n=>{
      const c=byID.get('dm01-'+n);
      return `<li><a href="${cardPath(c.id)}">${e(c.name)}</a>　${e(c.cost)}マナ</li>`;
    }).join('')}</ul></details>`).join('');
    extra+='<h2 id="draw-guide">ドローと山札の使い方</h2>'+drawLessons.map(([heading,summary,ids])=>
      `<details class="box"><summary>${e(heading)}</summary><p>${e(summary)}</p><ul>${ids.map(cardID=>{
        const card=byID.get(cardID);
        return `<li><a href="${cardPath(cardID)}">${e(card.name)}</a>${rawById.get(cardID).limit===0?'（過去の例・採用不可）':''}</li>`;
      }).join('')}</ul></details>`).join('');
  }
  if(id===19)extra='<h2>幅60cmの机で使う例</h2><p>mini2xの黒無地マットは幅60cm、奥行き35cmです。幅60cmの机では横に余白が残らないので、ケースはマットの外に置く場所を決めておきましょう。収納袋が付いています。</p>';
  if([14,17,18].includes(id))extra=attackExample+extra;
  if(ads.size&&id===5)extra='<h2>広告について</h2><p>当サイトは楽天アフィリエイトに参加しています。広告リンクを経由した購入で、運営者が報酬を受け取ることがあります。記事は無料でお読みいただけます。</p>';
  if(ads.size&&id===9)extra='<h2>楽天市場の広告リンク</h2><p>商品画像を表示すると、楽天の配信先にIPアドレスやブラウザの情報などが送信されます。楽天グループ株式会社がクリックや購入に伴う成果を計測するため、Cookieなどを利用する場合があります。<a href="https://privacy.rakuten.co.jp/">楽天グループの個人情報保護方針 ↗</a></p>';
  const feature=id===16?renderMeta(week,metaDecks,byID,render,bridgeHTML):'';
  render(paths[id],meta[id]?.[0]||title,meta[id]?.[1]||body.split('\n')[0],
    `<article class="article" data-topic="${id}"><h1>${e(title)}</h1>${feature}${articleText(id,body)}${extra}</article>`);
}
write('/robots.txt',preview?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
write('/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'</urlset>');
checkFiles(output,cards);
// Only the Worker uses this index. Never serve it as a static asset.
if(affiliate)write('/../ranking-catalog.json',JSON.stringify(rankingCatalog(cards,cardImages,products)));
console.log(`${count} cards / ${editions.size} editions / ${urls.length} indexed candidates / ${ads.size} affiliate links`);
