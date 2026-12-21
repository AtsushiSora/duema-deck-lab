import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rankingCatalog,refreshRanking,rankedTemplate,rankingWorker} from './sales.mjs';
import {priceCron,priceBatch,matchQuote,refreshPrices,servePrices} from './prices.mjs';
import {home,origin} from './layout.mjs';

const day='2026-12-19';
const noon=Date.parse(day+'T12:00:00+09:00');
const url='https://item.rakuten.co.jp/example/print2/';
const card={id:'first',name:'テスト・カード',civ:'水',type:'呪文',prints:['second','paused']};
const photos=new Map([['second','approved']]);
const catalog=rankingCatalog([card],photos,{second:url,paused:'https://item.rakuten.co.jp/example/pause/'});
const item={itemName:'【中古】テストカード',itemUrl:url,rank:37,availability:1};
const pick={url,rank:37,edition:'second'};
const page=(Items,lastBuildDate='Sat, 19 Dec 2026 10:30:00 +0900')=>Response.json({lastBuildDate,Items});
function setup(){
  const writes=[];
  const env={RAKUTEN_APPLICATION_ID:'fake-app',RAKUTEN_ACCESS_KEY:'fake-access',RANKING:{
    put:(name,body,options)=>writes.push({name,data:JSON.parse(body),options})
  }};
  return {writes,env};
}
test('the template keeps daily ranking and opt-in price checks separate',()=>{
  const config=JSON.parse(readFileSync(new URL('wrangler.ranking.example.json',import.meta.url)));
  assert.deepEqual(config.triggers.crons,['0 3 * * *',priceCron]);
  assert.deepEqual(config.assets.run_worker_first,['/guide/','/guide-prices.json','/api/duel','/api/qr-ability']);
  assert.equal(config.vars.PRICE_SYNC,'0');
  assert.equal(config.kv_namespaces[0].binding,'RANKING');
  assert(!JSON.stringify(config).includes('RAKUTEN_ACCESS_KEY'));
});
test('no secrets or storage means no external calls',async()=>{
  const {env,writes}=setup();
  for(const key of Object.keys(env)){
    assert.equal(await refreshRanking({...env,[key]:undefined},catalog,noon,()=>assert.fail()),'disabled');
  }
  assert.deepEqual(writes,[]);
});
test('daily API uses exact item and availability, keeps the original rank and never saves credentials',async()=>{
  const {env,writes}=setup();
  const calls=[];
  const request=async(href,options)=>{
    const api=new URL(href);
    assert.equal(api.origin,'https://openapi.rakuten.co.jp');
    assert.equal(api.searchParams.get('applicationId'),'fake-app');
    assert(!href.includes('fake-access'));
    assert.equal(options.headers.accessKey,'fake-access');
    assert.equal(options.redirect,'manual');
    assert.equal(api.searchParams.get('genreId'),'207659');
    assert.equal(api.searchParams.get('formatVersion'),'2');
    assert(!api.searchParams.has('period')&&!api.searchParams.has('affiliateId'));
    calls.push(api.searchParams.get('page'));
    if(calls.length===1)return page([
      {...item,rank:1,availability:0},{...item,rank:2,itemUrl:url.replace('example','another')},
      {...item,rank:3,itemUrl:url.replace('print2','pause')},{...item,rank:4,itemName:'別の商品'},
      {...item,rank:5,itemUrl:url.replace('print2','print20')},{...item,rank:6,itemUrl:url.replace('.jp/','.jp.invalid/')},
      {...item,rank:7,availability:undefined},{...item,rank:0},{...item,rank:true}
    ]);
    return page([{...item,rank:40},{...item,rank:'37',itemUrl:url+'?tracking=ignored',availability:'1'}],'2026-12-19 11:35:00');
  };
  assert.equal(await refreshRanking(env,catalog,noon,request,ms=>calls.push(ms)),'matched');
  assert.deepEqual(calls,['1',1100,'2']);
  assert.deepEqual(writes,[{name:'daily:'+day,data:{day,pick,checkedAt:noon},options:{expirationTtl:86400}}]);
});
test('no matches stop at empty result or page 34 and remove the sales slot',async()=>{
  for(const limit of [1,34]){
    const {env,writes}=setup();
    let calls=0;
    const result=await refreshRanking(env,catalog,noon,()=>page(++calls===1&&limit===1?[]:[{...item,availability:0}]),()=>{});
    assert.equal(calls,limit);
    assert.equal(result,'empty');
    assert.equal(writes[0].data.pick,null);
  }
});
test('API failure, invalid format, outdated and future data cannot publish a rank',async()=>{
  const {env,writes}=setup();
  for(const res of [new Response(null,{status:429}),new Response(null,{status:503}),new Response('not json'),
    Response.json({error:'bad input'}),page([item],'unknown'),page([item],'2026-12-18T14:00Z'),page([item],'2026-12-19T05:00Z')]){
    await assert.rejects(refreshRanking(env,catalog,noon,()=>res));
  }
  assert.deepEqual(writes,[]);
});
test('a ranking expires at midnight JST, and cannot survive a withdrawal or change of printing',()=>{
  const snap={day,pick,checkedAt:noon};
  const html=rankedTemplate(snap,catalog,noon+43200000-1);
  assert.match(html,/print=second/);
  assert.match(html,/楽天デイリー 37位/);
  assert(rankedTemplate({...snap,checkedAt:noon},catalog,noon).includes('data-checked="'+noon+'"'));
  for(const checkedAt of [undefined,null,0,noon+1,-1,'bad timestamp'])assert.equal(rankedTemplate({...snap,checkedAt},catalog,noon),'');
  assert.equal(rankedTemplate({...snap,checkedAt:noon-86400000},catalog,noon),'');
  assert.match(html,/Supported by Rakuten Developers/);
  assert.equal(rankedTemplate(snap,catalog,noon+43200000),'');
  assert.equal(rankedTemplate(snap,{},noon),'');
  for(const v of [{edition:'other'},{rank:1001},{rank:'<script>'},{rank:1.5},{url:'__proto__'},{url:[url]}]){
    assert.equal(rankedTemplate({...snap,pick:{...pick,...v}},catalog,noon),'');
  }
});
test('a visitor can only read today’s approved pick, failures and other paths serve static assets',async()=>{
  const worker=rankingWorker(catalog);
  const request=new Request(origin+'/guide/?query=test');
  const html=home([card],photos);
  const ASSETS={fetch:()=>new Response(html,{headers:{'content-type':'text/html',etag:'old'}})};
  const checkedAt=Date.now();
  const env={ASSETS,RANKING:{get:async key=>({day:key.slice(6),pick,checkedAt})}};
  const response=await worker.fetch(request,env);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert(!response.headers.has('etag'));
  assert.match(await response.text(),/data-spot="sales"/);
  for(const RANKING of [null,{get:async key=>({day:key.slice(6),pick})},{get:async()=>null},{get:async()=>{throw Error('offline')}}]){
    assert.equal(await (await worker.fetch(request,{ASSETS,RANKING})).text(),html);
  }
  for(const path of ['/','/cards/'])assert.equal(await (await worker.fetch(new Request(origin+path),env)).text(),html);
});

