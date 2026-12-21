// Compare the actual staged files, never the checkout's compatibility constant.
// The public endpoint returns the rules header even to a signed-out client.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {origin} from './layout.mjs';

export async function verifyBattleRelease(dir,send=fetch){
  if(!dir)throw Error('公開候補の public ディレクトリを指定してください。');
  const definitions=readFileSync(join(dir,'game-cards.json'));
  const expected=createHash('sha256').update(definitions).digest('hex');
  const source=readFileSync(join(dir,'online-compatibility.js'),'utf8');
  const encoded=source.match(/^export const ONLINE_COMPATIBILITY=(\{.*\});$/m)?.[1];
  const info=encoded&&JSON.parse(encoded);
  if(!info||info.rulesHash!==expected||info.supportedCards!==JSON.parse(definitions).cards?.length)
    throw Error('出力内の対戦カードと互換情報が一致しません。再ビルドしてください。');
  // A partially copied release can have a perfectly valid rules hash but load
  // the previous engine or report the previous app version to support.
  const read=name=>readFileSync(join(dir,name),'utf8');
  const {version,engineVersion}=JSON.parse(read('release.json'));
  if(!/^\d+\.\d+\.\d+$/.test(engineVersion)||info.engineVersion!==engineVersion||
    !read('engine.js').includes("export const ENGINE_VERSION='"+engineVersion+"';"))
    throw Error('出力内の対戦エンジンと互換情報の版が一致しません。');
  if(!/^\d+\.\d+\.\d+$/.test(version)||!read('app-updates.js').includes("export const APP_VERSION='"+version+"';")||
    !read('index.html').includes('src="app.js?v='+version+'"'))
    throw Error('ホームと更新情報の版が一致しません。');
  const res=await send(origin+'/api/duel',{
    method:'GET',credentials:'omit',redirect:'error',cache:'no-store',
    headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)
  });
  await res.body?.cancel();
  const actual=res.headers.get('x-duema-rules');
  if(![200,401].includes(res.status)||!/^[a-f0-9]{64}$/.test(actual??''))
    throw Error('対戦サーバーのルールを確認できません。HTTP '+res.status);
  if(expected!==actual)throw Error('友達対戦と公開候補のルールが異なります。公開を保留してください。');
  return expected;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const hash=await verifyBattleRelease(process.argv[2]);
    console.log('公開候補と友達対戦のカード定義が一致しました。',hash.slice(0,12));
  }catch(error){
    console.error(error.message);
    process.exitCode=1;
  }
}
