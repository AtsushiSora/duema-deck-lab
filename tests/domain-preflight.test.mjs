import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyBattleRelease} from '../guide/domain-preflight.mjs';

const hash=createHash('sha256').update('{"cards":[]}').digest('hex');
function stage(t){
  const dir=mkdtempSync(join(tmpdir(),'duel-preflight-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'game-cards.json'),'{"cards":[]}');
  writeFileSync(join(dir,'online-compatibility.js'),'export const ONLINE_COMPATIBILITY={"rulesHash":"'+hash+'"};\n');
  return dir;
}

test('reads only the public compatibility header, with no session or room code',async t=>{
  const dir=stage(t);
  const result=await verifyBattleRelease(dir,async(url,opts)=>{
    assert.equal(url,'https://duema-deck-lab.com/api/duel');
    assert.equal(opts.method,'GET');
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.redirect,'error');
    assert.deepEqual(opts.headers,{Accept:'application/json'});
    return new Response('{}',{status:401,headers:{'X-Duema-Rules':hash}});
  });
  assert.equal(result,hash);
});

test('rejects an incompatible server, a missing header, and unavailable service',async t=>{
  const dir=stage(t);
  for(const [status,value] of [[401,'f'.repeat(64)],[200,null],[503,hash]]){
    await assert.rejects(verifyBattleRelease(dir,async()=>new Response(null,{
      status,headers:value?{'x-duema-rules':value}:{}
    })),/公開を保留|確認できません/);
  }
});

test('mismatched local card data stops before a request',async t=>{
  const dir=stage(t);
  writeFileSync(join(dir,'game-cards.json'),'{}');
  await assert.rejects(verifyBattleRelease(dir,()=>assert.fail()),/互換情報/);
});