test('scheduled shop check matches the reviewed item only and never sends a key to the browser',async()=>{
  const {env,writes}=setup();
  const now=Date.now();
  let count=0;
  env.RANKING.get=async()=>writes.at(-1)?.data??null;
  const request=async(uri,options)=>{
    count++;
    const q=new URL(uri);
    assert.equal(q.searchParams.get('availability'),'0');
    assert.equal(q.searchParams.get('shopCode'),'example');
    assert.equal(options.headers.accessKey,'fake-access');
    return Response.json({Items:[{...item,itemPrice:count===1?250:100}]});
  };
  assert.equal(await refreshPrices(env,catalog,now,request),'disabled');
  assert.equal(count,0);
  env.PRICE_SYNC='1';
  assert.equal(await refreshPrices(env,catalog,now-1000,request),'updated');
  assert.equal(await refreshPrices(env,catalog,now,request),'updated');
  const snap=await (await servePrices(env,catalog,now)).json();
  assert.deepEqual(snap.second,{url,time:now,price:100,soldOut:false,previous:250});
  assert(!JSON.stringify(writes).includes('fake-'));
  assert.deepEqual(await (await servePrices(env,{},now)).json(),{});
  assert.deepEqual(await (await servePrices(env,catalog,now+43200000)).json(),{});
  assert.equal(count,2);
  assert.equal(matchQuote([{...item,availability:0}],url,card.name,now).soldOut,true);
  for(const change of [{itemName:'別商品'},{itemUrl:url+'other'},{availability:null},{itemPrice:-1}]){
    assert.equal(matchQuote([{...item,itemPrice:100,...change}],url,card.name,now),null);
  }
  assert.equal(matchQuote([],url,card.name,now),null);
});
test('unconfirmed product queries cannot lift or extend a sold-out notice',async()=>{
  const {env,writes}=setup();
  env.PRICE_SYNC='1';
  const old={url,time:noon,soldOut:true},available={...item,itemPrice:120};
  let state={cursor:0,values:{second:old}};
  env.RANKING.get=async()=>state;
  const update=async(time,res)=>{
    await refreshPrices(env,catalog,time,()=>res);
    state=writes.at(-1).data;
    return (await (await servePrices(env,catalog,time)).json()).second;
  };
  let time=noon;
  for(const res of [page([]),new Response(null,{status:400}),page([available,available]),
      page([{...available,itemUrl:url+'other/'}]),page([{...available,itemName:'別カード'}]),
      page([{...available,itemPrice:0}])]){
    time+=3600000;
    assert.deepEqual(await update(time,res),old);
  }
  assert.deepEqual(await update(time+1,page([available])),{url,time:time+1,price:120,soldOut:false});
  assert.equal(await update(time+2,page([])),undefined,'do not advertise an unverified price');
  state={values:{second:old}};
  assert.equal(await update(noon+43200000,page([])),undefined,'original expiry');
  state={values:{second:{...old,url:url+'alternate/'}}};
  assert.equal(await update(noon+1000,page([])),undefined,'different listing');
});
test('unreadable price snapshots and API errors never overwrite stored availability',async()=>{
  const {env,writes}=setup();
  env.PRICE_SYNC='1';
  for(const invalid of [undefined,{},{values:[]},{values:'error'}]){
    env.RANKING.get=async()=>invalid;
    await assert.rejects(refreshPrices(env,catalog,noon,()=>assert.fail('no query')),/Invalid price snapshot/);
  }
  env.RANKING.get=async()=>null;
  await assert.rejects(refreshPrices(env,catalog,noon,()=>Response.json({error:'bad data',Items:[]})),/応答形式/);
  assert.equal(writes.length,0);
});
test('detail prices include only requested current editions, legacy requests still return all',async()=>{
  const {env}=setup();
  env.PRICE_SYNC='1';
  const related='dm34+1s-001',other=url+'related/',third=url+'third/';
  const worker=rankingWorker({...catalog,[other]:{edition:related},[third]:{edition:'third'}});
  const now=Date.now();
  const quote={url,soldOut:false,time:now,price:500};
  const values={second:quote,[related]:{url:other,soldOut:true,time:now},third:{...quote,url:third},
    stale:{...quote,time:now-43200000},swapped:quote};
  let reads=0;
  env.RANKING.get=async()=>{reads++;return {values}};
  const fetchPrices=ids=>worker.fetch(new Request(origin+'/guide-prices.json',
      ids===null?{}:{headers:{'X-Guide-Editions':ids}}),env);
  const res=await fetchPrices('second,'+related+',second,swapped,unknown,__proto__');
  assert.equal(res.headers.get('vary'),'X-Guide-Editions');
  assert.equal(res.headers.get('cache-control'),'no-store');
  assert.deepEqual(await res.json(),{second:quote,[related]:values[related]});
  assert.deepEqual(await (await fetchPrices(null)).json(),{second:quote,[related]:values[related],third:values.third});
  assert.deepEqual(await (await fetchPrices('unknown')).json(),{});
  values.third={url:third,soldOut:true,time:now-43200000};
  values.swapped={url,soldOut:true,time:now};
  assert.deepEqual(await (await fetchPrices('@sold')).json(),{[related]:values[related]});
  for(const bad of ['',',second','second/other','a,'.repeat(96)+'b',Array(48).fill('x'.repeat(50)).join(',')])
    assert.equal((await fetchPrices(bad)).status,400);
  assert.equal(reads,4);
});
test('a KV outage does not clear still-valid sold-out notices as if the shop had restocked',async()=>{
  const {env}=setup();
  env.PRICE_SYNC='1';
  env.RANKING.get=async()=>{throw Error('private failure')};
  const response=await servePrices(env,catalog,noon);
  assert.equal(response.status,503);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.deepEqual(await response.json(),{});
  for(const damaged of [{},{values:[]},{values:'unexpected'}]){
    env.RANKING.get=async()=>damaged;
    assert.equal((await servePrices(env,catalog,noon)).status,503);
  }
  env.RANKING.get=async()=>null;
  assert.equal((await servePrices(env,catalog,noon)).status,200);
  env.PRICE_SYNC='0';
  env.RANKING.get=async()=>assert.fail('disabled');
  assert.equal((await servePrices(env,catalog,noon)).status,200);
});
import {rankingConfig,stageRanking} from './ranking-config.mjs';
test('daily ranking build preserves game APIs, no secrets and no implicit price polling',()=>{
  const id='1234567890abcdef'.repeat(2);
  const base={assets:{directory:'./public',binding:'ASSETS'},routes:[{pattern:'duema-deck-lab.com'}]};
  for(const invalid of ['','namespace','0'.repeat(32)])assert.throws(()=>rankingConfig(base,invalid));
  const config=rankingConfig(base,id);
  assert.deepEqual(config.assets.run_worker_first,['/guide/','/guide-prices.json','/api/duel','/api/qr-ability']);
  assert.deepEqual(config.triggers.crons,['0 3 * * *']);
  assert.equal(config.vars.PRICE_SYNC,'0');
  assert.deepEqual(config.routes,base.routes);
  assert.deepEqual(rankingConfig(base,id,true).triggers.crons,['0 3 * * *',priceCron]);
  assert(!JSON.stringify(config).includes('RAKUTEN_'));
});

