import assert from 'node:assert/strict';
import test from 'node:test';
import worker,{withBattleApi} from '../guide/battle-api.mjs';

const origin='https://duema-deck-lab.com';
const server='https://duema-deck-lab.netlify.app';
const get=(path,headers={})=>new Request(origin+path,{headers});
const post=(headers={},body='{"op":"move"}')=>new Request(origin+'/api/duel',{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body
});

test('only the room API receives the rule and authorization headers, with no caching or redirects',async()=>{
  const requests=[];
  const service=withBattleApi({},async request=>{
    requests.push(request);
    return Response.json({error:'room/version'},{status:409,headers:{
      'Set-Cookie':'unused','X-Duema-Rules':'expected','Access-Control-Allow-Origin':'*','Cache-Control':'public'
    }});
  });
  const headers={Authorization:'Bearer fixture','X-Duema-Rules':'current',Cookie:'private',Referer:origin+'/?room=private'};
  const response=await service.fetch(post(headers));
  assert.equal(response.status,409);
  assert.equal((await response.json()).error,'room/version');
  assert.equal(response.headers.get('X-Duema-Rules'),'expected');
  assert.equal(response.headers.get('Set-Cookie'),null);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),null);
  assert.match(response.headers.get('Cache-Control'),/no-store/);
  await service.fetch(get('/api/duel?code=1234567890ABCDEF&other=ignored',headers));
  await service.fetch(get('/api/qr-ability?code=ignored',headers));
  assert.deepEqual(requests.map(r=>r.url),[server+'/api/duel',server+'/api/duel?code=1234567890ABCDEF',server+'/api/qr-ability']);
  assert.equal(await requests[0].text(),'{"op":"move"}');
  for(const [i,r] of requests.entries()){
    assert.equal(r.redirect,'manual');
    assert.equal(r.cache,'no-store');
    assert.equal(r.headers.get('Authorization'),i<2?'Bearer fixture':null);
    assert.equal(r.headers.get('X-Duema-Rules'),i<2?'current':null);
    for(const name of ['Cookie','Referer','Origin'])assert.equal(r.headers.get(name),null);
  }
});

test('other sites, unexpected methods and non-JSON writes cannot reach the upstream',async()=>{
  let calls=0;
  const service=withBattleApi({},async()=>{calls++;return Response.json({})});
  for(const req of [
    post({Origin:origin+'.example.org'}),get('/api/duel',{Origin:'null'}),
    get('/api/duel',{'Sec-Fetch-Site':'cross-site'}),
    new Request('https://other.example/api/duel'),
    new Request(origin+'/api/duel',{method:'POST'})
  ])assert.equal((await service.fetch(req)).status,403);
  assert.equal((await service.fetch(new Request(origin+'/api/qr-ability',{method:'POST'}))).status,405);
  assert.equal((await service.fetch(post({'Content-Type':'text/plain'}))).status,415);
  assert.equal(calls,0);
});

test('unavailable upstreams return a private JSON error without retrying a room action',async()=>{
  for(const upstream of [()=>Response.redirect(origin),()=>new Response('not JSON'),()=>{throw Error('not public')}]){
    let calls=0;
    const response=await withBattleApi({},()=>{calls++;return upstream()}).fetch(post());
    assert.equal(response.status,502);
    assert.equal(calls,1);
    assert.equal(response.headers.get('Location'),null);
    assert.equal((await response.json()).error,'room/unavailable');
  }
});

test('ordinary assets, unknown paths and the optional ranking worker retain their routing',async()=>{
  const env={ASSETS:{fetch:r=>new Response(new URL(r.url).pathname)}};
  for(const path of ['/','/guide/','/cards.json','/game-cards.json','/api/duel/other'])
    assert.equal(await (await worker.fetch(get(path),env)).text(),path);
  const ranked=withBattleApi({scheduled:()=>1,fetch:()=>new Response('ranking')});
  assert.equal(ranked.scheduled(),1);
  assert.equal(await (await ranked.fetch(get('/guide/'))).text(),'ranking');
});
