import previews from './page-covers.json' with {type:'json'};
import {records as winnersForPages} from './events.mjs';
import {offlineDecks as practiceRows} from '../dist/offline-decks.js';
import {winnerPath} from './search-practice.mjs';
import {archivePages,archivePath,setPath} from './set-index.mjs';
import scenes from './strategy-scenes.json' with {type:'json'};
import {metaPages as deckPaths} from './meta.mjs';
import {extraDeckZone as planZone} from '../dist/deck-format.js';
import {records} from './events.mjs';
import {soldListings} from './sold-listings.mjs';
import test from 'node:test';
import {rankingCatalog,rankedTemplate} from './sales.mjs';
import {fetchCards,createSearch,pageSize,defaultCatalog} from './assets/catalog.js';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {paths,origin,home,spotlightCandidates} from './layout.mjs';
import {dailySpots, normalize, tile, recentSummary, resultTile, resultPrinting, matchedPrinting, resolvePrinting, editionLinks,cardPath,escapeHTML} from './assets/shared.js';
import {guideURL} from '../dist/guide-link.js';
import {cardPrintings} from '../dist/card-printings.js';

import {priorities,prioritize,latestViews} from './measurement-priority.mjs';
import {measurementQueue,checklistItem} from './measurement-queue.mjs';
import {applyOriginals,inventory as measurementInventory} from './measurement.mjs';
import {validateAd,validateNewAd,destinations,readAds,decklabCode,measuresDecklab} from './ads.mjs';
import {preview,affiliate,adsPath,outputDir} from './edition-mode.mjs';
const output='./'+outputDir;
const read=p=>readFileSync(new URL(output+p,import.meta.url),'utf8');
const file=path=>path.endsWith('/')?path+'index.html':path;
const get=path=>read(file(path));
import {featuredPairs} from './playbook.mjs';
import {shieldDecisions,shieldNotes,shieldTag,shieldTags} from './shield-tactics.mjs';
const cards=JSON.parse(read('/cards.json'));
test('山札が少ない時の判断と、組み合わせ・比較する相手を個別に確認できる',()=>{
  const ids=new Set(cards.map(c=>c.id));
  assert.equal(Object.keys(shieldDecisions).length,36);
  const examples=new Set();
  for(const [id,{caution,pair,compare:[peer,body]}] of Object.entries(shieldDecisions)){
    const [other,title,how]=pair??featuredPairs[id];
    assert.equal(new Set([id,other,peer]).size,3,id);
    for(const k of [id,other,peer])assert(ids.has(k),k);
    const page=get(cardPath(id)),face=page.split('<section class="strategy-face">')[1].split('</section>')[0];
    assert.match(caution,/山札/,id);
    assert(!examples.has(caution),id);
    examples.add(caution);
    for(const text of [title,how,caution,body])assert(face.includes(escapeHTML(text)),id+' '+text);
    assert(face.includes('構築例　'+escapeHTML(title)+'</h4><p><a href="'+cardPath(other)+'"'),id);
    assert(face.includes('守り方を比べる</h4><p><a href="'+cardPath(peer)+'"'),id);
    assert(!face.includes('同じ文明・コストで比較'),id);
    const link='href="/cards/compare/?pair='+id+','+peer+'"';
    assert(face.includes(link),id);
    assert(page.split('<section id="adoptions">')[1].includes(link),id);
  }
  for(const id of ['promoy16-026','dm26rp4-044','dm23rp2-002'])assert(get(cardPath(id)).includes('/rule/qa/38718/'));
  for(const [id,example] of [
    ['dm23rp3-014','先に3枚引いて2枚戻すと残り3枚'],
    ['dmrp03-017','通常ドローで山札が尽きます'],
    ['dmrp05-017','手札交換は見送れます'],
    ['dm23rp2-015','2枚引かずに'],
    ['dm26rp4-044','手札に加えるのを見送り'],
    ['dmrp01-019','0枚を選んでも'],
    ['dmex08-018','12枚以上']
  ])assert(get(cardPath(id)).includes(example),id);
});
test('追加条件の異なる3種のトリガーを検索・使い方・公式Q&Aで区別する',()=>{
  const source=JSON.parse(readFileSync(new URL('../dist/details.json',import.meta.url))).cards;
  const search=createSearch(cards);
  const ids=new Set();
  for(const [ability,count,faq,condition] of [
    ['S・トリガー・プラス',40,43058,'2つ以上ブレイク'],
    ['スーパー・S・トリガー',53,31630,'使用を宣言する時に自分のシールドが0'],
    ['S・トリガーX',7,43456,'クロスは必須']
  ]){
    assert(get('/cards/').includes('>'+ability+'</option>'),ability);
    const hits=search({ability}).hits;
    assert.equal(hits.length,count,ability);
    for(const {id} of hits){
      assert(!ids.has(id),id);
      ids.add(id);
      const html=get(cardPath(id));
      assert(html.includes('href="/cards/?ability='+encodeURIComponent(ability)+'"'),id);
      assert(html.includes('https://dm.takaratomy.co.jp/rule/qa/'+faq+'/'),id);
      for(const text of [condition,...shieldNotes[id]])assert(html.includes(escapeHTML(text)),id+' '+text);
    }
  }
  assert.deepEqual(ids,new Set(Object.keys(shieldNotes)));
  const printed=new Set(source.filter(c=>c.faces.some(shieldTag)).map(c=>c.id));
  assert.deepEqual(ids,printed);
  assert.equal(shieldTags.length,3);
  assert(!ids.has('dm26rp3-002')); // grants the keyword to other cards
  const twin='dm24bd2-013',ability='スーパー・S・トリガー';
  assert(search({ability,type:'呪文'}).hits.some(c=>c.id===twin));
  assert(!search({ability,type:'クリーチャー'}).hits.some(c=>c.id===twin));
  assert.match(get(cardPath('dm26rp4-021')),/【プラス成立時】相手のクリーチャーをすべてタップ/);
  assert.match(get(cardPath('dmrp03-023')),/次の自分のターン終了時に敗北/);
});
const appCards=JSON.parse(readFileSync(new URL('../dist/cards.json',import.meta.url),'utf8')).cards;
const products=JSON.parse(readFileSync(new URL('./products.json',import.meta.url),'utf8'));
const paused=new Set(JSON.parse(readFileSync(new URL('./paused.json',import.meta.url),'utf8')));
for(const id of paused)delete products[id];
test('出し方を限定する条件と相手の登場を止める能力を実際の解説で区別する',()=>{
  const first=id=>get(cardPath(id)).match(/class="strategy-face">([\s\S]*?)<\/section>/)[1];
  for(const id of ['dmrp16-s05','dm23rp4-S04','dmrp05-009']){
    assert.doesNotMatch(first(id),/能力のタイミング　登場時|登場時の効果をもう一度|登場時の効果は倒しても/,id);
  }
  assert.match(first('dmrp16-s05'),/ウマキン☆プロジェクト/);
  assert.match(first('dmrp05-009'),/場に出てからマナ/);
  assert.match(first('dm23rp4-S04'),/場を離れた時/);
  assert.match(first('dmr21-l02'),/革命チェンジで出た時[\s\S]*同名の2枚目/);
  assert.match(first('dm23ex1-007'),/召喚で出た時・攻撃時[\s\S]*刃鬼から/);
  assert.match(first('dm22ex1-008'),/無月の門・絶はコストを支払わなくても召喚/);
  assert.match(first('dm24rp3-S05'),/召喚で出た時・プレイヤーへの攻撃時/);
  assert.match(first('dm25rp2-058'),/進化して出た時・進化元になる時[\s\S]*進化元なし/);
  assert.match(first('dm22rp1-2A'),/登場時・シビルカウント5達成中の攻撃時/);
  assert.match(first('dm25rp4-S05'),/登場時・攻撃時・D・D・Dで出た時/);
});

test('GRの条件・使うタイミング・自壊の選択を各カードの説明と照合する',()=>{
  const page=id=>get(cardPath(id)).split('<div class="tips"><h2>使い方</h2>')[1].split('</details>')[0];
  const roles=new Set();
  for(const card of appCards.filter(c=>c.gr&&c.text.includes('マナドライブ'))){
    const {id}=card,txt=card.text.normalize('NFKC'),body=page(id);
    const [,n,need]=txt.match(/(\d+)枚以上で(.+?)があれば/);
    const condition=need+'を含むマナ'+n+'枚以上';
    const timing=txt.includes('離れた時')?'場を離れた時':txt.includes('が攻撃する時')?'攻撃時':
      txt.includes('出た時')?'登場時':txt.includes('はじめてクリーチャーで攻撃')?'各ターンの最初の攻撃時':'条件を満たしている間';
    assert(body.split('</p>')[0].includes(condition),id);
    assert(body.includes('能力のタイミング　'+timing+'<'),id+' '+timing);
    assert.equal(body.includes('破壊すると、◇能力'),txt.includes('◇能力'),id);
    assert(body.includes('マナドライブ'+n+'　'),id);
    if(timing==='攻撃時'){
      assert(body.includes('攻撃時の能力を解決する時に'+condition),id);
      assert(body.includes('https://dm.takaratomy.co.jp/rule/qa/31971/'),id);
      assert(body.includes('href="'+cardPath('dmrp15-007')+'">荒舞の鎖 ナマケイラ</a>'),id);
      assert(body.includes('マナが'+(Number(n)-1)+'枚の例'),id);
      assert.doesNotMatch(body,/攻撃するまでに|攻撃後にも?使えるマナ|攻撃後にも必要なマナ/,id);
    }
    assert.doesNotMatch(body,/マナドライブの目安は|GR召喚で戦力を追加|GR召喚の前にマナの枚数と文明/,id);
    const role=body.match(/採用の狙い　([^<]+)/)[1];
    assert(!roles.has(role),id);
    roles.add(role);
    if(card.limit===0)assert.match(body,/採用不可/);
  }
  assert.match(page('dmrp12-045'),/相手の手札を見て[\s\S]*超GRの候補を比べる[\s\S]*ソゲキ/);
  assert.match(page('dmrp11-082'),/相手が捨てる札を選ぶ/);
  assert.match(page('dmrp10-021'),/手札は見ないで選ぶ/);
  assert.match(page('dmrp12-057'),/回収を見送ればマナは1枚増える/);
  assert.match(page('dmrp10-029'),/ラフシアⅢ自身のパワーが、バトル中は3000から6000/);
  assert.match(page('dm24rp4-060'),/コストの異なるエレメントが3つ以上[\s\S]*2000から12000/);
  assert.match(page('dm29-032'),/17000に。ゴッドから攻撃された場合は14000/);
  assert.match(page('dmex07-001'),/出た攻撃役を止める/);
  assert.match(page('dmrp12-m01'),/合計8枚[\s\S]*合計20枚/);
  assert.match(page('dmex05-002'),/相手の墓地すべて/);
});