import {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('assembled ranking Worker serves static pages without keys and keeps battle requests isolated',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'guide-ranking-'));
  try{
    mkdirSync(join(dir,'public'));
    copyFileSync(new URL('battle-api.mjs',import.meta.url),join(dir,'battle-api.mjs'));
    const links=join(dir,'public/photo-links.json');
    const stage=()=>stageRanking(dir,{assets:{}},[{...card,products:{second:url}}],'1234567890abcdef'.repeat(2),false);
    writeFileSync(links,'{}');
    assert.throws(stage);
    writeFileSync(links,JSON.stringify({second:'approved',unknown:'unknown'}));
    assert.throws(stage);
    writeFileSync(links,JSON.stringify({second:'approved'}));
    stage();
    const worker=(await import(pathToFileURL(join(dir,'worker.mjs')).href)).default;
    assert.equal(typeof worker.scheduled,'function');
    const env={ASSETS:{fetch:()=>new Response('static')}};
    assert.equal(await (await worker.fetch(new Request(origin+'/guide/'),env)).text(),'static');
    assert.equal((await worker.fetch(new Request(origin+'/api/duel',{method:'DELETE'}),env)).status,405);
    assert.deepEqual(JSON.parse(readFileSync(join(dir,'ranking-catalog.json'))),catalog);
  }finally{
    rmSync(dir,{recursive:true,force:true});
  }
});

import {checkRanking,checkPrices} from './ranking-check.mjs';
test('local connection test never writes remote KV or prints errors containing keys',async()=>{
  const {env,writes}=setup();
  let calls=0;
  const send=()=>{calls++;return page([item])};
  assert.deepEqual(await checkRanking({},catalog,send,noon),{status:'disabled',pages:0});
  assert.equal(calls,0);
  assert.deepEqual(await checkRanking(env,catalog,send,noon),
    {status:'matched',pages:1,edition:'second',rank:37,day});
  assert.equal(calls,1);
  assert.deepEqual(await checkRanking(env,catalog,()=>page([]),noon),{status:'empty',pages:1});
  for(const [http,status] of [[401,'denied'],[403,'denied'],[429,'limited'],[503,'failed']]){
    const result=await checkRanking(env,catalog,()=>new Response('fake-access',{status:http}),noon);
    assert.deepEqual(result,{status,pages:0});
  }
  const network=await checkRanking(env,catalog,url=>{throw Error(url+' fake-access')},noon);
  assert.deepEqual(network,{status:'failed',pages:0});
  assert.deepEqual(writes,[]);
});
test('a missing ranking field cannot masquerade as a successful empty search',async()=>{
  const {env,writes}=setup();
  for(const field of ['itemName','rank','itemUrl','availability']){
    const response=()=>page([{...item,[field]:undefined}]);
    await assert.rejects(refreshRanking(env,catalog,noon,response,()=>{}),/項目/);
    assert.deepEqual(await checkRanking(env,catalog,response,noon,()=>{}),{status:'failed',pages:1});
  }
  assert.deepEqual(writes,[]);
});
test('Worker API requests reject redirects without sending credentials to another origin',async()=>{
  for(const refresh of [refreshRanking,refreshPrices]){
    const {env,writes}=setup();
    env.PRICE_SYNC='1';
    env.RANKING.get=async()=>null;
    const calls=[];
    await assert.rejects(refresh(env,catalog,noon,(url,options)=>{
      calls.push([new URL(url).origin,options.redirect]);
      return Response.redirect('https://example.com/next',302);
    }),/取得/);
    assert.deepEqual(calls,[['https://openapi.rakuten.co.jp','manual']]);
    assert.deepEqual(writes,[]);
  }
});