test('all app cards and selectable art have a matching page',()=>{
  assert.deepEqual(new Set(cards.map(c=>c.id)),new Set(appCards.filter(c=>!c.deckSelectionError).map(c=>c.id)));
  assert.equal(cards.length,new Set(cards.map(c=>c.id)).size);
  assert(!cards.some(c=>c.id==='dm23bd4-010'));
  const found=new Set();
  const allAdvice=new Map();
  const ids=new Set(cards.map(c=>c.id));
  for(const [id,scene] of Object.entries(scenes)){
    assert(ids.has(id),'Unknown strategy scene '+id);
    assert(typeof scene==='string'&&scene.trim().length>=20&&scene.endsWith('。'),id);
  }
  const byPath=new Map(cards.map(c=>[cardPath(c.id),c]));
  const rules=new Map(appCards.map(c=>[c.id,c]));
  // Match the actual search result links, including the selected print at page boundaries.
  const defaults=createSearch(cards)({order:'debut-desc'});
  const homepageStamp=get('/').match(/id="recent"[^>]*data-catalog="([0-9a-f]{16})"/)?.[1];
  assert(homepageStamp);
  const adjacent=new Map(defaults.hits.map((card,i)=>[card.id,i]));
  const hrefs=defaults.hits.map(card=>resultTile(card,defaults.printing(card)).match(/class="tile" href="([^"]+)"/)[1]);
  const filters=get('/cards/');
  const labels=new Set(cards.flatMap(c=>c.civ.split('/')));
  for(const label of labels)assert(filters.includes('value="'+label+'"'),label);
  for(const c of cards){
    const html=get(cardPath(c.id));
    const quick=html.indexOf('id="quick-product" hidden');
    assert(quick>html.indexOf('id="current-print"')&&quick<html.indexOf('id="read-tabs"'),c.id);
    const position=adjacent.get(c.id);
    assert(html.includes('data-page="'+(1+Math.floor(position/pageSize))+'" data-previous="'+(hrefs[position-1]||'')+'" data-next="'+(hrefs[position+1]||'')+'"'),c.id);
    const {id,name,civ,type,cost,number,debut}=c;
    const summary={id,name,civ,type,cost,number,debut,prints:[],photos:c.photos??[],photoPage:c.photoPage};
    assert(html.includes('id="detail-recent" hidden data-catalog="'+homepageStamp+'"'),id);
    for(const print of [id,...c.prints]){
      const row=recentSummary(summary,print);
      assert.deepEqual(row.photos,c.photos?.includes(print)?[print]:[],print);
      assert.equal(resultTile(row,print),resultTile(c,print),print);
      assert.deepEqual(recentSummary(row,print),row,print);
    }
    assert(html.includes('data-summary="'+escapeHTML(JSON.stringify(summary))+'"'),id);
    const heading=html.match(/<h1 id="card-name">([\s\S]*?)<\/h1>/)?.[1];
    assert.equal(heading?.replaceAll(/<\/?span>/g,''),escapeHTML(c.name),c.id);
    const usage=html.match(/<div class="tips"><h2>使い方<\/h2>([\s\S]*?)<\/div>/)?.[1];
    assert(usage?.replace(/<[^>]*>/g,'').trim(),c.id);
    assert.doesNotMatch(usage,/undefined|NaN|\[object Object\]|null/);
    const strategy=usage.match(/<details class="strategy">([\s\S]+?)<\/details>/)?.[1];
    assert(strategy?.includes('カード情報から自動作成'),c.id);
    const plan=strategy.match(/<section class="playbook" data-mode="([^"]+)">([\s\S]*?)<\/section>/);
    assert(plan,c.id);
    assert.deepEqual([...plan[2].matchAll(/<li><b>([^<]+)<\/b><span>[^<]+<\/span><\/li>/g)].map(m=>m[1]),['序盤','中盤','終盤'],c.id);
    assert.match(plan[2],/<h4>(?:対策と注意点|相手に使われたら)<\/h4>/,c.id);
    for(const title of ['採用の狙い','環境デッキとの相性'])assert(plan[2].includes(title),c.id);
    const rule=rules.get(c.id),zone=planZone(rule);
    if(rule.spellFace?.civilizations?.length&&c.faces?.[1]?.type==='呪文'&&rule.spellFace.name===c.name.split('/').at(-1).trim()){
      assert.equal(c.faces[1].civ,rule.spellFace.civilizations.join('/'),c.id);
    }
    const ability=(rule.text||'').normalize('NFKC');
    const strike=ability.match(/^(ウラ・)?ニンジャ・ストライク\s*(\d+)(?:\(([光水闇火自然/]+)\))?/m);
    if(strike){
      assert(plan[2].includes('ニンジャ・ストライク'),c.id);
      if(strike[1]){
        const requirement=strike[3].split('/').join('と')+'を含む'+strike[2]+'枚以上';
        assert(plan[2].includes(requirement),c.id+' '+requirement);
      }else assert(plan[2].includes(strike[2]+'枚'),c.id);
    }
    if(/^G・ゼロ/m.test(ability)){
      assert(plan[2].includes('G・ゼロ'),c.id);
      assert.doesNotMatch(plan[2],/に届くまでの防御とマナ加速|1体にマナを集中/,c.id);
    }
    if(/^ウェーブストライカー/m.test(ability))assert(strategy.includes('ほかのウェーブストライカーが2体以上'),c.id);
    if(/このクリーチャーが(?:バトルゾーンに)?出た時、?または攻撃する時/.test(ability))assert.match(strategy,/登場時・攻撃時/,c.id);
    if(rule.g2672Plan){
      for(const size of [40,45,50,55,60]){
        const p=1-Array.from({length:4},(_,i)=>(size-5-i)/(size-i)).reduce((a,b)=>a*b,1);
        assert(plan[2].includes(size+'枚で'+(100*p).toFixed(1)+'%'),c.id);
      }
      assert(strategy.includes('場に12枚、マナに27枚'));
      assert.doesNotMatch(plan[2],/呼び分ける|まず1枚から/);
    }
    if(rule.redCircleMana&&rule.type==='cell'){
      assert(plan[2].includes(rule.civilizations.join('・')),c.id);
      assert(strategy.includes('手札にそろえる必要はなく'),c.id);
      assert(strategy.includes('山札から直接'),c.id);
    }
    if(c.id==='dmrp12-s04'){
      assert.deepEqual(c.faces.map(f=>f.civ),['水','闇']);
      assert(html.includes('闇・コスト4・呪文'));
    }
    if(rule.g568Alt?.g2725NightRush)assert(plan[2].includes(rule.g568Alt.paymentColors.join('と')+'を含む'+rule.g568Alt.cost+'マナ'),c.id);
    if(c.id==='dm26rp4-055')assert(usage.includes('次の相手ターンの守りには数えない'));
    if(c.id==='dm26rp4-S004')assert(usage.includes('1枚ずつ選んで捨てる'));
    if(c.type==='タマシード')assert.doesNotMatch(plan[2],/登場時の能力と本体を使い分ける|次の攻撃や進化元に使えるか/,c.id);
    assert.doesNotMatch(html,/日本一決定戦\s+日本一決定戦/,c.id);
    if(zone)assert.equal(plan[1],zone,c.id);
    if(zone&&html.includes('公式の大会リストで採用枚数を見る'))
      assert.doesNotMatch(plan[2],/掲載中の構成に採用例はありません/,c.id);
    assert.doesNotMatch(plan[2],/パワー2000の味方にこの強化を使うと/,c.id);
    if(rule.limit===0)assert(plan[2].includes('採用不可'),c.id);
    if(zone||rule.limit<=1||['special','unknown','variable','cell'].includes(plan[1]))assert(!plan[2].includes('試すなら'),c.id);
    for(const [,path] of plan[2].matchAll(/href="([^"]+)"/g))assert(deckPaths.includes(path)||byPath.has(path),c.id+' / '+path);
    assert.doesNotMatch(plan[2],/対応する掲載例は未確認|勝率|パワーの本体|\[[a-z]+\d+\]/,c.id);
    if(scenes[c.id])assert(plan[2].includes(escapeHTML(scenes[c.id])),c.id);
    const key=strategy.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    assert(!allAdvice.has(key),'Duplicate advice '+allAdvice.get(key)+' and '+c.id);
    allAdvice.set(key,c.id);
    const faces=strategy.split('<section class="strategy-face">').slice(1);
    assert.equal(faces.length,c.faces?.length||1,c.id);
    for(const face of faces){
      assert.match(face,/<h4>構築例　[^<]+<\/h4><p>.+?<\/p><h4>注意点<\/h4><p>[^<]{20,}<\/p>/,c.id);
      for(const [,path] of face.matchAll(/href="([^"]+)"/g)){
        if(path.startsWith('/cards/compare/?pair=')){
          const peer=shieldDecisions[c.id]?.compare[0];
          assert(peer&&byPath.has(cardPath(peer)),c.id);
          assert.equal(path,'/cards/compare/?pair='+c.id+','+peer);
        }else assert(byPath.has(path),c.id+' / '+path);
      }
      const base=face.match(/進化元の候補<\/h4><p><a href="([^"]+)">[^<]+<\/a>は「([^」]+)」/);
      if(base){
        const other=byPath.get(base[1]);
        assert.equal(c.type,'進化クリーチャー');
        assert.equal(other.type,'クリーチャー');
        assert.equal(c.civ,other.civ);
        assert(other.race.split('/').includes(base[2])||base[2]===other.civ+'のクリーチャー',c.id);
        assert(Number(other.cost)<Number(c.cost),c.id);
      }
      const alternative=face.match(/同じ文明・コストで比較<\/h4><p><a href="([^"]+)"/);
      if(alternative){
        const other=byPath.get(alternative[1]);
        assert(!c.faces&&!other.faces,c.id);
        assert.deepEqual([c.civ,c.cost,c.type],[other.civ,other.cost,other.type],c.id);
      }
      assert(!face.includes('href="'+cardPath(c.id)+'"'),c.id);
    }
    const paragraphs=[...usage.matchAll(/<p class="play-advice">(?:<strong>(.*?)<\/strong>)?([^<]+)<\/p>/g)];
    const manualShield=!c.faces&&shieldNotes[c.id];
    assert.equal(html.includes('自動作成した使い方'),!c.guide&&!manualShield,c.id);
    assert.equal(paragraphs.length,c.guide?0:c.faces?.length||1,c.id);
    for(const [,label,body] of paragraphs){
      if(c.faces)assert(label,c.id);
      assert(body.trim().length>15&&body.length<=140,c.id);
    }
    // The guide includes article printings in addition to the game's selectable art.
    const versions=new Set([c.id,...c.prints]);
    for(const p of cardPrintings(c.id))assert(versions.has(p.id),p.id);
    const matched=JSON.parse(html.match(/<script type="application\/json" id="products">([^<]*)<\/script>/)[1]);
    const expected={};
    for(const id of versions){
      assert(html.includes('option value="'+id+'"'),id);
      if(products[id]){
        expected[id]=products[id];
        found.add(id);
      }
    }
    assert.deepEqual(matched,expected,c.id);
    const offers=new Set(Object.keys(matched));
    for(const [,edition] of html.matchAll(/data-photo="([^"]+)"/g))offers.add(edition);
    if(offers.size)assert(validScope([...offers].join(',')),'price scope '+c.id);
    assert.deepEqual(c.products||{},expected,c.id);
    for(const id of versions){
      const link=storeLink(c,id);
      const number=(id===c.id&&c.number||id).toUpperCase();
      const target=expected[id]||'https://search.rakuten.co.jp/search/mall/'+encodeURIComponent('デュエマ '+c.name+' '+number)+'/';
      assert(link.includes('href="'+escapeHTML(target)+'"'),id);
      assert(link.includes(expected[id]?'このカードを見る':'このカードを検索'),id);
    }
  }
  assert.equal(found.size,Object.keys(products).length);
});
test('photo index only contains active card snippets, and filters by the requested printing',()=>{
  const sources={};
  if(adsPath)for(const row of JSON.parse(readFileSync(adsPath,'utf8'))){
    if(products[row.id]&&validateAd(row)==='image')sources[row.id]=row.source;
  }
  assert.deepEqual(JSON.parse(read('/photo-links.json')),sources);
  const pages=photoPages(cards);
  const ordered=defaultCatalog(cards);
  const defaults=Object.keys(sources).length?Math.ceil(cards.length/pageSize):0;
  const played=new Set(records.flatMap(deck=>deck.cards.map(r=>r.id)));
  const count=cards.filter(c=>[c.id,...c.prints].some(id=>played.has(id))).length;
  const eventGroups=new Map();
  for(const [index,card] of cards.entries()){
    const group=Math.floor(index/pageSize);
    const hasGroup=card.photos?.length&&group<Math.ceil(count/pageSize);
    assert.equal(card.tournamentPage,hasGroup?group:undefined,card.id);
    for(const id of card.photos||[]){
      const expected=hasGroup?'tournament-'+group:card.photoPage;
      assert(resultTile(card,id,'tournament').includes('data-photo-page="'+expected+'"'),id);
      if(!hasGroup)continue;
      const name='photo-links-tournament-'+group+'.json';
      if(!eventGroups.has(name))eventGroups.set(name,{});
      eventGroups.get(name)[id]=sources[id];
    }
  }
  assert.equal(pages.length,defaults+eventGroups.size);
  for(const {file} of pages.slice(defaults)){
    assert(eventGroups.has(file));
    assert.deepEqual(JSON.parse(read('/'+file)),eventGroups.get(file),file);
    eventGroups.delete(file);
  }
  assert.equal(eventGroups.size,0);
  for(const [i,{file}] of pages.slice(0,defaults).entries()){
    const expected={};
    for(const card of ordered.slice(i*pageSize,(i+1)*pageSize)){
      for(const id of card.photos||[]){
        assert.equal(card.photoPage,i);
        assert(resultTile(card,id).includes('data-photo-page="'+i+'"'));
        expected[id]=sources[id];
      }
    }
    assert.deepEqual(JSON.parse(read('/'+file)),expected,file);
  }
  assert.equal(get('/cards/').includes('value="photos"'),!!Object.keys(sources).length);
  for(const c of cards){
    assert.deepEqual(c.photos||[],[c.id,...c.prints].filter(p=>sources[p]),c.id);
  }
  const search=createSearch(cards);
  assert.deepEqual(search({photos:'1'}).hits.map(c=>c.id),cards.filter(c=>c.photos).map(c=>c.id));
  const card={...cards.find(c=>c.id==='dm01-100'),photos:['dm24sd1-012']};
  const single=createSearch([card]);
  assert.equal(single({photos:'1',q:'ＤＭ０１－１００'}).hits.length,0);
  assert.equal(single({photos:'1',q:'DM24SD1'}).hits.length,1);
  assert.equal(resultPrinting(card,[],card.id),card.id);
  assert.equal(resultPrinting(card,[],card.id,true),card.photos[0]);
  assert.equal(resultPrinting(card,['dm01100'],card.photos[0]),card.id);
  assert(!resultTile(card,card.id).includes('data-photo='));
  assert(resultTile(card).includes('data-photo="dm24sd1-012"'));
  assert(resultTile(card).includes('/cards/dm01-100/?print=dm24sd1-012'));
  assert(!favoriteTile(card,card.photos[0],true).includes('value="dm01-100"'));
});
test('shop reprints belong to the official card and stay on its existing detail page',()=>{
  const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
  const references=json('../tools/image-reference-prints.json').prints;
  const pools=json('../tools/virtual-product-pools-2761.json').products.flatMap(p=>p.rows);
  const pairs=new Set([...references,...pools].map(p=>p.id+':'+p.canonicalId));
  const byId=new Map(cards.map(c=>[c.id,c]));
  for(const [id,base] of Object.entries(json('./product-printings.json'))){
    assert(pairs.has(id+':'+base),id);
    const c=byId.get(base);
    assert(!byId.has(id)&&c.prints.includes(id),id);
    assert.equal(matchedPrinting(c,normalize(id)),id);
    assert(tile(c,id).includes(cardPath(base)+'?print='+encodeURIComponent(id)),id);
    assert.equal(editionLinks(c.name,id).official,'https://dm.takaratomy.co.jp/card/detail/?id='+id);
    if(c.photos?.includes(id)){
      assert.equal(resultPrinting(c,[normalize(id)],base,true),id);
      if(!c.photos.includes(base))assert.equal(resultPrinting(c,[normalize(base)],id,true),'');
    }
  }
});
test('hiragana, card numbers and selected editions survive the search to shopping flow',()=>{
  assert.equal(normalize('へぶんずげーと'),normalize('ヘブンズ・ゲート'));
  const c=cards.find(c=>c.id==='dmrp21-007');
  const p=matchedPrinting(c,normalize('ＤＭ２３ＲＰ１－ＴＲ９'));
  assert.equal(p,'dm23rp1-TR9');
  assert.equal(matchedPrinting(c,['いんふぇる','dm23rp1tr9']),p);
  assert.equal(matchedPrinting(c,['dm23rp1']),p);
  assert.equal(matchedPrinting(c,['dm23']),'');
  assert(tile(c,p).includes('/cards/dmrp21-007/?print=dm23rp1-TR9'));
  const links=editionLinks(c.name,p,products[p]);
  if(!paused.has(p))assert.equal(links.product,products[p]);
  const sold=editionLinks(c.name,'dm23bd4-018');
  assert(decodeURIComponent(sold.product).includes('DM23BD4-018'));
  assert(!decodeURIComponent(sold.all).includes('DM23BD4-018'));
  assert(sold.product.startsWith('https://search.rakuten.co.jp/'));
  assert(!tile({...c,name:'<div>'}).includes('<div>'));
});
test('direct purchase links resolve displayed numbers and reject ambiguous or unknown editions',()=>{
  for(const card of cards){
    const versions=[{id:card.id,number:card.number},...card.prints.map(id=>({id}))];
    assert.equal(resolvePrinting(versions,[]),card.id);
    for(const {id,number} of versions){
      assert.equal(resolvePrinting(versions,[id]),id);
      assert.equal(resolvePrinting(versions,[(number||id).toUpperCase()]),id);
    }
  }
  const editions=[{id:'dm26rp3-004'},{id:'dm26rp3-SEC013'}];
  assert.equal(resolvePrinting(editions,['ＤＭ２６ＲＰ３－ＳＥＣ０１３']),'dm26rp3-SEC013');
  for(const params of [[''],['dm26rp3-SEC'],['dm26rp3-SEC999'],['dm26rp3-004','dm26rp3-SEC013']])
    assert.equal(resolvePrinting(editions,params),'');
  assert.equal(resolvePrinting([...editions,{id:'dm26rp3-sec013'}],['dm26rp3-SEC013']),'');
});
test('card previews on approved hosts expose guide links outside gameplay',()=>{
  for(const view of ['online','battle','manual','replay','home','unknown'])
    for(const host of ['localhost','atsushisora.github.io','duema-deck-lab.com'])assert.equal(guideURL(view,'dm16-007',null,host),'');
  for(const view of ['deck','editor','analysis','decks','setup','challenge','strongest','offline','endurance','history','records','practice','beginner','tournament','duel','account']){
    for(const host of ['example.org','duema-deck-lab.netlify.app','atsushisora.github.io.example.org','duema-deck-lab.com.example.org'])assert.equal(guideURL(view,'dm16-007',null,host),'');
    assert.equal(guideURL(view,'dm23bd4-010',null,'atsushisora.github.io'),'');
    for(const host of ['duema-deck-lab.com','atsushisora.github.io'])
      assert.equal(guideURL(view,'dmrp21-007','dmart23-005',host),origin+'/cards/dmrp21-007/?print=dmart23-005');
    assert.equal(guideURL(view,'dmrp21-007','dmart23-005','localhost'),'http://127.0.0.1:4174/cards/dmrp21-007/?print=dmart23-005');
  }
});
test('internal links, ads, canonical URLs and sitemap',()=>{
  const map=new Set([...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
  const targets=new Set(),graph=new Map(),titles=new Set(),descriptions=new Set();
  for(const path of [...Object.values(paths),...metaPages,'/decks/collections/','/decks/practice/',...practiceRows.map(d=>'/decks/practice/'+d.id+'/'),...winnersForPages.filter(d=>d.result==='優勝').map(d=>winnerPath(d.id)),...archivePages,'/cards/','/cards/events/','/decks/','/decks/pairs/','/decks/list/','/guides/',...cards.map(c=>cardPath(c.id))]){
    const html=get(path);
    // An edition-specific ?print link should not substitute for a link to the canonical page.
    if(map.has(origin+path)){
      graph.set(path,[...html.matchAll(/<a [^>]*href="(\/[^"?#]*)(?:#[^"]*)?"/g)].map(m=>m[1]));
    }
    const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert(title&&!titles.has(title),'Missing or duplicate title: '+path);
    assert(description&&!descriptions.has(description),'Missing or duplicate description: '+path);
    titles.add(title);
    descriptions.add(description);
    const schema=JSON.parse(html.split('<script type="application/ld+json">')[1].split('</script>')[0]);
    if(path==='/')assert.equal(schema['@type'],'WebSite');
    else {
      assert.equal(schema['@type'],'BreadcrumbList');
      assert.equal(schema.itemListElement.at(-1).item,origin+path);
    }
    const section=path.match(/^\/(cards|decks|guides)\//)?.[1];
    const cover=previews[path]?.[0]||(section?'cover-'+section+'.png':'share.jpg');
    assert(html.includes('property="og:image" content="'+origin+'/'+cover+'"'),path);
    if(section)assert.equal(readFileSync(new URL(output+'/'+cover,import.meta.url)).readUInt32BE(16),1200);
    assert(html.includes('property="og:image:width" content="1200"')&&html.includes('property="og:image:height" content="630"'));
    assert.equal(map.has(origin+path),!html.includes('noindex,follow'),path);
    assert(html.includes('rel="canonical" href="'+origin+path+'"'));
    assert(!/\.md"|\*\*|href="undefined"|内部用|公開前の検討用|\/Users\//.test(html),path);
    if(html.includes('hb.afl.rakuten.co.jp'))assert(adsPath&&html.includes('広告</b>')&&html.includes('報酬'),path);
    if(!adsPath)assert(!html.includes('hbb.afl.rakuten.co.jp'),path);
    for(const [,href] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g))targets.add(href.split(/[?#]/)[0]);
  }
  const reachable=new Set(['/']);
  for(const page of reachable)for(const to of graph.get(page)||[])reachable.add(to);
  for(const url of map)assert(reachable.has(url.slice(origin.length))&&graph.has(url.slice(origin.length)),url);
  for(const target of targets)assert(existsSync(new URL(output+file(target),import.meta.url)),target);
  assert(get('/cards/dmrp21-007/').includes('G・ストライク'));
  const contact=get('/contact/');
  assert(contact.includes('id="card-report"')&&contact.includes('src="/card-report.js"'));
  assert(!contact.includes('{{card-report}}'));
  assert(get('/cards/dm01-100/').includes('id="report-this-card" href="/contact/#card-report"'));
  assert(get('/contact/').includes('mailto:duema.decklab@gmail.com'));
  assert(get('/decks/dm24-sd2/').includes('/cards/dm16-007/'));
});

if(adsPath)test('Rakuten originals appear once per eligible product, never on a different edition',()=>{
  const rows=JSON.parse(readFileSync(adsPath,'utf8'));
  const imageIDs=new Set();
  const editions=new Set(cards.flatMap(c=>[c.id,...c.prints]));
  const {ads,cardImages}=readAds(adsPath,editions,new Set(rows.map(row=>row.id)));
  assert.equal(ads.size,0);
  assert.equal(cardImages.size,0);
  const loc={S01:paths[2],S02:paths[3],S03:paths[4],S07:paths[19],S08:paths[2],S09:paths[3],S10:paths[4]};
  for(const row of rows.filter(r=>destinations.has(r.id))){
    const kind=validateAd(row);
    const {id,source}=row;
    const c=cards.find(c=>c.id===id||c.prints.includes(id));
    const html=get(loc[id]||cardPath(c.id));
    if(paused.has(id)){assert(!html.includes(source));continue}
    assert.equal(html.split(source).length,2,id);
    assert(!html.includes('class="notice"'),id);
    const section=loc[id]?html:html.split('<template data-image="'+id+'">')[1]?.split('</template>')[0];
    assert(section?.includes(source),id);
    if(!loc[id]){
      const gallery=html.indexOf('id="gallery"');
      const media=html.indexOf('class="card-media"'),stats=html.indexOf('class="box stats"');
      assert(html.indexOf('id="card-name"')<html.indexOf('class="detail"')&&html.indexOf('class="detail"')<media,id);
      assert(media<gallery&&gallery<html.indexOf(source)&&html.indexOf(source)<stats,id);
    }
    const ad=section.split('<aside class="ad">').slice(1).map(x=>x.split('</aside>')[0]).find(x=>x.includes(source));
    assert(ad?.startsWith('<b>広告</b>')&&ad.includes(source),id);
    assert(ad.indexOf('class="ad-note"')>ad.indexOf(source)&&ad.includes('報酬'),id);
    if(kind==='image'){
      const src=source.match(/src="([^"]+)"/)[1];
      const pc=new URL(src).searchParams.get('pc');
      assert(!imageIDs.has(pc),id);
      imageIDs.add(pc);
      assert.throws(()=>validateAd({...row,source:source.replace('/hgb/','/hgb/other-')}));
      assert.throws(()=>validateAd({...row,source:source.replace('s=240x240','s=400x400')}));
      assert.throws(()=>validateAd({...row,source:source.replace('border="0"','onload="x"')}));
    }
    assert.throws(()=>validateAd({...row,productUrl:row.productUrl+'other'}));
  }
  for(const row of rows.filter(r=>paused.has(r.id)))assert(!get('/').includes(row.source));
  assert(get('/privacy/').includes('Cookie'));
  if(preview)assert(read('/robots.txt').includes('Disallow: /'));
});

test('guide-only winners have a complete list and a single official result',()=>{
  const additions=JSON.parse(readFileSync(new URL('guide-winners.json',import.meta.url)));
  const sources=JSON.parse(readFileSync(new URL('event-cards.json',import.meta.url)));
  for(const d of additions){
    assert.equal(d.mainCount,40);
    assert.equal(d.cards.reduce((sum,row)=>sum+row.count,0),40);
    assert.equal(new Set(d.cards.map(row=>row.id)).size,d.cards.length);
    assert.equal(records.filter(row=>row.event===d.event&&row.result==='優勝').length,1);
    assert(get('/decks/').includes(d.source));
    if(d.id==='guide-area26hk'){
      for(const {id,count} of d.cards)assert(sources.area26hk_deck[id].includes(count),id);
    }
  }
});
test('the event archive links every card and counts decks once',()=>{
  const index=get('/cards/events/');
  const notes=JSON.parse(readFileSync(new URL('play-notes.json',import.meta.url),'utf8'));
  for(const [id,note] of Object.entries(notes))assert(get(cardPath(id)).includes(escapeHTML(note)));
  const strategies=JSON.parse(readFileSync(new URL('strategy-notes.json',import.meta.url),'utf8'));
  assert.equal(new Set(Object.values(strategies)).size,Object.keys(strategies).length);
  for(const [id,note] of Object.entries(strategies))assert(get(cardPath(id)).includes(escapeHTML(note)),id);
  for(const id of Object.keys(strategies))assert(!get(cardPath(id)).includes('noindex,follow'),id);
  const ids=new Set(records.flatMap(d=>d.cards.map(row=>row.id)));
  const groups=cards.filter(c=>[c.id,...c.prints].some(id=>ids.has(id)));
  const decks=JSON.parse(readFileSync(new URL('meta-decks.json',import.meta.url),'utf8'));
  const metaIDs=new Set(Object.values(decks).flatMap(deck=>Object.keys(deck.cards)));
  for(const c of [...groups,...cards.filter(c=>metaIDs.has(c.id)),...cards.filter(c=>[c.id,...c.prints].some(id=>id.startsWith('dm26rp4-')))])
    assert(c.guide||strategies[c.id],c.id);
  assert(index.includes('全'+groups.length+'種類'));
  assert(get('/cards/dmex16-078/').includes('3枚入りが1件、4枚入りが1件'));
  for(const {id,prints} of groups){
    const matches=records.filter(d=>d.cards.some(row=>row.id===id||prints.includes(row.id)));
    assert.equal(index.split('href="'+cardPath(id)+'"').length,2,id);
    const page=get(cardPath(id));
    assert(page.includes(records.length+'件のうち'+matches.length+'件で採用。'),id);
    const years=[...page.matchAll(/>(\d{4})年度　/g)].map(m=>Number(m[1]));
    assert.deepEqual(years,matches.map(d=>d.year).sort((a,b)=>b-a));
  }
});
test('product destinations are unique, and held editions use search only',()=>{
  const urls=Object.values(products);
  assert.equal(new Set(urls).size,urls.length);
  for(const u of urls)assert.match(u,/^https:\/\/item\.rakuten\.co\.jp\/[\w-]+\/[\w.-]+\/$/);
  for(const c of cards.filter(c=>[c.id,...c.prints].some(id=>destinations.has(id)))){
    const block=JSON.parse(get(cardPath(c.id)).split('id="products">')[1].split('</script>')[0]);
    for(const id of [c.id,...c.prints])assert.equal(block[id],products[id],id);
  }
  assert(existsSync(new URL(output+'/share.jpg',import.meta.url)));
});

test('Mugen Crime advice matches the payment and tactics of each playable card',()=>{
  const tactics=JSON.parse(readFileSync(new URL('mugen-tactics.json',import.meta.url)));
  const listed=appCards.filter(c=>c.mugenCrime);
  assert.deepEqual(new Set(Object.keys(tactics)),new Set(listed.map(c=>c.id)));
  for(const c of listed){
    const html=get(cardPath(c.id)).split('<section class="playbook"')[1].split('</section>')[0];
    const verb=c.type==='spell'?'唱えられます':'召喚できます';
    const text='自分のクリーチャー'+c.mugenCrime+'体のタップと、'+c.civ.split('/').join('・')+'を含む'+c.mugenCrime+'マナの支払いで、手札または墓地から'+verb+'。';
    assert(html.includes(text),c.id+' '+text);
    for(const note of tactics[c.id])assert(html.includes(note),c.id+' '+note);
    assert.doesNotMatch(html,/別のシノビ|ニンジャ・ストライク|undefined/);
  }
});

test('play advice distinguishes timing, thresholds, multiple faces and other editions',()=>{
  assert.match(get(cardPath('dm01-042')),/パワー4000/);
  assert.match(get(cardPath('dm01-101')),/パワー2000以下の相手/);
  assert.match(get(cardPath('dm14-015')),/合わせて6体/);
  assert.match(get(cardPath('dm24rp3-065')),/パワーを3000下げて/);
  assert.match(get(cardPath('dmrp08-s08')),/スマッシュ・バースト[^<]+<\/p><p class="play-advice"><strong>絶対無敵シールド<\/strong>敗北/);
  for(const id of ['dm06-s08','dmex04-001'])assert.match(get(cardPath(id)),/シールドを墓地に送れる/);
});

test('first page, guided cards and same-face filters including linked cards',()=>{
  const search=createSearch(cards);
  const html=get('/cards/');
  const first=search({order:'debut-desc'}).hits.slice(0,pageSize).map(c=>resultTile(c,undefined,'debut-desc')).join('');
  assert.match(html,/<option value="debut-desc" selected>初登場が新しい順/);
  assert.match(html,/<a id="all-cards" href="\/cards\/" aria-current="page">全て<\/a>/);
  assert.deepEqual(search({order:'tournament'}).hits.map(c=>c.id),cards.map(c=>c.id));
  assert(html.includes('id="results" class="tiles image-grid">'+first+'</div>'));
  assert.deepEqual([...html.matchAll(/data-view="(\w+)" aria-controls="results" aria-pressed="(\w+)"/g)].map(m=>m.slice(1)),[['grid','true'],['list','false'],['album','false']]);
  assert(html.includes('1 / '+Math.ceil(cards.length/pageSize)));
  for(const q of ['鉄初逆夢','銃初逆夢 ザ・ウィニー']){
    const {hits}=search({q});
    assert.deepEqual(hits.map(c=>c.id),['dm26rp3-028']);
    assert.match(hits[0].name,/^銃初逆夢/);
  }
  const guided=search({guide:'1'}).hits;
  assert.doesNotMatch(html,/name="(?:guide|photos)"|詳しい解説あり|value="guide"/);
  assert(html.includes('全カードの「使い方」から「詳しい解説」'));
  const notes=JSON.parse(readFileSync(new URL('play-notes.json',import.meta.url),'utf8'));
  // Six long-form guides are sourced from the combinations article.
  const expected=new Set([...Object.keys(notes),'dm16-007','dmrp09-s03','dmrp18-km2','dm01-100','dm22rp1-1B','dm22rp1-017']);
  assert.deepEqual(new Set(guided.map(c=>c.id)),expected);
  assert.equal(new Set(guided.map(c=>c.name)).size,guided.length);
  assert(cards.slice(0,37).every(c=>c.guide));
  for(const c of guided)assert(get(cardPath(c.id)).includes('<h2>使い方</h2>'));
  assert.equal(search().hits.length,cards.length);
  const spell={q:'ステゴロ・カイザー',type:'呪文',cost:'3'};
  const c=search(spell).hits.find(x=>x.id==='dmbd09-010');
  assert.equal(c.cost,'3');
  assert(!search({...spell,type:'クリーチャー'}).hits.some(x=>x.id===c.id));
  const blueprint={q:'dmex17-105',type:'呪文',cost:'2',civ:'自然'};
  assert.equal(search(blueprint).hits[0].civ,'自然');
  assert.equal(search({...blueprint,civ:'光'}).hits.length,0);
  assert.equal(search({q:'コピット大冒険',type:'呪文',cost:'4'}).hits[0].id,'dmex04-021');
  assert.equal(search({q:'激竜王ガイアール・オウドラゴンP',cost:'10+'}).hits.filter(c=>c.id.startsWith('dmpcd03-a')).length,3);
  const sorted=search({type:'呪文',order:'cost'}).hits;
  assert(sorted.every((c,i)=>!i||(c.costs[0]??Infinity)>=(sorted[i-1].costs[0]??Infinity)));
  assert(cards.every(c=>!c.faces||c.faces.every(f=>f.type&&f.civ)));
  assert.equal(search({q:'dmrp05-011',type:'呪文'}).hits[0].cost,'5');
  assert.equal(search({q:'dmrp05-011',type:'クリーチャー'}).hits[0].cost,'2');
});

test('card plans preserve timing, printed requirements and links to the partner',()=>{
  for(const [id,pair,...parts] of [
    ['dmrp07-s03','dmsd09-018','5枚目を解決','オーラを選んでも'],
    ['dm29-037','dm15-024','全部タップ','自身にブロッカー'],
    ['dm04-030','dmr09-021','水のクロック','自分の守り'],
    ['dmrp03-020','dmbd10-010','出せるのは4だけ','デドダムを破壊'],
    ['dmbd15-008','dmrp17-s01','まず1枚引く','コスト5以下','コスト4以下'],
    ['dm26ex4-010',null,'光と水を含む6枚以上'],
    ['dm25ex1-084',null,'自然を含む3枚以上'],
    ['dmex17-107',null,'ジェネレート','クロスする分は別'],
    ['dm30-s01',null,'シールドが0枚','同名クリーチャーがいない'],
    ['dmr15-010',null,'相手の墓地にカードが5枚以上'],
    ['dm16-004',null,'双方の場を合わせてアーマード・ドラゴンが2体']
  ]){
    const strategy=get(cardPath(id)).match(/<details class="strategy">([\s\S]+?)<\/details>/)[1];
    if(pair)assert(strategy.includes('href="'+cardPath(pair)+'"'),id);
    for(const part of parts)assert(strategy.includes(part),id+' '+part);
  }
});

test('catalog orders keep ties stable, missing stats last and the selected edition in sync',()=>{
  const make=(id,name,civ,cost,power,extra={})=>({id,name,civ,type:'クリーチャー',cost:String(cost),costs:[cost],power,tags:[],prints:[],...extra});
  const rows=[
    make('dm10-01','い','水',5,'3000+',{prints:['dm01-02'],photos:['dm01-02']}),
    make('dm02-02','あ','光',2,'—',{type:'呪文',guide:true}),
    make('dm03-03','う','光/水',5,'-5000',{guide:true,prints:['dm04-01','dm05-01']}),
    make('dm04-04','え','火','∞','∞',{costs:[]}),
  ];
  const search=createSearch(rows);
  const names=(order,preferred)=>search({order},preferred).hits.map(c=>c.name).join('');
  assert.equal(names('name'),'あいうえ');
  assert.equal(names('name-desc'),'えういあ');
  assert.equal(names('cost'),'あいうえ');
  assert.equal(names('cost-desc'),'えいうあ');
  assert.equal(names('power'),'ういえあ');
  assert.equal(names('power-desc'),'えいうあ');
  assert.equal(names('civ'),'あういえ');
  assert.equal(names('type'),'いうえあ');
  assert.equal(names('prints'),'ういあえ');
  assert.equal(names('number'),'いあうえ');
  assert.equal(names('number-desc'),'えうあい');
  assert.equal(names('number',new Map([['dm10-01','dm10-01']])),'あうえい');
  assert.equal(names(''),'いあうえ');
  assert.equal(names('unknown'),'いあうえ');
  const reversed=createSearch(rows.toReversed());
  assert.equal(reversed({order:'photos'}).hits[0].id,'dm10-01');
  assert.equal(reversed({order:'photos'},new Map([['dm10-01','dm10-01']])).hits[0].id,'dm04-04');
  const actual=createSearch(cards);
  const spell=actual({q:'ステゴロ・カイザー',type:'呪文',order:'power-desc'}).hits.find(c=>c.id==='dmbd09-010');
  assert.equal(spell.power,'—');
  assert.match(resultTile(spell,spell.id,'power-desc'),/パワー —/);
  assert.match(resultTile(rows[0],'dm01-02','number'),/DM01-02/);
  assert.match(resultTile(rows[2],rows[2].id,'prints'),/収録番号 3件/);
});

test('debut uses the first known release across editions and keeps unknown promo months last in their fiscal year',()=>{
  for(const {id,debut} of cards){
    const year=Math.floor(debut/10000),month=Math.floor(debut/100)%100,day=debut%100;
    assert(Number.isInteger(debut)&&year>=2002&&month<=12&&(!day||month&&day<=new Date(year,month,0).getDate()),id);
  }
  const search=createSearch(cards);
  assert.equal(search({order:'debut'}).hits[0].id,'dm01-062');
  const recent=search({order:'debut-desc'}).hits;
  assert.equal(recent[0].debut,Math.max(...cards.map(c=>c.debut)));
  assert.equal(cards.find(c=>c.id==='dmx09-002').debut,20020000);
  const reprint=search({q:'dm24sd2-006',order:'debut-desc'}).hits[0];
  assert.equal(reprint.id,'dm16-007');
  assert.match(resultTile(reprint,'dm24sd2-006','debut-desc'),/DM24SD2-006.*初登場 2005年12月17日/s);
  const dates=[20220400,20220331,20220000,20230331,20230400,20230400,undefined];
  const rows=dates.map((debut,i)=>({...cards[i],debut}));
  const custom=createSearch(rows);
  for(const [order,indices] of [['debut',[1,0,3,2,4,5,6]],['debut-desc',[4,5,3,0,2,1,6]]]){
    assert.deepEqual(custom({order}).hits.map(c=>c.id),indices.map(i=>rows[i].id));
    assert.match(tile(rows[2],'',order),/初登場 2022年度/);
    assert.match(tile(rows[0],'',order),/初登場 2022年4月</);
  }
});

test('compressed catalog matches plain JSON, with fallback for older browsers and bad downloads',async()=>{
  const gzip=readFileSync(new URL(output+'/cards.json.gz',import.meta.url));
  assert(gzip.length<Buffer.byteLength(read('/cards.json'))/3);
  const calls=[];
  const serve=async path=>{
    calls.push(path);
    return new Response(path.endsWith('.gz')?gzip:read('/cards.json'));
  };
  assert.deepEqual(await fetchCards(serve),cards);
  assert.deepEqual(calls,['/cards.json.gz']);
  calls.length=0;
  assert.equal((await fetchCards(serve,null)).length,cards.length);
  assert.deepEqual(calls,['/cards.json']);
  assert.deepEqual(await fetchCards(p=>p.endsWith('.gz')?new Response('broken'):serve(p)),cards);
  await assert.rejects(fetchCards(async()=>new Response('',{status:404})));
});

import {purchaseListURL} from '../dist/guide-link.js';
import {suggestions} from './assets/discover.js';
import {mergeMissing,shopCode,listRows,shortages,changeQuantity,favoriteTile,storeLink} from './assets/shopping.js';
import {combos,swaps} from './pairs.mjs';

test('purchase list keeps editions and extra zones separate, without transmitting deck metadata',()=>{
  const id='dmrp21-007',alt='dm23rp1-TR9';
  const deck={name:'private-name',cards:[{id,count:2}],cardArt:{[id]:[null,alt]},extraCards:[{id:'dm16-007',count:1}]};
  const url=new URL(purchaseListURL('editor',deck,'localhost'));
  assert.equal(url.pathname,'/decks/list/');
  assert(!url.search&&!url.href.includes(deck.name));
  assert.deepEqual(listRows(cards,url.hash).map(r=>r.id),[id,alt,'dm16-007']);
  const rows=listRows(cards,url.hash+','+id+':2');
  assert.deepEqual(shortages(rows,{[id]:1,[alt]:5}).map(r=>r.missing),[2,0,1]);
  assert.equal(purchaseListURL('deck',deck,'127.0.0.1'),url.href);
  for(const view of ['manual','online','battle','replay','home'])assert.equal(purchaseListURL(view,deck,'localhost'),'');
  assert.equal(purchaseListURL('editor',deck,'example.org'),'');
  assert.equal(purchaseListURL('deck',{cards:[{id:'dm23bd4-010',count:1}]},'localhost'),'');
  for(const bad of ['#unknown:1','#dm16-007:0','#dm16-007:-1','#dm16-007:3:2','#dm16-007:300,dm16-007:1','#%ZZ:1'])
    assert.throws(()=>listRows(cards,bad));
});
test('forty-card exercise needs only one additional copy',()=>{
  const html=get('/decks/list/');
  const preset=attr=>listRows(cards,html.split('data-'+attr+'="')[1].split('"')[0]);
  const before=preset('before'),after=preset('after');
  for(const rows of [before,after]){
    assert.equal(rows.reduce((n,r)=>n+r.need,0),40);
    assert.deepEqual(rows.map(r=>r.id).sort(),Array.from({length:11},(_,i)=>'dm24sd2-'+String(i+1).padStart(3,'0')));
  }
  assert.deepEqual(before.slice().sort((a,b)=>a.id.localeCompare(b.id)).map(row=>row.need),[4,2,4,2,4,4,4,4,4,4,4]);
  const missing=shortages(after,Object.fromEntries(before.map(r=>[r.id,r.need]))).filter(r=>r.missing);
  assert.deepEqual(missing.map(r=>[r.id,r.missing]),[['dm24sd2-002',1]]);
  assert(get(paths[15]).includes('/decks/list/#'));
  assert(get(paths[18]).includes('id="budget"')&&!get(paths[18]).includes('{{budget}}'));
});
test('each recommendation appears on both card pages and in the comparison',()=>{
  assert.equal(combos.length,14);assert.equal(swaps.length,10);
  for(const [a,b,,why] of [...combos,...swaps]){
    for(const path of [cardPath(a),cardPath(b),'/decks/pairs/'])assert(get(path).includes(escapeHTML(why)),path);
  }
});
test('unverified shops stay out of both builds',()=>{
  const candidates=JSON.parse(readFileSync(new URL('./product-candidates.json',import.meta.url)));
  assert.equal(new Set(Object.values(candidates)).size,Object.keys(candidates).length);
  for(const [id,url] of Object.entries(candidates)){
    const c=cards.find(c=>c.id===id||c.prints.includes(id));
    assert(c&&!destinations.has(id)&&!paused.has(id));
    assert.equal(new URL(url).origin,'https://item.rakuten.co.jp');
    assert(!get(cardPath(c.id)).includes(url));
  }
  assert(!existsSync(new URL(output+'/product-candidates.json',import.meta.url)));
});

test('DM26-RP4 guide maps every printing and all four pieces to the correct face',()=>{
 const all=JSON.parse(readFileSync(new URL('../tools/dm26rp4-editions-2821.json',import.meta.url)));
 assert.equal(all.length,161);
 assert.equal(all.filter(x=>x.alternate).length,66);
 const feature=get('/cards/dm26rp4/').split('<article class="showcase new-set">')[1].split('</article>')[0];
 const mascot='<img class="lab-dragon" src="/dragon-booster.png" width="144" height="144" alt="">';
 assert(feature.split('<h1>')[0].includes(mascot));
 assert.doesNotMatch(feature.replace(mascot,''),/<svg|<img|<picture|<canvas|background-image/i);
 assert.equal(feature.match(/data-group="new"/g).length,95);
 assert.equal(feature.match(/data-group="reprint"/g).length,41);
 assert.equal(feature.match(/data-group="variant"/g).length,25);
 assert(feature.includes('全128種類')&&feature.includes('161件掲載'));
 const tiles=feature.split('<div class="set-item"').slice(1);
 assert.equal(tiles.length,all.length);
 const byId=new Map(cards.map(c=>[c.id,c])),search=createSearch(cards);
 for(const [i,p] of all.entries()){
   const id=p.alternate?p.id:p.canonicalId;
   const photo=byId.get(p.canonicalId).photos?.includes(id)?id:undefined;
   assert.equal(tiles[i].match(/data-photo="([^"]+)"/)?.[1],photo,p.id);
 }
 assert.equal(byId.get('dm26rp4-061').name,'ヒョウタン＝ヒョウサン');
 assert(search({q:'ヒョウサン'}).hits.some(c=>c.id==='dm26rp4-061'));
 for(const {canonicalId,id,alternate,source} of all){
  const card=byId.get(canonicalId),html=get(cardPath(canonicalId));
  if(alternate){
   assert(card.prints.includes(id));
   assert.equal(editionLinks(card.name,id).official,source);
  }else{
   assert.equal(card.number||card.id,id);
   assert(html.includes('id="official" href="'+source+'"'),id);
  }
  assert(search({q:id}).hits.some(c=>c.id===canonicalId),id);
 }
 for(const [n,civ,cost] of [[2,'光',5],[3,'水',2],[4,'火',4],[5,'自然',3]]){
  const c=byId.get('dm26rp4-SPR'+n);
  const html=get(cardPath(c.id));
  assert(!html.includes('<h2>ディメンジョン・セル</h2>'));
  assert(html.includes('href="#printing"')&&html.includes('id="printing"'));
  assert(html.includes('civ='+encodeURIComponent(civ)+'&amp;cost='+cost+'"'));
  assert.equal(c.cost,String(cost));assert.equal(c.civ,civ);
  assert(get(cardPath(c.id)).includes('墓地からゲルド'));
  assert(search({q:'ゲルド',type:'呪文',cost:String(cost),civ}).hits.some(x=>x.id===c.id));
 }
});

import {milestones,photoKey,planReviews} from './queue.mjs';
import {report,guidePaths,reportPages} from './metrics.mjs';
import {checkFiles,checkPublicContent,photoPages} from './output.mjs';
import {fileURLToPath} from 'node:url';
import {nameKey} from '../dist/catalogue.js';
test('delivery contains only approved static files, without private input, old artwork or analytics tags',()=>{
  const {pages}=checkFiles(fileURLToPath(new URL(output,import.meta.url)),cards);
  assert.equal(new Set(pages).size,pages.length);
  assert.equal(new Set(cards.map(c=>nameKey(c.name))).size,cards.length);
  assert.equal(get('/').includes('google-site-verification'),!!process.env.GUIDE_SEARCH_VERIFICATION&&!preview);
  for(const path of ['/','/contact/','/privacy/','/about/','/terms/'])assert(!/googletagmanager|google-analytics/.test(get(path)));
  assert(!get('/decks/list/').includes('google-site-verification'));
});
test('deck lessons, examples and purchase lists remain accessible',()=>{
  const beginner=get(paths[17]);
  assert.match(beginner,/class="practice".*?<details><summary>/s);
  assert(beginner.includes('/decks/list/#'));
  const meta=get(paths[16]);
  assert.doesNotMatch(meta,/class="practice"|「守りの王道」|対戦前の確認メモ|同じ初手|トップに戻る|2026年12月の対戦例/);
  assert(meta.includes('/decks/list/#')&&meta.includes('/rule/regulation/'));
  const html=get(paths[18]);
  assert.deepEqual([...html.matchAll(/data-example="(\d+)"/g)].map(m=>Number(m[1])),[1650,1762,1905]);
});
test('review queue excludes confirmed names and paused editions and never promotes candidates',()=>{
  const ready=new Set(Object.keys(products)),pausedIDs=new Set(['dm26rp4-SEC001a']);
  const candidates=JSON.parse(readFileSync(new URL('product-candidates.json',import.meta.url)));
  const {queue,count,total,targets,held}=planReviews(cards,records,ready,pausedIDs,candidates,destinations);
  assert.equal(total,new Set(cards.map(c=>photoKey(c.name))).size);
  assert.equal(targets.at(-1),total);
  assert.equal(queue.length,total-count-held);
  assert.equal(queue.filter(row=>row.target===300).length,Math.max(0,300-count));
  assert.equal(new Set(queue.map(r=>photoKey(r.card.name))).size,queue.length);
  for(const {card,id,links} of queue){
    assert(![card.id,...card.prints].some(p=>ready.has(p)));
    assert(!pausedIDs.has(id));
    assert(links.product.startsWith('https://search.rakuten.co.jp/'));
  }
});
test('photo coverage combines spacing variants, excludes partner cards and separates paused names',()=>{
  const sample=['アイドルマスター レオ','アイドルマスターレオ','キズナ・チャージャー','保留','追加分']
    .map((name,i)=>({id:'dm01-00'+i,name,prints:[]}));
  const {total,count,held,queue}=planReviews(sample,[],new Set(['dm01-001']),new Set(['dm01-003']),{},new Map());
  assert.deepEqual([total,count,held],[3,1,1]);
  assert.deepEqual(queue.map(r=>[r.card.name,r.rank,r.target]),[['追加分',2,3]]);
});
test('all-paused review groups printings by name and exits when any version becomes available',()=>{
  const sample=[
    {id:'dm01-001',name:'確認 待ち',prints:['dm01-002']},
    {id:'dm01-003',name:'確認待ち',prints:[]}
  ];
  const paused=new Set(['dm01-001','dm01-002','dm01-003','dm01-004']);
  const url='https://item.rakuten.co.jp/shop/card/';
  const check=ready=>planReviews(sample,[],ready,paused,{},new Map([['dm01-002',url]]));
  const {held,heldRows,queue,count}=check(new Set(paused));
  assert.deepEqual([held,heldRows.length,queue.length,count],[1,1,0,0]);
  const editions=heldRows[0].editions;
  assert.deepEqual(editions.map(r=>r.id),['dm01-001','dm01-002','dm01-003']);
  assert.equal(editions[1].url,url);
  for(const {links,id} of editions){
    assert(links.official.endsWith(id));
    assert(links.product.startsWith('https://search.rakuten.co.jp/'));
  }
  paused.delete('dm01-003');
  const pending=check(new Set(paused));
  assert.deepEqual([pending.count,pending.held,pending.queue.length],[0,0,1]);
  const [alternate]=pending.queue;
  assert.equal(alternate.id,'dm01-003');
  assert.deepEqual(alternate.pausedEditions.map(r=>r.id),['dm01-001','dm01-002']);
  assert.equal(alternate.pausedEditions[1].url,url);
  const recovered=check(new Set(['dm01-003']));
  assert.deepEqual([recovered.count,recovered.heldRows.length,recovered.queue.length],[1,0,0]);
});
test('review priority includes extra zones and counts each deck once',()=>{
  const [main,extra]=cards.slice(0,2);
  const entry={id:extra.id};
  const records=[
    {year:2025,cards:[{id:main.id}],extraZones:[{cards:[entry,entry]}]},
    {year:2026,cards:[],extraZones:[{cards:[entry]}]}
  ];
  const {queue}=planReviews([main,extra],records,new Set(),new Set(),{},new Map());
  assert.deepEqual(queue.map(r=>[r.id,r.decks,r.year]),[[extra.id,2,2026],[main.id,1,2025]]);
});
test('a second printing does not advance any Rakuten review milestone',()=>{
  const withPrint=cards.find(c=>c.prints.length);
  const unique=new Map(cards.map(c=>[photoKey(c.name),c]));
  unique.delete(photoKey(withPrint.name));
  const others=[...unique.values()].slice(0,milestones.at(-1)+3);
  const sample=[withPrint,...others];
  for(const n of milestones.flatMap(target=>[target-1,target])){
    const ready=new Set([withPrint.id,withPrint.prints[0],...others.slice(0,n-1).map(c=>c.id)]);
    const {count,queue}=planReviews(sample,[],ready,new Set(),{},new Map());
    assert.equal(count,n);
    assert.equal(queue.length,sample.length-n);
    assert.equal(queue.at(-1).target,sample.length);
    for(const [i,target] of milestones.entries()){
      const start=Math.max(milestones[i-1]||0,n);
      assert.equal(queue.filter(x=>x.target===target).length,Math.max(0,target-start));
    }
    assert(!queue.some(x=>x.card.id===withPrint.id));
    if(queue.length)assert.equal(queue[0].rank,n+1);
  }
});
test('monthly traffic includes all public card and product articles without admitting private URL data',()=>{
  const known=reportPages(read('/sitemap.xml'),cards);
  for(const {id,name} of cards)assert.equal(known.get(cardPath(id)),name,id);
  for(const path of archivePages)assert(known.has(path),path);
  for(const path of deckPaths)assert(known.has(path),path);
  const rows=['/cards/dm01-079/','/cards/sets/dm01/','/cards/dm26rp4/','/decks/meta/jokers/'];
  const input={month:'2026-12',pages:rows.map((path,i)=>({path,views:i+1,clicks:i?null:0,impressions:null})),
    rakuten:{clicks:null,orders:null,confirmedYen:null}};
  const result=report(input,known);
  assert.match(result,/カードの閲覧数上位.*ファントム・フィッシュ/);
  assert.match(result,/カードの検索クリック数上位.*全ページが0件/);
  assert.match(result,/デッキの検索クリック数上位.*未集計/);
  assert.match(result,/デッキの閲覧数上位.*赤零ジョーカーズ/);
  assert.match(result,/商品特集の閲覧数上位.*DM26-RP4.*DM-01/);
  assert.doesNotMatch(result,/カードの閲覧数上位.*DM26-RP4/);
  for(const path of ['/','/cards/unknown/','/cards/sets/unknown/','/cards/dm01-079/?q=test','/guide/#deck=abc','/decks/list/']){
    input.pages[0].path=path;
    assert.throws(()=>report(input,known),/記事パス/,path);
  }
});
test('offline monthly report ranks pages without exposing visitor details or attributing orders',()=>{
  const known=guidePaths(read('/sitemap.xml'));
  assert(known.has('/guide/')&&!known.has('/'));
  const input={month:'2026-12',pages:[{path:'/guide/',views:5,impressions:0,clicks:0},{path:'/decks/',views:9,impressions:80,clicks:1}],rakuten:{clicks:2,orders:1,confirmedYen:3}};
  const result=report(input,known);
  assert(result.indexOf('|/decks/|')<result.indexOf('|/guide/|'));
  assert(result.includes('1.25%')&&result.includes('|—|'));
  input.pages[0].path='/?q=private';
  assert.throws(()=>report(input,known));
});
test('offline monthly report distinguishes pending counts from zero',()=>{
  const known=guidePaths(read('/sitemap.xml'));
  const input={month:'2026-12',pages:[
    {path:'/guide/',views:null,impressions:500,clicks:null},
    {path:'/decks/',views:0,impressions:10,clicks:0}
  ],rakuten:{clicks:0,orders:0,confirmedYen:null}};
  const result=report(input,known);
  assert(result.includes('閲覧 未集計、検索表示 510件、検索クリック 未集計、検索CTR 未集計'));
  assert(result.includes('クリック 0件、注文 0件、確定報酬 未集計'));
  assert(result.includes('/decks/ の見出し')&&result.includes('|/guide/|未集計|500|未集計|未集計|'));
  assert(result.indexOf('|/decks/|')<result.indexOf('|/guide/|'));
  for(const value of [undefined,'',-1,501]){
    input.pages[0].clicks=value;
    assert.throws(()=>report(input,known));
  }
});
test('measurement priority deduplicates tournament, release and page view matches and ignores unmeasured pages',()=>{
  const cards=[{id:'a',prints:['set-1']},{id:'b',prints:['set-2']},...['c','d','e','f','g','h','i'].map(id=>({id,prints:[]}))];
  const snapshots=[{month:'2026-11',pages:[{path:'/cards/g/',views:40}]},
    {month:'2026-12',asOf:'2026-12-20',pages:[{path:'/cards/c/',views:4},{path:'/cards/d/',views:9},
      {path:'/cards/e/',views:null,clicks:50},{path:'/cards/f/',views:0},{path:'/cards/',views:999},{path:'/cards/b/',views:5}]},
    {month:'2026-12',asOf:'2026-12-25',pages:[{path:'/cards/b/',views:null}]}];
  const p=priorities({cards,decks:[{cards:[{id:'a'},{id:'set-1'}],extraZones:[{cards:[{id:'i'}]}]}],
    environment:{meta:{cards:{a:3}}},articles:{one:{h:[2]}},release:{id:'set',name:'Set'},snapshots});
  assert.equal(p.lookup.get('a').decks,1);
  assert.equal(p.lookup.get('set-1').environment,1);
  assert.equal(p.lookup.get('set-1').tier,0);
  assert.equal(p.lookup.get('b').tier,2);
  assert.equal(p.lookup.get('h').tier,0);
  assert.equal(p.lookup.get('i').tier,0);
  assert.equal(p.lookup.get('e').views,null);
  assert.equal(p.lookup.get('f').views,0);
  assert.equal(p.period,'2026-12-20');
  assert.equal(latestViews([],new Map()).period,null);
  const q=prioritize({ready:['c','d','e','f','g','set-2','set-1'].map(id=>({id}))},p);
  assert.deepEqual(q.ready.map(r=>r.id),['set-1','set-2','d','c','e','f','g']);
  assert.deepEqual(q.totals,[1,1,2,3]);
});
test('decklab imports only complete, corresponding Rakuten originals for active products',()=>{
  const id='S07',productUrl=destinations.get(id);
  const photo='https://image.rakuten.co.jp/mini2x/cabinet/test.jpg?_ex=240x240';
  const fixture=(code='',url=photo)=>`<a href="https://hb.afl.rakuten.co.jp/ichiba/example/${code}?pc=${encodeURIComponent(productUrl)}&link_type=pict" target="_blank" rel="nofollow sponsored noopener" style="word-wrap:break-word;"><img src="https://hbb.afl.rakuten.co.jp/hgb/example/?pc=${encodeURIComponent(url)}&s=240x240&t=pict" border="0" style="margin:2px" alt="" title=""></a>`;
  const row={id,productUrl,source:fixture(),name:'sample'};
  const issued=fixture(decklabCode),other={id:'S08',productUrl:destinations.get('S08')};
  assert.equal(validateAd(row),'image');
  assert.throws(()=>validateNewAd(row),/decklab/);
  assert.throws(()=>validateNewAd({...row,source:fixture('_RTLink111111')}),/decklab/);
  assert.throws(()=>validateNewAd({...row,source:issued},new Map()));
  assert.doesNotThrow(()=>validateNewAd({...row,source:issued}));
  const updated=applyOriginals([row,other],[issued],new Set());
  const item=checklistItem(row);
  assert.equal(item.photo,photo);
  assert.equal(new URL(item.editor).origin,'https://affiliate.rakuten.co.jp');
  assert.equal(new URL(item.editor).searchParams.get('u'),productUrl);
  assert.throws(()=>checklistItem({...row,productUrl:'https://example.com/'}));
  const hold={id,productUrl,reason:'商品移動'};
  const queue=measurementQueue([row,other],[hold],new Set([other.id]));
  assert.deepEqual(queue.held,[hold]);
  assert.equal(queue.ready.length,0);
  assert.equal(queue.counts.pending,1);
  assert.deepEqual(measurementQueue([row],[{...hold,productUrl:'old'}]).ready,[row]);
  assert.deepEqual(measurementQueue(updated,[hold]).ready,[other]);
  assert.equal(measurementQueue(updated,[hold]).held.length,0);
  assert.equal(updated[0].source,issued);
  const relisted=issued.replace('&s=240x240','&item_id=2&s=240x240');
  assert.equal(applyOriginals([row],[relisted])[0].source,relisted);
  assert.throws(()=>applyOriginals([row],[issued.replaceAll('/example/','/other/')]));
  assert.throws(()=>applyOriginals([row],[issued.replace('&s=240x240','&me_id=2&s=240x240')]));
  assert.equal(updated[0].name,row.name);
  assert.equal(updated[1],other);
  assert(!measuresDecklab(row.source));
  assert.deepEqual(measurementInventory(updated,new Set(['S08'])).counts,{active:1,tracked:1,pending:0,paused:1});
  assert.deepEqual(measurementInventory(updated,new Set()).pending,[other]);
  assert.throws(()=>validateAd({...row,source:fixture('_RTLink999999')}));
  assert.throws(()=>applyOriginals([row],[issued],new Set([id])));
  assert.throws(()=>applyOriginals([other],[issued]));
  for(const batch of [[],[issued,issued],[row.source],[fixture('_RTLink999999')],[fixture(decklabCode,photo.replace('test','other'))]]){
    assert.throws(()=>applyOriginals([row],batch));
  }
  assert.equal(row.source,fixture());
});
test('Rakuten alternate shop photos are limited to the same shop and size',()=>{
  const id='test',productUrl='https://item.rakuten.co.jp/shop/item/';
  const allowed=new Map([[id,productUrl]]);
  const row=photo=>({id,productUrl,source:'<a href="https://hb.afl.rakuten.co.jp/ichiba/example?pc='+encodeURIComponent(productUrl)+'&link_type=pict" target="_blank" rel="nofollow sponsored noopener" style="word-wrap:break-word;"><img src="https://hbb.afl.rakuten.co.jp/hgb/example?pc='+encodeURIComponent(photo)+'&s=240x240&t=pict" border="0" style="margin:2px" alt="" title=""></a>'});
  const photo='https://image.rakuten.co.jp/shop/cabinet/card.jpg?_ex=240x240';
  assert.equal(validateAd(row(photo),allowed),'image');
  assert.equal(validateAd(row(photo.replace('image.rakuten.co.jp/','thumbnail.image.rakuten.co.jp/@0_mall/')),allowed),'image');
  assert.throws(()=>validateAd(row(photo)));
  for(const bad of [photo.replace('/shop/','/other/'),photo.replace('/cabinet/','/cabinet/../../other/'),
    photo.replace('image.','foreign.'),photo.replace('240x240','128x128'),photo+'&_ex=1x1']){
    assert.throws(()=>validateAd(row(bad),allowed));
  }
});
test('sold-out listings and private candidate inventory do not enter either site',()=>{
  const sold=JSON.parse(readFileSync(new URL('sold-out.json',import.meta.url)));
  const registered=new Set(destinations.values());
  for(const [productUrl,{id}] of soldListings(sold)){
    const card=cards.find(c=>c.id===id||c.prints.includes(id));
    assert(card&&!registered.has(productUrl));
    assert(!get(cardPath(card.id)).includes(productUrl));
  }
  for(const f of ['sold-out.json','candidates.private.json','images.private.json']){
    assert(!existsSync(new URL(output+'/'+f,import.meta.url)));
  }
});

test('the ordinary ZIP rejects affiliate, tracking and local references even outside the home page',()=>{
  const file='cards/sample/index.html';
  for(const text of ['https://hbb.afl.rakuten.co.jp/x','//www.google-analytics.com/','https://www.googletagmanager.com/', 'images.private.json','http://localhost:4174/','/Users/sample/']){
    assert.throws(()=>checkPublicContent(file,Buffer.from(text)),/通常版/);
  }
  checkPublicContent(file,Buffer.from('https://item.rakuten.co.jp/example/item/'));
});

test('DM24-SD1 lists all forty cards by normal print, separately from the defensive deck',()=>{
  const link=get('/decks/list/').match(/href="(\/decks\/list\/#dm24sd1-[^"]+)"/)[1];
  for(const page of [14,17,18])assert(get(paths[page]).includes(link));
  const rows=listRows(cards,link.split('#')[1]);
  assert.equal(rows.reduce((n,r)=>n+r.need,0),40);
  assert.deepEqual(rows.map(r=>r.need),[4,1,2,4,4,2,4,4,4,3,4,4]);
  const names=['我我我ガイアール・ブランド','“轟轟轟”ブランド','“罰怒“ブランド','烈火大聖 ソンクン','こたつむり','ダチッコ・チュリス','クミタテ・チュリス','赤い稲妻 テスタ・ロッサ','一番隊 チュチュリス','斬斬人形コダマンマ GS','ブンブン・チュリス','凶戦士ブレイズ・クロー'];
  rows.forEach(({id,card},i)=>{
    assert.equal(id,'dm24sd1-'+String(i+1).padStart(3,'0'));
    assert.equal(card.name,names[i]);
    assert(get(cardPath(card.id)).includes('攻めの王道　'+(i+1)+'/12'));
  });
});

if(!preview)test('public release preserves crawler access and sitemap location',()=>{
  assert.equal(read('/robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
});
function expectedSpots(){
  if(!adsPath)return [];
  const images=new Map();
  for(const row of JSON.parse(readFileSync(adsPath,'utf8'))){
    if(!paused.has(row.id)&&destinations.has(row.id)&&validateAd(row)==='image')images.set(row.id,row.source);
  }
  const owners=new Map(cards.flatMap(c=>[c.id,...c.prints].map(id=>[id,c])));
  const active=new Map();
  for(const id of images.keys()){
    const card=owners.get(id);
    if(!card||active.has(card))continue;
    const matches=records.filter(d=>d.cards.some(r=>owners.get(r.id)===card));
    const years=matches.filter(d=>d.result==='優勝').map(d=>d.year);
    const eligible=[card.id,...card.prints].filter(p=>images.has(p));
    const edition=eligible[0];
    active.set(card,{card,edition,source:images.get(edition),years,count:matches.length});
  }
  const all=[...active.values()];
  const latest=Math.max(...all.flatMap(r=>r.years));
  const score=r=>r.years.filter(y=>y===latest).length;
  const winners=all.filter(r=>score(r)).sort((a,b)=>score(b)-score(a)).slice(0,21);
  const frequent=cards.map(c=>active.get(c)).filter(r=>r&&r.count>=4&&!winners.includes(r)).slice(0,14);
  const recent=all.reverse().filter(r=>!winners.includes(r)&&!frequent.includes(r)).slice(0,14);
  return [...winners.map(r=>({...r,reason:latest+'年度 優勝デッキ採用'})),
    ...frequent.map(r=>({...r,reason:'大会採用 '+r.count+'/'+records.length+'デッキ'})),
    ...recent.map(r=>({...r,reason:'新着の商品画像'}))];
}
if(affiliate)test('live release contains exactly the reviewed snippets on the intended pages',()=>{
  const tree=fileURLToPath(new URL(output,import.meta.url));
  const {files}=checkFiles(tree,cards);
  const expected=new Map();
  const owners=new Map(cards.flatMap(c=>[c.id,...c.prints].map(id=>[id,cardPath(c.id)])));
  const supplies={S01:paths[2],S02:paths[3],S03:paths[4],S07:paths[19],S08:paths[2],S09:paths[3],S10:paths[4]};
  for(const row of JSON.parse(readFileSync(adsPath,'utf8'))){
    if(paused.has(row.id)||!destinations.has(row.id))continue;
    assert.equal(validateAd(row),'image');
    const path=supplies[row.id]||owners.get(row.id);
    assert(path,row.id);
    const key=decodeURIComponent(path.slice(1))+'index.html';
    if(!expected.has(key))expected.set(key,[]);
    expected.get(key).push(row.source);
    if(['S01','S02','S03','S07'].includes(row.id)){
      const hub='guides/index.html';
      if(!expected.has(hub))expected.set(hub,[]);
      expected.get(hub).push(row.source);
    }
  }
  assert(expected.size>0);
  const sources=expectedSpots().map(s=>s.source);
  const suppliesOnHome=expected.get('guides/index.html')||[];
  if(sources.length||suppliesOnHome.length)expected.set('index.html',[...sources,...suppliesOnHome]);
  for(const path of files){
    const raw=readFileSync(tree+'/'+path);
    // Exact ID and source equality for this file is audited in the photo index test.
    if(/^photo-links(-(tournament-)?\d+)?\.json$/.test(path))continue;
    if(!expected.has(path)){checkPublicContent(path,raw);continue}
    let html=raw.toString();
    const block=path==='index.html'?'<div class="spot-product">':'<aside class="ad">';
    const firstLink=html.indexOf('https://hb.afl.rakuten.co.jp/');
    assert(html.indexOf('<b>広告</b>')>0&&html.indexOf('<b>広告</b>')<firstLink,path);
    const supplyBlocks=path==='index.html'?html.split('<aside class="ad">').length-1:0;
    if(path==='index.html')assert.equal(supplyBlocks,suppliesOnHome.length);
    assert.equal(html.split(block).length-1+supplyBlocks,expected.get(path).length,path);
    for(const snippet of expected.get(path)){
      assert(html.includes(snippet),path);
      html=html.replace(snippet,'');
    }
    checkPublicContent(path,Buffer.from(html.replaceAll(/<template data-image="[^"]+">/g,'')));
    expected.delete(path);
  }
  assert.equal(expected.size,0);
});

test('homepage features, categories, search and bookmarks lead to the right pages',()=>{
  const html=get('/');
  assert(html.includes('次の一枚が、<br>勝負を変える。'));
  assert(html.includes('action="/cards/" role="search"'));
  assert.deepEqual(Array.from(html.matchAll(/class="slide" href="([^"]+)"/g),m=>m[1]),[paths[13],paths[17],paths[18]]);
  assert(html.includes('<link rel="preload" as="image" href="/sky.jpg">'));
  assert(!get('/cards/').includes('/sky.jpg'));
  for(const file of ['shopping','collection','options']){
    const hint='<link rel="modulepreload" href="/'+file+'.js">';
    // Shopping tools are loaded on first filtering, not for the static list.
    assert.equal(get('/cards/').includes(hint),file==='collection');
    assert(!html.includes(hint));
    assert(!get('/cards/dm01-100/').includes(hint));
  }
  assert.deepEqual([...html.matchAll(/class="product-art art(\d+)"/g)].map(m=>m[1]),['0','1','2','3']);
  const styles=read('/style.css');
  for(const image of ['sky.jpg','picks.jpg']){
    assert(styles.includes('url(/'+image+')'));
    assert(existsSync(new URL(output+'/'+image,import.meta.url)));
  }
  assert.deepEqual(Array.from(html.split('<nav class="supplies"')[1].split('</nav>')[0].matchAll(/<a href="([^"]+)">/g),m=>m[1]),[paths[2],paths[3],paths[4],paths[19]]);
  assert.deepEqual(Array.from(get('/cards/').matchAll(/data-card="([^"]+)"/g),m=>m[1]),defaultCatalog(cards).slice(0,pageSize).map(c=>c.id));
  assert(get(paths[9]).includes('ローカルストレージ'));
  assert(!/scenery|画像はイメージ/.test(html));
  const expected=expectedSpots();
  assert.equal(html.includes('注目のカード'),expected.length>0);
  assert.equal(html.split('class="spot"').length-1,expected.length);
  const reviewedSupplies=adsPath?JSON.parse(readFileSync(adsPath,'utf8')).filter(row=>['S01','S02','S03','S07'].includes(row.id)&&!paused.has(row.id)):[];
  for(const row of reviewedSupplies)assert(html.includes(row.source));
  assert.equal(html.split('hb.afl.rakuten.co.jp').length-1,expected.length+reviewedSupplies.length);
  for(const [i,{card,edition,source,reason}] of expected.entries()){
    const row=html.split('<div class="spot">')[i+1].split('</button>')[0];
    assert(row.includes(source));
    assert(row.includes(reason));
    assert(!/売れ筋|カーナベル|spot-source/.test(row));
    assert(row.includes('href="'+cardPath(card.id)+'?print='+encodeURIComponent(edition)+'"'));
    assert(row.includes('data-card="'+card.id+'"'));
    assert(get(cardPath(card.id)).includes(source));
  }
});
test('home shows the four spell faces and three pairs with matching detail and photo printings',()=>{
  const html=get('/').split('<div class="showcase">')[1];
  assert.equal(html.split('<section class="duo"').length-1,3);
  const entries=html.split('<div class="show-piece"').slice(1);
  const ids=['dm26rp4-SPR2','dm26rp4-SPR3','dm26rp4-SPR4','dm26rp4-SPR5',
    'dm01-100','dmrp18-km2','dm16-007','dmrp09-s03','dm22rp1-017','dm22rp1-1B'];
  assert.equal(entries.length,ids.length);
  for(const [i,id] of ids.entries()){
    const c=cards.find(c=>c.id===id);
    const print=c.photos?.[0];
    const url=cardPath(id)+(print&&print!==id?'?print='+encodeURIComponent(print):'');
    const row=entries[i].split('</a>')[0];
    assert(row.includes('class="show-detail" href="'+url+'"'),id);
    assert(row.includes('<b>'+escapeHTML(c.name)+'</b>'));
    assert(row.includes('data-color="'+c.civ+'"'));
    assert.equal(row.match(/data-photo="([^"]+)"/)?.[1],print);
    if(print)assert(row.includes('data-photo-page="'+c.photoPage+'"'));
  }
});
test('spotlight uses the matched reprint only once and omits cards without images',()=>{
  const items=[{id:'original',prints:['reprint','other']},{id:'missing',prints:[]}];
  const html=home(items,new Map([['other','second-image'],['reprint','first-image']]));
  assert(html.includes('/cards/original/?print=reprint'));
  assert(html.includes('first-image'));
  assert.match(html,/<h2>注目のカード<b>広告<\/b><\/h2>.*?class="spots".*?first-image.*?<\/template>\s*<small>[^<]*報酬[^<]*<\/small><\/section>/s);
  assert(!/second-image|missing/.test(html));
  assert(!home(items,new Map()).includes('注目のカード'));
});


test('daily spotlight changes at midnight in Japan and supports sparse catalogs',()=>{
  const before=Date.parse('2026-12-19T23:59:59.999+09:00');
  const pick=ms=>dailySpots([[1,2,3],[4,5],[6,7],[8,9]],ms);
  assert.deepEqual(pick(before),pick(before-80000000));
  assert(pick(before).every((id,i)=>id!==pick(before+1)[i]));
  assert.equal(new Set(Array.from({length:6},(_,i)=>pick(before+i*86400000).join())).size,6);
  for(const [w,r,n] of [[[],[],0],[[],[1],1],[[1,2,3],[],3],[[],[1,2,3],3],[[1,2,3],[4,5],4]]){
    const ids=dailySpots([w,r],before);
    assert.equal(ids.length,n);
    assert.equal(new Set(ids).size,n);
  }
});
test('new listings and winning main decks update independent pools without duplicate reprints',()=>{
  const items=['a','b','c','d','e','f'].map(id=>({id,prints:[id+'2']}));
  const photos=new Map(['a','b','c','d','e','c2'].map(id=>[id,id]));
  const win=(year,result='優勝')=>({d:{year,result}});
  const evidence=new Map([['a',[win(2025)]],['b',[win(2026)]],['c',[win(2027,'準優勝')]],['e',[win(2026),win(2026)]],['f',[win(2027)]]]);
  const candidates=()=>spotlightCandidates(items,photos,evidence).map(x=>x.group+'/'+x.edition);
  assert.deepEqual(candidates(),['winner/e','winner/b','recent/d','recent/c','recent/a']);
  photos.set('f2','f2');
  assert.deepEqual(candidates(),['winner/f2','recent/e','recent/d','recent/c','recent/b','recent/a']);
});

test('without API data the four daily picks come from tournament and new listings',()=>{
  const html=get('/');
  assert(!/data-spot="sales"|カーナベル|ka-nabell|Supported by Rakuten/.test(html));
  if(!adsPath)return;
  const expected=expectedSpots();
  const pools=['優勝','大会採用','新着'].map(s=>expected.filter(r=>r.reason.includes(s)));
  for(let day=0;day<365;day++){
    const picks=dailySpots(pools,day*86400000);
    assert.equal(new Set(picks.map(p=>p.card.id)).size,Math.min(4,expected.length));
  }
});

if(affiliate)test('the Worker index covers only active card ads and preserves exact snippets and IDs',()=>{
  const index=JSON.parse(read('/../ranking-catalog.json'));
  const {cardImages}=readAds(adsPath,new Set(cards.flatMap(c=>[c.id,...c.prints])),paused);
  assert.deepEqual(index,rankingCatalog(cards,cardImages,products));
  assert.equal(Object.keys(index).length,cardImages.size);
  const now=Date.parse('2026-12-19T12:00:00+09:00');
  for(const [url,{card,edition,image}] of Object.entries(index)){
    assert.equal(products[edition],url);
    assert(!paused.has(edition));
    assert.equal(image,cardImages.get(edition));
    assert(get(cardPath(card.id)).includes(image));
    const template=rankedTemplate({day:'2026-12-19',checkedAt:now,pick:{url,rank:39,edition}},index,now);
    assert(template.includes(image)&&template.includes(cardPath(card.id)+'?print='+encodeURIComponent(edition)));
    assert(template.includes('楽天デイリー 39位'));
  }
});

test('Deck Lab identifies each supply and links directly only to an active product',()=>{
  assert(get('/').includes('<title>デュエマデッキラボ｜カード・デッキ・サプライ</title>'));
  assert(get('/guides/').includes('<h1>サプライ</h1>'));
  const buttons=id=>[...get(paths[id]).matchAll(/class="btn store-link" href="([^"]+)"[^>]*>([^<]+) ↗<\/a>/g)].map(([,href,label])=>[href,label]);
  for(const [id,key,label] of [[2,'S01','スリーブ'],[3,'S02','デッキケース'],[4,'S03','ストレージ'],[19,'S07','プレイマット']]){
    const expected=key&&!paused.has(key)?[destinations.get(key),'楽天市場でこの'+label+'を見る']:
      ['https://search.rakuten.co.jp/search/mall/'+encodeURIComponent('デュエマ '+label)+'/','楽天市場で'+label+'を検索'];
    const alt={2:'S08',3:'S09',4:'S10'}[id];
    assert.deepEqual(buttons(id)[0],expected);
    if(alt&&!paused.has(alt))assert.equal(buttons(id)[1][0],destinations.get(alt));
    assert.equal(buttons(id).length,alt&&!paused.has(alt)?2:1);
  }
});
test('deck shopping links use the retail deck and product number',()=>{
  const starters=['攻めの王道 DM24-SD1','守りの王道 DM24-SD2','技の王道 DM25-SD1'];
  for(const [id,names] of [[14,starters],[15,[starters[1]]],[16,[]],[17,starters],[18,[starters[0],'力の王道 DM25-SD2',starters[1]]]]){
    const links=[...get(paths[id]).matchAll(/class="btn store-link" href="([^"]+)"[^>]*>([^<]+) ↗<\/a>/g)];
    assert.deepEqual(links.map(([,href])=>decodeURIComponent(href)),names.map(n=>'https://search.rakuten.co.jp/search/mall/デュエマ '+n+'/'));
    for(const [,,label] of links)assert.equal(label,id===15?'楽天市場で元のデッキを検索':'楽天市場でこのデッキを検索');
  }
});

test('personal lists keep separate printings, support removal and cap total at 300',()=>{
  const base='dmrp21-007',alt='dm23rp1-TR9';
  const update=(rows,id,delta)=>listRows(cards,changeQuantity(rows,id,delta));
  let rows=update([],base,1);
  rows=update(rows,alt,1);
  rows=update(rows,alt,1);
  assert.deepEqual(rows.map(r=>[r.id,r.need]),[[base,1],[alt,2]]);
  assert.deepEqual(shortages(rows,{[alt]:1}).map(r=>r.missing),[1,1]);
  rows=update(rows,base,-1);
  assert.deepEqual(rows.map(r=>[r.id,r.need]),[[alt,2]]);
  assert.equal(changeQuantity(rows,base,-1),null);
  assert.equal(changeQuantity(listRows(cards,base+':299,'+alt+':1'),alt,1),null);
  assert.equal(changeQuantity(listRows(cards,base+':1'),base,-1),'');
  const plus=cards.find(c=>c.id.includes('+')).id;
  assert.equal(update([],plus,1)[0].id,plus);
  const card=rows[0].card;
  assert(favoriteTile(card,alt).includes('?print='+alt+'"'));
  assert(!favoriteTile(card,'dm01-100').includes('dm01-100'));
  assert(get('/').includes('id="recent"'));
  assert(get('/cards/').includes('id="my-list" href="/decks/list/"'));
  assert(get('/privacy/').includes('最近見たカード'));
});

test('search indexes expand from name suggestions to abilities and keep catalogues separate',()=>{
  const rows=[{id:'dm01-001',name:'光の騎士',prints:['dm02-004'],tags:['ブロッカー'],race:'ガーディアン',costs:[2],power:'1000'}];
  const search=createSearch(rows);
  assert.equal(suggestions(rows,'光 ＤＭ０２－００４')[0].number,'DM02-004');
  assert.equal(suggestions(rows,'ぶろっかー').length,0);
  assert.equal(search({q:'ぶろっかー'}).hits[0].id,'dm01-001');
  assert.equal(search({race:'ｶﾞｰﾃﾞｨｱﾝ'}).hits[0].id,'dm01-001');
  assert.equal(suggestions(rows,'ガーディアン').length,0);
  assert.equal(suggestions(rows,'光 ＤＭ０２－００４')[0].number,'DM02-004');
  const other=[{...rows[0],name:'炎の騎士',race:'ドラゴン'}];
  assert.equal(suggestions(other,'光').length,0);
  assert.equal(createSearch(other)({q:'炎'}).hits.length,1);
  assert.equal(search({q:'炎'}).hits.length,0);
  assert.equal(normalize('「ｶｰﾄﾞ」 ・ァヶ=ヴ-ヷー\u{1f319} ＡＢＣ'),'かーどぁゖゔヷー\u{1f319}abc');
});
test('suggestions normalize names and preserve alternate numbers',()=>{
  assert.equal(suggestions(cards,'へぶんずげーと')[0].name,'ヘブンズ・ゲート');
  assert.equal(suggestions(cards,'インフェル ＤＭ２３ＲＰ１－ＴＲ９')[0].number,'DM23RP1-TR9');
  assert.equal(suggestions(cards,'  ').length,0);
  assert.equal(suggestions(cards,'ドラゴン').length,5);
});
test('bulk shopping tops up by printing, accounts for owned copies and refuses overflow',()=>{
  const base='dmrp21-007',alt='dm23rp1-TR9';
  const deck=listRows(cards,base+':4,'+alt+':2,dm01-100:1');
  const request=shortages(deck,{[base]:1,'dm01-100':1});
  const existing=listRows(cards,base+':2,'+alt+':3');
  const owned={[base]:1};
  const result=mergeMissing(existing,owned,request);
  assert.deepEqual(result,{value:base+':4,'+alt+':3',added:2});
  assert.equal(mergeMissing(listRows(cards,result.value),owned,request).added,0);
  assert.equal(mergeMissing(listRows(cards,'dm01-100:299'),{},request),null);
  for(const row of deck)assert.equal(shopCode(row),products[row.id]?.split('/')[3]||'');
});

import {estimate,checkedQuote,validScope} from './assets/market.js';
test('new set, rankings, supplies, comparison and budget recipes',()=>{
  const prints=JSON.parse(readFileSync(new URL('../tools/dm26rp4-editions-2821.json',import.meta.url)));
  const set=get('/cards/dm26rp4/');
  for(const p of prints)assert(set.includes('data-set-print="'+p.id+'" href="'+cardPath(p.canonicalId)+(p.alternate&&p.id!==p.canonicalId?'?print='+encodeURIComponent(p.id):'')+'"'),p.id);
  const latest=records;
  const year=Math.max(...latest.map(r=>r.year));
  const decks=latest.filter(d=>Number(d.year)===year);
  const ranking=get('/cards/ranking/');
  let last=Infinity;
  const rows=[...ranking.matchAll(/<li><b>\d+位<\/b><a href="\/cards\/([^/]+)\/".*?\n\s*<span>(\d+) \/ (\d+)件<small>(\d+\.\d)% ・ 計(\d+)枚/g)];
  assert(rows.length>0);
  for(const [,id,n,total,percent,copies] of rows){
    assert.equal(percent,(+n*100/+total).toFixed(1));
    const c=cards.find(c=>c.id===decodeURIComponent(id));
    const lists=decks.map(d=>d.cards.filter(r=>[c.id,...c.prints].includes(r.id))).filter(a=>a.length);
    assert.equal(+total,decks.length);
    assert.equal(+n,lists.length);
    assert.equal(+copies,lists.flat().reduce((sum,r)=>sum+r.count,0));
    assert(+n<=last);last=+n;
  }
  assert(get('/cards/compare/').includes('id="compare"'));
  assert(get('/decks/').includes('サプライを選ぶ'));
  const tiers=get(paths[18]).split('class="tiers"')[1].split('</section>')[0];
  const counts=[...tiers.matchAll(/href="\/decks\/list\/#([^"]+)"/g)].map(m=>listRows(cards,m[1]).reduce((n,r)=>n+r.need,0));
  assert.deepEqual(counts,[40,40,40,80]);
  assert.deepEqual(JSON.parse(read('/guide-prices.json')),{});
});
test('unknown and sold-out prices are excluded, not treated as free copies',()=>{
  const url='https://item.rakuten.co.jp/example/item/';
  const quote=checkedQuote({price:180,previous:220,url,soldOut:false,time:10},url,20);
  assert.equal(quote.drop,40);
  assert.equal(checkedQuote(quote,url+'other',20),null);
  const rows=shortages(listRows(cards,'dm01-100:3,dm24sd1-012:2'),{'dm01-100':1});
  const getPrice=id=>id==='dm01-100'?{soldOut:true}:quote;
  const partial=estimate(rows,{},getPrice);
  assert.equal(partial.unknown,2);
  assert.equal(partial.total,360);
  assert.equal(estimate(rows,{'dm01-100':50},getPrice).total,460);
});

import {weeklyRows,metaPages,metaPath,renderMeta} from './meta.mjs';
import {guideRecipe} from '../dist/guide-link.js';
import {createCatalogue} from '../dist/catalogue.js';
import {matches as ownedMatches} from './assets/collection.js';
import {cardPrinting as recognizedArt} from '../dist/card-printings.js';
test('each complete collection recipe opens a legal 40-card draft with only its supported printings',()=>{
  const registry=createCatalogue(recipeData('../dist/catalogue.json'),appCards);
  const index=new Map(cards.flatMap(c=>[c.id,...c.prints].map(id=>[id,c])));
  const recipes=JSON.parse(get('/decks/').split('id="deck-fit"')[1].split('<script type="application/json">')[1].split('</script>')[0]);
  const starters=recipes.filter(r=>r.group!=='meta');
  assert.equal(starters.length,29);
  assert.equal(new Set(recipes.map(r=>r.key)).size,recipes.length);
  for(const recipe of starters){
    const [slug,letter]=recipe.key.split('-');
    assert.equal(recipe.url,setPath(slug)+(letter?'?deck='+recipe.key:'')+'#lineup');
    const html=get(setPath(slug));
    const block=letter?html.split('data-for-section="'+recipe.key+'"')[1].split('</div>')[0]:html;
    const hash=block.split('/decks/list/?collection=1#')[1].split('"')[0];
    const entries=hash.split(',').map(pair=>pair.split(':')).map(([id,count])=>[decodeURIComponent(id),Number(count)]);
    assert.deepEqual(recipe.cards,Object.fromEntries(entries),recipe.key);
    assert(entries.every(([id])=>id.startsWith(slug+'-'+(letter||''))));
    const canonical=Object.fromEntries(entries.map(([id,n])=>[index.get(id).id,n]));
    assert.equal(ownedMatches([recipe],index,canonical,{},0,()=>null)[0].missing,0);
    assert.equal(ownedMatches([recipe],index,canonical,{},0,()=>null,true)[0].missing,
      entries.filter(([id])=>index.get(id).id!==id).reduce((sum,[,n])=>sum+n,0));
  }
  for(const recipe of recipes){
    const inventory={...recipe.cards,spare:4};
    const [result]=ownedMatches([recipe],index,inventory,{},0,()=>null,true);
    assert(!result.trial.includes('spare'));
    const deck=guideRecipe(result.trial,registry);
    const expected=new Map();
    for(const [print,n] of Object.entries(recipe.cards)){
      const id=index.get(print).id;
      if(!expected.has(id))expected.set(id,[]);
      expected.get(id).push(...Array(n).fill(recognizedArt(id,print)?.id||null));
    }
    assert.equal(deck.name,recipe.name);
    assert.equal(deck.cards.length,expected.size);
    for(const {id,count} of deck.cards){
      assert.equal(expected.get(id).length,count);
      assert.deepEqual(Array.from({length:count},(_,i)=>deck.cardArt?.[id]?.[i]??null),expected.get(id));
    }
    inventory[Object.keys(recipe.cards)[0]]--;
    assert.equal(ownedMatches([recipe],index,inventory,{},0,()=>null)[0].trial,'');
  }
});
test('only spare owned copies can complete a separate, legal replacement draft',()=>{
  const recipes=JSON.parse(get('/decks/').split('id="deck-fit"')[1].split('<script type="application/json">')[1].split('</script>')[0]);
  const registry=createCatalogue(recipeData('../dist/catalogue.json'),appCards);
  const index=new Map(cards.flatMap(c=>[c.id,...c.prints].map(id=>[id,c])));
  assert.equal(recipes.filter(d=>d.options).length,8);
  for(const d of recipes)for(const {from,to,allowed} of d.options||[]){
    const print=Object.keys(d.cards).find(id=>index.get(id).id===from);
    const already=Object.entries(d.cards).reduce((s,[id,n])=>s+(index.get(id).id===to?n:0),0);
    const other=index.get(to).prints[0]||to;
    for(let n=1;n<=d.cards[print];n++){
      const stock={...d.cards,[print]:d.cards[print]-n};
      if(!stock[print])delete stock[print];
      const run=exact=>ownedMatches([d],index,stock,{},100,()=>null,exact)[0];
      const original=run(false);
      assert.equal(original.alternatives.length,0);
      stock[other]=(stock[other]||0)+n;
      const before=structuredClone(stock);
      assert.equal(run(true).alternatives.length,0);
      const result=run(false);
      assert.equal(result.hash,original.hash);
      assert.equal(result.trial,'');
      assert.equal(result.missing,n);
      assert.equal(result.cost,100*n);
      assert.deepEqual(stock,before);
      assert.equal(result.alternatives.length,already+n<=4?1:0);
      if(!allowed.includes(n)){assert(!result.alternatives.length);continue}
      const draft=guideRecipe(result.alternatives[0].trial,registry);
      assert.equal(draft.cards.find(r=>r.id===to).count,already+n);
      assert.equal(draft.cards.find(r=>r.id===from)?.count||0,d.cards[print]-n);
      assert.equal(draft.name,d.name+'（入れ替え案）');
      stock[other]--;
      assert.equal(run(false).alternatives.length,0);
    }
  }
});
const recipeData=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
test('a deck leaving the weekly list keeps its own linked recipe outside the rankings',()=>{
  const decks=recipeData('meta-decks.json');
  const week=recipeData('meta-week.json');
  const old={...decks[Object.keys(week.counts)[0]],name:'以前の構築'};
  const html=renderMeta(week,{...decks,old},new Map(cards.map(c=>[c.id,c])),()=>{});
  const [ranking,archive]=html.split('過去に紹介したデッキレシピ');
  assert(!ranking.includes('以前の構築'));
  assert(archive.includes('href="'+metaPath('old')+'">以前の構築</a>'));
});
test('weekly decks keep tied ranks and carry all 40 supported cards to shopping and practice',()=>{
  const registry=createCatalogue(recipeData('../dist/catalogue.json'),recipeData('../dist/cards.json').cards);
  const week=recipeData('meta-week.json'),decks=recipeData('meta-decks.json');
  const sorted=weeklyRows(week,decks);
  const html=get(paths[16]);
  assert.equal(html.match(/class="meta-deck"/g).length,sorted.length);
  const [ranking,sources]=html.split('<details class="meta-sources">');
  assert(sources.includes(week.source)&&!ranking.includes(week.source));
  assert.equal((ranking.match(/href="\/decks\/list\/#/g)||[]).length,sorted.length);
  assert(!sources.includes('class="meta-deck"'));
  for(const {slug,deck:d,rank,count} of sorted){
    const part=ranking.split('id="meta-'+slug+'">')[1].split('<details class="meta-deck"')[0];
    assert(part.includes(rank+'位</b>')&&part.includes(count+'件</strong>'));
    assert(sources.includes('<b>'+d.name+'</b><a href="'+d.url+'">')&&!part.includes(d.url));
    assert(part.includes('<details class="meta-cost" hidden>'));
    assert(part.indexOf('class="btn try-deck"')<part.indexOf('class="meta-list"'));
    const page=get(metaPath(slug));
    assert(part.includes('href="'+metaPath(slug)+'"'));
    assert(page.includes('<title>'+d.name+'のデッキレシピ・回し方・対策｜デュエマデッキラボ</title>'));
    assert(page.includes('全'+Object.keys(d.cards).length+'種類。'));
    assert(page.includes(d.url)&&page.includes(d.plan)&&page.includes(d.counter));
    assert(!page.includes('noindex')&&page.includes('href="/decks/meta/"'));
    const recipe=page.split('class="meta-list">')[1].split('</ul>')[0];
    for(const id of Object.keys(d.cards)){
      const card=get(cardPath(id));
      assert(!card.includes('noindex')&&card.includes('href="'+metaPath(slug)+'"'),id);
      const print=cards.find(c=>c.id===id).photos?.[0]||id;
      assert(recipe.includes('href="'+cardPath(id)+'"'),id);
      assert.equal(recipe.includes('href="'+cardPath(id)+'?print='+encodeURIComponent(print)+'"'),print!==id,id);
    }
    const hash=new URL(part.match(/class="btn try-deck" href="([^"]+)"/)[1]).hash;
    assert(page.includes(hash));
    const play=hash.replace('#try=','#play=');
    assert(page.includes(play)&&part.includes(play));
    const parsed=guideRecipe(hash,registry);
    assert.equal(parsed.name,d.name);
    assert.equal(registry.coverage(parsed).supported,40);
    assert.deepEqual(Object.fromEntries(parsed.cards.map(c=>[c.id,c.count])),d.cards);
    const buy=listRows(cards,part.match(/href="\/decks\/list\/(#[^"]+)"/)[1]);
    assert.deepEqual(Object.fromEntries(buy.map(c=>[c.card.id,c.need])),d.cards);
    const photo=cards.find(c=>c.id===d.photo).photos?.[0];
    assert.equal(part.match(/data-photo="([^"]+)"/)?.[1],photo);
    assert.equal((part.match(/<li data-print=/g)||[]).length,Object.keys(d.cards).length);
    assert.throws(()=>guideRecipe(hash.slice(0,-5),registry));
    const bad=cards=>'#try='+encodeURIComponent(JSON.stringify({name:d.name,cards}));
    assert.throws(()=>guideRecipe(bad(parsed.cards.slice(1)),registry));
    assert.throws(()=>guideRecipe(bad([{id:'dm23bd4-010',count:40}]),registry));
  }
  const counts=Object.fromEntries(Object.keys(week.counts).map((k,i)=>[k,i<2?3:1]));
  assert.deepEqual(weeklyRows({...week,counts},decks).slice(0,3).map(d=>d.rank),[1,1,3]);
  assert.throws(()=>weeklyRows({...week,total:1},decks));
  assert.throws(()=>weeklyRows({...week,counts:{...counts,unknown:1}},decks));
  assert.throws(()=>weeklyRows({...week,to:week.from},decks));
});
test('search position, traffic and provisional rewards keep separate scopes',()=>{
  const known=new Set(['/cards/']);
  const page={path:'/cards/',views:null,impressions:21,clicks:2,position:3.5};
  const input={month:'2026-12',asOf:'2026-12-20',pages:[page],
    searchConsole:{date:'2026-12-17',impressions:0,clicks:0,position:null},
    cloudflare:{visitors24h:100,requests24h:1000},
    rakuten:{scope:'account',clicks:4,orders:1,provisionalYen:10,confirmedYen:null}};
  const result=report(input,known);
  for(const value of ['平均掲載順位 未集計','対象ページ合計　閲覧 未集計','アカウント全体','未確定報酬 10円','確定報酬 未集計','25.00%','3.5位'])assert(result.includes(value));
  for(const position of [0,-1,'3.2',Infinity])assert.throws(()=>report({...input,pages:[{...page,position}]},known));
  assert.throws(()=>report({...input,searchConsole:{...input.searchConsole,position:1}},known));
  assert.throws(()=>report({...input,asOf:'2026-11-20'},known));
  const cloudflare={...input.cloudflare,date:'2026-12-19'};
  assert.match(report({...input,cloudflare},known),/Cloudflare　2026-12-19時点のドメイン全体の直近24時間/);
  for(const date of ['2026-12-21','2026-11-20','bad']){
    assert.throws(()=>report({...input,cloudflare:{...cloudflare,date}},known));
    assert.throws(()=>report({...input,searchConsole:{...input.searchConsole,date}},known));
  }
});
test('practice, official coverage, historical winners and meta listings have usable links',()=>{
  const registry=createCatalogue(recipeData('../dist/catalogue.json'),recipeData('../dist/cards.json').cards);
  for(const id of [17,18]){
    const trials=[...get(paths[id]).matchAll(/class="btn try-deck" href="([^"]+)"/g)];
    assert.equal(trials.length,3);
    for(const [,link] of trials)assert(get(paths[id]).includes(link.replace('#try=','#play=')));
    for(const [,link] of trials)assert.equal(guideRecipe(new URL(link).hash,registry).cards.reduce((sum,c)=>sum+c.count,0),40);
  }
  assert.equal(get('/decks/').split('大会当時の公式リスト').length-1,records.filter(d=>d.result==='優勝').length);
  const source=recipeData('event-cards.json');
  for(const id of new Set(Object.values(source).flatMap(Object.keys))){
    const page=get(cardPath(id));
    assert(!page.includes('noindex,follow')&&page.includes('dm.takaratomy.co.jp/coverage/'),id);
  }
  for(const [slug,d] of Object.entries(recipeData('meta-decks.json'))){
    const page=get(metaPath(slug));
    const list=JSON.parse(page.split('<script type="application/ld+json">')[2].split('</script>')[0]);
    assert.equal(list.numberOfItems,Object.keys(d.cards).length);
    assert.deepEqual(list.itemListElement.map(i=>i.url),Object.keys(d.cards).map(id=>origin+cardPath(id)));
  }
});

import {twinTactics} from './twin-tactics.mjs';
test('ツインパクトの両面を区別し、発動条件と唱えた後の行き先を案内する',()=>{
  const events=recipeData('event-cards.json');
  const allowed=new Set(appCards.filter(c=>!c.deckSelectionError&&c.limit!==0).map(c=>c.id));
  const twins=cards.filter(c=>c.faces?.length===2&&c.faces[1].type==='呪文'&&c.faces[0].type.includes('クリーチャー'));
  const rows=new Map(twins.map(c=>[c.id,get(cardPath(c.id)).split('<details class="strategy">')[1].split('</details>')[0]]));
  assert(rows.size>=567);
  for(const [id,body] of rows){
    assert(body.includes('data-mode="twin"'),id);
    assert.equal(body.split('<section class="strategy-face">').length,3,id);
    assert.doesNotMatch(body,/呪文を唱えて墓地へ送ると|片面を使うともう一方も手札からなくなる|唱えた後にマナに置けば/);
  }
  const data=recipeData('../dist/details.json').cards;
  for(const {id,faces} of data){
    if(!rows.has(id))continue;
    const plan=rows.get(id).split('<section class="strategy-face">')[0];
    const front=faces[0].abilityText.normalize('NFKC'),back=faces[1].abilityText.normalize('NFKC');
    for(const key of ['スマッシュ・バースト','ステイ・バースト','メガ・ラスト・バースト','フレンド・バースト','ラスト・バースト'])
      if(front.includes(key))assert(plan.includes(key),id+' '+key);
    if(/^水晶チャージャー/m.test(back))assert(plan.includes('裏向きでマナ'),id);
    if(/^チャージャー/m.test(back))assert(plan.includes('マナに置く'),id);
    if(plan.includes('呪文側のS・トリガーで、'))assert.match(back,/^(スーパー・)?S・トリガー/m,id);
  }
  for(const [id,phrase] of Object.entries({
    'dm24bd2-013':'コスト6以下の相手','dm23rp1-037':'8000の相手は1000残る',
    'dmrp06-054':'6000まで上がる','dmex12-060':'差し引き1枚増える',
    'dmex04-032':'このカード自体が場に出る','dm22bd1-013':'ドラゴンなら、このカードは手札に戻る',
    'dm25ex1-021':'行き先は山札の下','dm24ex4-089':'超次元ゾーンに置く',
    'dm23bd7-003':'自分が2体なら3体差','dm23ex2-005':'各ターン合計3回まで',
    'dmex17-111':'0枚を選んでも','dmex17-020':'上限はコスト5','dm23rp1-013':'数字は1つ',
    'dm23rp3-013':'山札やシールドに移された時は使えない','dmbd09-010':'1人の墓地'
  }))assert(rows.get(id).includes(phrase),id);
  for(const [id,{plan,faces}] of Object.entries(twinTactics)){
    assert(Object.values(events).some(decks=>decks[id]),id);
    const [play,...sides]=rows.get(id).split('<section class="strategy-face">');
    for(const line of plan)assert(play.includes(escapeHTML(line)),id);
    assert.equal(faces.length,2);
    for(const [i,{pair:[peer,title,how],caution}] of faces.entries()){
      assert(peer!==id&&allowed.has(peer),peer);
      assert(sides[i].includes('href="'+cardPath(peer)+'"'),id+' '+peer);
      for(const line of [title,how,caution])assert(sides[i].includes(escapeHTML(line)),id);
    }
  }
});

import {eventTactics} from './event-tactics.mjs';
test('大会で採用されたカードの固有の勝ち筋・相方と比較対象を掲載し、汎用の提案を混ぜない',()=>{
  const events=JSON.parse(readFileSync(new URL('event-cards.json',import.meta.url)));
  const meta=recipeData('meta-decks.json');
  const ids=new Set(appCards.filter(c=>!c.deckSelectionError&&c.limit!==0).map(c=>c.id));
  const advice=id=>get(cardPath(id)).split('<details class="strategy">')[1].split('</details>')[0];
  for(const [id,{plan,pair,compare,caution,opponent}] of Object.entries(eventTactics)){
    const body=advice(id);
    assert(Object.values(events).some(decks=>decks[id]),id);
    const [slug,target,matchup]=opponent;
    assert.equal(body.includes(escapeHTML(matchup)),Boolean(meta[slug]?.cards[target]),id);
    if(meta[slug]?.cards[target])assert(body.includes('href="'+cardPath(target)+'"'),id);
    for(const text of [...plan,caution,pair[2],compare[1]])assert(body.includes(escapeHTML(text)),id+' '+text);
    assert.equal(new Set([id,pair[0],compare[0]]).size,3);
    for(const other of [pair[0],compare[0]]){
      assert(ids.has(other),other);
      assert(body.includes('href="'+cardPath(other)+'"'),other);
    }
    assert.doesNotMatch(body,/同じ文明・コストで比較|入れ替え候補|判断の目安/);
  }
  for(const [id,other,first,second] of [
    ['dm24rp2-063','dm13-011','アンタップした時','アンタップ時'],
    ['dmr18-070','dmx16-064','5文明','コマンド'],
    ['dmex18-041','dmex15-b024','デュエリスト','同名が2体'],
    ['dm32-034','dmrp03-023','2000以下','次の自分のターンの終わりに敗北'],
    ['dmr16g-020','dmbd06-015','見せた手札のコスト','ゼニス・クリーチャー']
  ]){
    for(const [a,b,word] of [[id,other,first],[other,id,second]]){
      const section=advice(a).split('同じ文明・コストで比較')[1];
      assert(section.includes('href="'+cardPath(b)+'"'),a);
      assert(section.includes(word),a);
    }
  }
  const shako=advice('dmrp03-s03');
  assert.match(shako,/山札が3枚、墓地が4枚.*7枚/);
  assert.match(shako,/登場時・相手のターン開始時/);
  assert(shako.includes('https://dm.takaratomy.co.jp/rule/qa/44091/'));
  assert.doesNotMatch(shako,/次の通常ドローで山札が尽きる/);
  assert.match(advice('dmr19-004'),/登場時・攻撃時/);
  assert.match(advice('dmrp01-041'),/登場時能力は残ります/);
  assert.match(advice('dmrp17-025'),/相手プレイヤーは攻撃できない/);
  assert.match(advice('dmrp12-s08'),/8000下げられる/);
  assert.match(advice('dmd27-003'),/自分のターンだけ/);
  assert.match(advice('dmex17-021'),/同名がなければ相手のターン終了時/);
  assert.match(advice('dmex12-035'),/同じ文明のコマンド/);
  assert.match(advice('dmrp11-007'),/3つを一度には選べません/);
  const smax=cards.filter(c=>c.type==='S-MAX進化クリーチャー');
  assert(smax.length>=15);
  for(const {id} of smax){
    assert.match(advice(id),/進化元は不要/,id);
    assert.doesNotMatch(advice(id),/進化元をそろえる|進化元のクリーチャーを探す/,id);
  }
});
import {drawLessons,drawTactics} from './draw-tactics.mjs';
test('ドローの4場面から20枚すべてに移動でき、カードから案内に戻れる',()=>{
  const area=get(paths[13]).split('id="draw-guide">')[1];
  assert(area);
  const targets=drawLessons.flatMap(([, ,ids])=>ids);
  assert.deepEqual(drawLessons.map(([, ,ids])=>ids.length),[5,5,5,5]);
  assert.equal(new Set(targets).size,20);
  assert.deepEqual(new Set(targets),new Set([...Object.keys(drawTactics),'dmrp03-s03']));
  for(const [heading,summary,ids] of drawLessons){
    const group=area.split('<summary>'+escapeHTML(heading)+'</summary>')[1].split('</details>')[0];
    assert(group.includes(escapeHTML(summary)));
    for(const id of ids){
      const item=group.split('href="'+cardPath(id)+'"')[1]?.split('</li>')[0];
      assert(item,id);
      assert.equal(item.includes('過去の例・採用不可'),appCards.find(c=>c.id===id).limit===0,id);
      assert(get(cardPath(id)).includes('href="'+paths[13]+'#draw-guide"'),id);
    }
  }
});
test('山札の残りと置換効果を個別に解説し、各面に対応する組み合わせ・比較先だけを掲載する',()=>{
  const advice=id=>get(cardPath(id)).split('<details class="strategy">')[1].split('</details>')[0];
  const legal=new Set(appCards.filter(c=>!c.deckSelectionError&&c.limit!==0).map(c=>c.id));
  const notes=JSON.parse(readFileSync(new URL('play-notes.json',import.meta.url)));
  for(const [id,tactic] of Object.entries(drawTactics)){
    const body=advice(id);
    assert(notes[id]?.length>20,id);
    for(const text of tactic.plan)assert(body.includes(escapeHTML(text)),id+' '+text);
    const sections=body.split('<section class="strategy-face">').slice(1);
    const faces=tactic.faces??[tactic];
    assert.equal(sections.length,faces.length,id);
    for(const [i,{label,timing,pair,compare,caution}] of faces.entries()){
      const part=sections[i].split('</section>')[0];
      for(const text of [label,timing,pair[1],pair[2],compare[1],caution].filter(Boolean))
        assert(part.includes(escapeHTML(text)),id+' '+text);
      for(const other of [pair[0],compare[0]]){
        assert(legal.has(other),id+' / '+other);
        assert(part.includes('href="'+cardPath(other)+'"'),id+' / '+other);
      }
      assert.equal(new Set([id,pair[0],compare[0]]).size,3,id);
      assert.doesNotMatch(part,/入れ替え候補|同じ文明・コストで比較/);
    }
  }
  for(const [id,numbers] of Object.entries({
    'dmrp03-s03':[44091,44088,44089],'dmrp19-s10':[44089],'dm32-021':[40217],
    'promoy12-004':[40219],'dmrp16-s09':[39130],'dmrp14-s08':[44090],
    'dmrp20-s10':[40626],'dmr22-002':[39890]
  })){
    const urls=[...advice(id).matchAll(/href="https:\/\/dm\.takaratomy\.co\.jp\/rule\/qa\/(\d+)\/"/g)];
    assert.deepEqual(urls.map(m=>Number(m[1])),numbers,id);
  }
  assert.match(advice('dmr14-002'),/呪文を2枚戻すと、山札は3枚/);
  assert.match(advice('dmrp16-s09'),/手札が3枚.*4枚引く/);
  assert.match(advice('dm23rp1-S3'),/採用不可.*残り1枚.*追加ターン/);
  assert.match(advice('dm26rp1-034'),/<h3>通常時<.*<h3>ハイパーモード<.*4枚引いた場合も.*1枚/);
  assert.match(advice('dmrp19-s10'),/最後の1枚がマナに置かれると.*負けます/);
  assert.match(advice('dmrp14-s08'),/勝利に変える敗北も発生しません/);
  assert.match(advice('dmrp20-s10'),/山札が1枚.*次の1回だけ/);
});

test('カード個別の手順と相方の具体例が解説に反映される',()=>{
  const detail=id=>get(cardPath(id)).match(/<details class="strategy">([\s\S]*?)<\/details>/)[1];
  const pepper=detail('dmx12a-011');
  assert.match(pepper,/マナの枚数は元に戻る/);
  assert.doesNotMatch(pepper,/マナを伸ばす|マナ加速/);
  assert.match(detail('dmrp17-079'),/アンタップ中/);
  const brush=detail('dm26rp4-022');
  assert.match(brush,/通常の召喚では相手の手札は減らない/);
  assert.match(brush,/ヨンク=ドラン/);
  assert.doesNotMatch(brush,/入れ替え候補/);
  const hitane=detail('dm26rp4-063');
  assert.match(hitane,/自分のメインステップ/);
  assert.match(hitane,/バーン=レスクを捨て/);
});

test('archive uses unique product URLs, exact editions and confirmed deck quantities',()=>{
  const links=[...get(archivePath).matchAll(/class="set-link" href="([^"]+)" data-kind="([^"]+)" data-year="\d+" data-slug="([^"]+)"/g)];
  assert.equal(links.length,330);
  assert.deepEqual(new Set(links.map(m=>m[1])),new Set([...archivePages.slice(1),'/cards/dm26rp4/']));
  const editions=new Map(cards.flatMap(c=>[c.id,...c.prints].map(id=>[id,c])));
  const seen=new Set(),totals=new Map();
  for(const [,path,,slug] of links){
    assert.equal(path,setPath(slug));
    if(slug==='dm26rp4')continue;
    const html=get(path);
    const tiles=html.split('<div class="set-item"').slice(1);
    assert(tiles.length>0,slug);
    if(slug==='dm01')assert.equal(tiles.length,120);
    if(slug==='dmart07'){
      assert.match(html,/COLORFUL＊SNOW/);
      assert.match(html,/ササゲール４でドルファディロム/);
      assert(get('/sitemap.xml').includes(path+'</loc>'));
      assert.equal(tiles.length,5);
      for(const [i,base] of ['dmex08-046','dmbd10-010','dmrp17-km2','dmrp19-028','dmrp18-029'].entries()){
        const id='dmart07-00'+(i+1);
        assert.equal(editions.get(id)?.id,base);
        assert(tiles[i].includes('data-set-print="'+id+'"'));
        assert.equal(editions.get(id).debut<20230400,true);
      }
    }
    for(const tile of tiles){
      const [,id,url]=tile.match(/data-set-print="([^"]+)" href="([^"]+)"/);
      const c=editions.get(id);
      assert(c&&!seen.has(id),id);
      seen.add(id);
      assert.equal(url,cardPath(c.id)+(id===c.id?'':'?print='+encodeURIComponent(id)),id);
      assert.equal(tile.match(/data-photo="([^"]+)"/)?.[1],c.photos?.includes(id)?id:undefined,id);
      const qty=Number(tile.match(/<strong>(\d+)枚<\/strong>/)?.[1]);
      if(qty){
        const deck=slug==='dm26sd1'?id.slice(0,9):slug;
        totals.set(deck,(totals.get(deck)||0)+qty);
      }
    }
  }
  assert.equal(totals.size,29);
  for(const [deck,total] of totals)assert.equal(total,40,deck);
});

test('product and championship links pass the app validator and preserve each required printing',()=>{
  const registry=createCatalogue(recipeData('../dist/catalogue.json'),appCards);
  const winners=get('/decks/').split('id="champions"').at(-1);
  const winning=records.filter(d=>d.result==='優勝');
  function check(html){
    const actions=[...html.matchAll(/<div class="deck-actions">([\s\S]*?)<\/div>/g)];
    let games=0;
    for(const [,section] of actions){
      const shopping=section.match(/href="\/decks\/list\/\?collection=1(#[^"]+)"/)[1];
      const rows=listRows(cards,shopping);
      const hash=section.match(/href="[^"]+?(#try=[^"]+)"/)?.[1];
      if(!hash)continue;
      const counts=new Map();
      for(const {card,need} of rows)counts.set(card.id,(counts.get(card.id)||0)+need);
      assert.deepEqual(guideRecipe(hash,registry).cards,Array.from(counts,([id,count])=>({id,count})));
      games++;
    }
    return {games,lists:actions.length};
  }
  assert.equal(check(winners).lists,winning.length);
  assert(check(winners).games>0);
  for(const d of winning)assert(winners.includes('id="'+d.id+'"'));
  const feature=archivePages.slice(1).map(get).join('');
  assert.deepEqual(check(feature),{games:29,lists:29});
  assert(get('/cards/dm16-007/').includes('class="edition-timeline"'));
  assert(get('/cards/sets/').includes('data-jump="2002"'));
});

test('攻撃制限がある速攻役を無条件の攻撃役や反対の攻撃先の代用にしない',()=>{
  const usage=id=>get(cardPath(id)).split('<div class="tips">')[1].split('</details>')[0];
  for(const [id,hint] of [
    ['dm06-060','タップした相手クリーチャー'],['dmc36-021','タップした相手クリーチャー'],
    ['dmr14-048','クリーチャーを攻撃できません'],['dmrp14-s04','マジボンバー7'],
    ['dmrp08-023','先にほかの2体'],['dm23ex3-068','裏向きのマナが2枚以上'],['dm26rp4-050','エレメントが破壊された']
  ]){
    const body=usage(id);
    assert(body.includes(hint),id);
    assert.doesNotMatch(body,/場が空でも手札から|手札に温存して最後の一撃|即時攻撃|出した直後に狙えるクリーチャー/,id);
    assert.doesNotMatch(body,/<h4>入れ替え候補<\/h4>/,id);
  }
  assert.match(usage('dmrp08-023'),/スマッシュ・バースト[\s\S]*呪文側の通常コスト6/);
  assert.match(usage('dm10-031'),/パワー6000の相手[\s\S]*10000[\s\S]*5000なら強化は起きない/);
  assert.match(usage('dm25rp3-050'),/T・ブレイカーで盾を狙うには攻撃制限を無効/);
  assert.doesNotMatch(usage('dm25rp3-050'),/盾が3枚なら一度の攻撃で割り切れる/);
  for(const [id,hint] of [['dmrp15-010','合計7つ'],['dmrp11-036','GRクリーチャーが3体以上'],['dmrp12-016','GRクリーチャーが3体以上'],
    ['dm14-049','マナが7枚以上'],['dmex14-042','多色クリーチャーが場にいる'],['dmrp15-031','自分のターンに盾から']]){
    assert(usage(id).includes(hint),id);
    assert.doesNotMatch(usage(id),/攻撃役の数には含めずに|最後の攻撃役が足りない場合/,id);
  }
  for(const [id,label] of [['dm22ex1-031','バトルに勝った時'],['dm09-009','ブロックされた時'],
    ['dm25rp3-S05','攻撃の終わり'],['dmrp04s-s08','破壊される時'],['dm10-031','パワー6000以上のクリーチャーへの攻撃時']])
    assert(usage(id).match(/能力のタイミング　[^<]+/)?.[0].includes(label),id);
});

test('単面クリーチャーの入れ替え候補は攻撃先の制限をまたがない',()=>{
  const details=new Map(JSON.parse(readFileSync(new URL('../dist/details.json',import.meta.url))).cards.map(c=>[c.id,c]));
  const limits=new Map();
  for(const c of cards){
    if(c.faces||c.type!=='クリーチャー')continue;
    const t=details.get(c.id).faces[0].abilityText.normalize('NFKC').replace(/[ \t]/g,'');
    const match=t.match(/(?:^|\n|。|\)|ブロッカー)このクリーチャーは、?((?:相手)?プレイヤーを|クリーチャーを)?攻撃(?:することが)?できない。/);
    limits.set(cardPath(c.id),match?match[1]||'不可':'');
  }
  for(const [path,kind] of limits){
    const html=get(path);
    const peer=html.match(/<h4>入れ替え候補<\/h4><p><a href="([^"]+)"/)?.[1];
    if(peer)assert.equal(limits.get(peer),kind,path+' -> '+peer);
    if(kind==='不可'||kind==='相手プレイヤーを')assert.doesNotMatch(html,/最後の攻撃役が足りない場合は|手札に温存して最後の一撃を任せる手/,path);
  }
});

test('5つの入口から構成や不足分を確認し、カード総数を維持する',()=>{
 const index=get('/decks/').split('class="deck-directory">')[1].split('</section>')[0];
 assert.equal(index.split('class="lineup-card"').length-1,5);
 assert.equal(index.split('class="sample"').length-1,15);
 assert.equal(index.split('class="lineup-links"').length-1,5);
 const check=(html,n)=>{
  const panel=html.split('class="recipe-view"')[1].split('</section>')[0];
  assert.equal([...panel.matchAll(/<b>×(\d+)<\/b>/g)].reduce((a,x)=>a+Number(x[1]),0),n);
  assert.equal([...panel.matchAll(/aria-label="コスト[^　]*　(\d+)枚"/g)].reduce((a,x)=>a+Number(x[1]),0),n);
  assert.match(panel,/文明の割合/);
  assert.match(panel,/序盤.*中盤.*終盤/s);
 };
 for(const path of [...deckPaths,...practiceRows.map(d=>'/decks/practice/'+d.id+'/')])check(get(path),40);
 for(const row of winnersForPages.filter(d=>d.result==='優勝'))check(get(winnerPath(row.id)),row.mainCount);
 for(const id of [17,18]){
  assert.equal(get(paths[id]).split('id="starter-recipe"').length-1,1);
  check(get(paths[id]),40);
 }
 assert.equal(get('/guides/').split('class="shelf">')[1].split('</div>')[0].split('data-sku=').length-1,4);
});

test('連続入力は複合検索、短縮、別名への切り替えで全件検索と一致する',()=>{
 const min=cards.slice(0,1300);
 const run=createSearch(min);
 for(const q of ['火','火 ド','火 ドラゴン','ドラゴン','デドダム','DM01-1','','火']){
   const options={q};
   const actual=run(options).hits.map(c=>c.id);
   const fromScratch=createSearch(min.slice())(options).hits.map(c=>c.id);
   assert.deepEqual(actual,fromScratch);
 }
});
test('価格の上昇・下落は有効な同一商品の確認済み価格だけで判定する',()=>{
 const url='https://item.rakuten.co.jp/example/item/',q={url,price:320,previous:220,time:1000,soldOut:false};
 assert.equal(checkedQuote(q,url,1001).rise,100);
 assert.equal(checkedQuote({...q,previous:410},url,1001).drop,90);
 assert.equal(checkedQuote(q,url+'b',1001),null);
 assert.equal(checkedQuote(q,url,1001+12*3600000),null);
});