test('ranking and price checks accept shop typography only on the reviewed listing',async()=>{
  for(const [name,itemName,wrong,keyword] of [
    ['Eine k’Reine','Eine k&rsquo;Reine','Eine Reine'],
    ['“SPK”のコンセント','SPK のコンセント','“SP”のコンセント'],
    ['帝王坂∞','帝王坂&infin;','帝王坂'],
    ['“Ｒｰ夢”ララッタ','&ldquo;R&minus;夢&rdquo;ララッタ','R夢ララッタ'],
    ['切札勝太&カツキング ー熱血の物語ー','切札勝太&amp;amp;カツキング ー熱血の物語ー','切札勝太 カツキング ー熱血の物語ー'],
    ['悪魔神バロム / バロム砲','悪魔神バロム バロム砲','悪魔神バロム','悪魔神バロム'],
    ['“B-暴” 砲台 ストロンガ/絶対無敵シールド','B暴 砲台 ストロンガ　絶対無敵シールド','絶対無敵シールド','“B-暴” 砲台 ストロンガ'],
    ['*/弐幻ニャミバウン/*','* 弐幻ニャミバウン *','弐幻ニャミバウン']
  ]){
    const {env,writes}=setup();
    const data=rankingCatalog([{...card,name}],photos,{second:url});
    const good={...item,itemName:'【中古】'+itemName+' SR',itemPrice:150};
    const other={...good,itemUrl:url.replace('print2','print3'),rank:1,itemPrice:80};
    const missing={...good,itemName:wrong,rank:2,itemPrice:60};
    const rows=[other,missing,good];
    assert.equal(await refreshRanking(env,data,noon,()=>page(rows)),'matched',name);
    assert.deepEqual(writes[0].data.pick,pick,name);
    env.PRICE_SYNC='1';
    env.RANKING.get=async()=>null;
    await refreshPrices(env,data,noon,uri=>{
      assert.equal(new URL(uri).searchParams.get('keyword'),keyword??name);
      return page(rows);
    });
    assert.equal(writes[1].data.values.second.price,150,name);
    assert.equal(matchQuote(rows.slice(0,2),url,name,noon),null,name);
    assert.equal(matchQuote([good,{...good,availability:0}],url,name,noon),null,name);
  }
});

test('two faces must appear in order without intervening product names',()=>{
  const name='ほめほめ老 / ホメホメ老句';
  for(const itemName of ['ほめほめ老','ホメホメ老句','ホメホメ老句 ほめほめ老','ほめほめ老 別商品 ホメホメ老句','ほめほめ老ホメホメ老句'])
    assert.equal(matchQuote([{...item,itemName,itemPrice:200}],url,name,noon),null,itemName);
});

test('price and ranking checks require the reviewed shop code, ID, name and URL together',async()=>{
  const image='<img src="https://hbb.afl.rakuten.co.jp/hgb/example/?me_id=999&amp;item_id=123456789&amp;pc=private-value">';
  const exact=rankingCatalog([card],new Map([['second',image]]),{second:url,paused:url+'paused/'});
  const entry={...item,itemPrice:175,itemCode:'example:123456789'};
  const wrong=[
    {itemCode:'example:123456788'},{itemCode:'other:123456789'},{itemCode:undefined},
    {itemUrl:url+'other/'},{itemName:'別商品'}
  ].map(x=>({...entry,...x,rank:2,itemPrice:95}));
  const {env,writes}=setup();
  env.PRICE_SYNC='1';
  env.RANKING.get=async()=>null;
  const check=uri=>{
    const q=new URL(uri).searchParams;
    assert(q.get('elements').split(',').includes('itemCode'));
    assert(!uri.includes('private-value')&&!uri.includes('me_id')&&!uri.includes('item_id'));
    return q;
  };
  await refreshPrices(env,exact,noon,uri=>{
    const q=check(uri);
    assert.equal(q.get('itemCode'),entry.itemCode);
    assert(!q.has('keyword')&&!q.has('shopCode'));
    return page([...wrong,entry]);
  });
  assert.deepEqual(writes[0].data.values.second,{url,price:175,soldOut:false,time:noon});
  assert.equal(matchQuote(wrong,url,card.name,noon,null,entry.itemCode),null);
  await refreshRanking(env,exact,noon,uri=>{
    check(uri);
    return page([...wrong,entry]);
  });
  assert.deepEqual(writes[1].data.pick,pick);
  assert(!JSON.stringify(writes).includes('private-value'));
});

test('duplicate or invalid item IDs cannot select a different listing',async()=>{
  for(const param of ['item_id=0','item_id=23&amp;item_id=45','item_id=foo%3A123','item_id=1.5','shop=123']){
    const data={[url]:{edition:'second',card,image:'<img src="https://hbb.afl.rakuten.co.jp/hgb/example/?'+param+'">'}};
    const {env}=setup();
    env.PRICE_SYNC='1';
    env.RANKING.get=async()=>null;
    await refreshPrices(env,data,noon,uri=>{
      const q=new URL(uri).searchParams;
      assert(!q.has('itemCode'));
      assert.equal(q.get('shopCode'),'example');
      assert.equal(q.get('keyword'),card.name);
      return page([]);
    });
  }
});

test('store-specific names require the exact listing, printed number and literal shop spelling',()=>{
  const [code,path,name,marker,label]=["realize-store-2:10372298","realize-store-2/dmrp06tt036/","スパーク×スパーク","DMRP06 36/93","スパーク?スパーク"];
  const product='https://item.rakuten.co.jp/'+path;
  const sample={...item,itemUrl:product,itemCode:code,itemName:marker+' '+label,itemPrice:320};
  const quote=(row,link=product,id=code,expected=name)=>matchQuote([row],link,expected,noon,null,id);
  assert.equal(quote(sample).price,320);
  for(const title of [label,marker,marker+'0 '+label,marker+' '+label.replace('?','X')])
    assert.equal(quote({...sample,itemName:title}),null,title);
  assert.equal(quote({...sample,itemUrl:url},url),null);
  assert.equal(quote({...sample,itemCode:code+'1'},product,code+'1'),null);
  assert.equal(quote(sample,product,null),null);
  assert.equal(quote(sample,product,code,'別のカード'),null);
});

test('price batches can cover all target names and existing reprints within 12 hours',()=>{
  assert.equal(priceCron,'1-59/2 * * * *');
  for(const size of [1,2,2010,3000,6000,11935,12600]){
    assert(priceBatch(size)<=Math.min(size,40));
    assert(Math.ceil(size/priceBatch(size))*2<720);
  }
});
test('the full product catalog cycles within 12 hours and detects reductions on the next pass',async()=>{
  const {env,writes}=setup();
  env.PRICE_SYNC='1';
  env.RANKING.get=async()=>writes.at(-1)?.data??null;
  const size=Object.keys(JSON.parse(readFileSync(new URL('./products.json',import.meta.url)))).length;
  const catalog=Object.fromEntries(Array.from({length:size},(_,i)=>
    ['https://item.rakuten.co.jp/example/p'+i+'/',{edition:'p'+i,card}]));
  const targets=Object.keys(catalog);
  let n=0;
  const request=async()=>{
    const listing=targets[n++%size];
    return {ok:true,json:async()=>({Items:[{...item,itemUrl:listing,itemPrice:n<=size?150:100}]})};
  };
  let now=noon;
  for(let pass=0;n<=size;pass++){
    now=noon+pass*120000;
    assert.ok(now-noon<12*3600000,'price refresh must revisit the first listing before it expires');
    const before=n;
    await refreshPrices(env,catalog,now,request,()=>{});
    assert.equal(n-before,priceBatch(size));
    if(writes.length>1)writes.shift();
  }
  const result=await (await servePrices(env,catalog,now)).json();
  assert.equal(Object.keys(result).length,size);
  assert.equal(result.p0.previous,150);
  assert.equal(result.p0.price,100);
  assert.equal(result['p'+(size-1)].price,150);
});

test('interrupted price checks checkpoint only verified results and resume at the failed listing',async()=>{
  const {env,writes}=setup();
  env.PRICE_SYNC='1';
  env.RANKING.get=async()=>writes.at(-1)?.data??null;
  const other='https://item.rakuten.co.jp/other/next/';
  const two={...catalog,[other]:{edition:'other',card}};
  let n=0;
  await assert.rejects(refreshPrices(env,two,noon,async()=>++n===1?
    Response.json({Items:[{...item,itemPrice:125}]}):new Response(null,{status:429}),()=>{}),/取得/);
  assert.equal(writes.length,1);
  assert.equal(writes[0].data.cursor,1);
  const shops=[];
  await refreshPrices(env,two,noon+300000,async uri=>{
    const shop=new URL(uri).searchParams.get('shopCode');shops.push(shop);
    return Response.json({Items:[{...item,itemUrl:shop==='other'?other:url,itemPrice:105}]});
  },()=>{});
  assert.deepEqual(shops,['other','example']);
  assert.equal(writes[1].data.values.second.previous,125);
  await assert.rejects(refreshPrices(env,two,noon+600000,async()=>Response.json({}),()=>{}),/応答形式/);
  assert.equal(writes.length,2);
});

test('price smoke test keeps credentials private, validates exact editions and never writes remote KV',async()=>{
  const {env,writes}=setup();
  const prices=send=>checkPrices(env,catalog,send,noon);
  const disabled=await checkPrices({},catalog,()=>assert.fail('unexpected call'));
  assert.equal(disabled.status,'disabled');
  const valid=await prices((uri,opts)=>{
    assert.equal(opts.redirect,'manual');
    assert.equal(opts.headers.accessKey,env.RAKUTEN_ACCESS_KEY);
    return page([{...item,itemPrice:125}]);
  });
  assert.deepEqual(valid,{status:'matched',responses:1,quotes:[{edition:'second',price:125}]});
  assert.deepEqual((await prices(()=>page([{...item,availability:0}]))).quotes,[{edition:'second',soldOut:true}]);
  assert.equal((await prices(()=>page([{...item,itemPrice:125,itemUrl:url+'other'}]))).status,'empty');
  for(const [status,expected] of [[401,'denied'],[429,'limited'],[503,'failed']]){
    const result=await prices(()=>new Response('fake-access',{status}));
    assert.deepEqual(result,{status:expected,responses:0,quotes:[]});
  }
  assert.equal((await prices(uri=>{throw Error(uri)})).status,'failed');
  assert.deepEqual(writes,[]);
});

test('only a newer sold-out result for the ranked printing withdraws the daily feature',async()=>{
  for(const [change,stamp,edition,remove] of [
    [{availability:0},noon-60000,'second',true],
    [{availability:0},noon+60000,'second',false],
    [{availability:0},noon-60000,'other',false],
    [{availability:0,itemName:'別のカード'},noon-60000,'second',false],
    [{availability:1,itemPrice:180},noon-60000,'second',false]
  ]){
    const {env,writes}=setup();
    env.PRICE_SYNC='1';
    env.RANKING.get=async key=>key==='daily:'+day?{day,pick:{...pick,edition},checkedAt:stamp}:null;
    await refreshPrices(env,catalog,noon,()=>page([{...item,...change}]),()=>{});
    const withdrawn=writes.find(row=>row.name==='daily:'+day);
    assert.equal(!!withdrawn,remove);
    if(remove)assert.equal(rankedTemplate(withdrawn.data,catalog,noon),'');
  }
});
