// Compare the actual staged files, never the checkout's compatibility constant.
// The public endpoint returns the rules header even to a signed-out client.
import {createHash} from 'node:crypto';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {origin,paths} from './layout.mjs';
import {bulletin} from './updates.mjs';

// Check the merged site: the app takes / and the guide moves to /guide/.
export function verifyDomainPages(dir){
  if(!dir)throw Error('公開候補の public ディレクトリを指定してください。');
  const local=url=>{
    const parsed=new URL(url);
    const file=resolve(dir,'.'+decodeURIComponent(parsed.pathname));
    if(parsed.origin!==origin||url!==origin+parsed.pathname||!file.startsWith(resolve(dir)+sep)&&file!==resolve(dir))
      throw Error('公開先のURLを確認してください。');
    return file;
  };
  const map=readFileSync(join(dir,'sitemap.xml'),'utf8');
  const seen=new Set();
  for(const [,url] of map.matchAll(/<loc>([^<]+)<\/loc>/g)){
    const file=local(url);
    if(!url.endsWith('/')||seen.has(url))throw Error('サイトマップのURLを確認 '+url);
    seen.add(url);
    const html=readFileSync(join(file,'index.html'),'utf8');
    if(!html.includes('rel="canonical" href="'+url+'"')||!html.includes('property="og:url" content="'+url+'"')||
       html.includes('content="noindex'))throw Error('検索・共有URLを確認 '+url);
    const image=html.match(/property="og:image" content="([^"]+)"/)?.[1];
    const photo=image&&statSync(local(image),{throwIfNoEntry:false});
    if(!photo?.isFile()||!photo.size)throw Error('共有画像を確認 '+url);
  }
  if(!seen.has(origin+'/')||!seen.has(origin+'/guide/'))throw Error('サイトマップにホームと紹介サイトが必要です。');
  for(const path of ['','contact','updates']){
    const page=join(dir,path,'index.html');
    if(path==='updates'&&!existsSync(page))continue;
    if(readFileSync(page,'utf8').includes('.afl.rakuten.co.jp'))throw Error('広告を掲載しないページを確認 /'+path);
  }
  return seen.size;
}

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
  const {version,engineVersion,friendVersion}=JSON.parse(read('release.json'));
  if(!/^\d+\.\d+\.\d+$/.test(engineVersion)||info.engineVersion!==engineVersion||
    !read('engine.js').includes("export const ENGINE_VERSION='"+engineVersion+"';"))
    throw Error('出力内の対戦エンジンと互換情報の版が一致しません。');
  if(!/^\d+\.\d+\.\d+$/.test(version)||!read('app-updates.js').includes("export const APP_VERSION='"+version+"';")||
    !read('index.html').includes('src="app.js?v='+version+'"'))
    throw Error('ホームと更新情報の版が一致しません。');
  // A release built before the guide had an issue log can still be checked.
  const news='updates/index.html';
  if((existsSync(join(dir,news))||read('guide/index.html').includes('href="/updates/"'))&&
    (!existsSync(join(dir,news))||!read(news).includes('<h2 id="issues" data-app-version="'+version+'">')))
    throw Error('掲載する修正状況と対戦アプリの版が一致しません。');
  // Keep the CPU snapshot checks above even for a separately verified room edition.
  let roomHash=expected;
  const editions=[...read('index.html').matchAll(/<script type="application\/json" id="friend-edition">([^<]+)<\/script>/g)];
  const notice=existsSync(join(dir,news))?read(news):'';
  if(friendVersion||editions.length||notice.includes('data-friend-version=')){
    const catalogue=await import('../dist/friend-catalogue.js');
    const updates=JSON.parse(readFileSync(new URL('./updates.json',import.meta.url),'utf8'));
    if(friendVersion!==catalogue.friendVersion||editions.length!==1||
       !notice.includes(bulletin(updates,paths[21],version,friendVersion))||
       ['app.js','engine.js','online.js','online-ui.js','friend-catalogue.js'].some(file=>
         read(file)!==readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')))
      throw Error('友達対戦のカード情報、読み込み先と修正状況を確認してください。');
    const room=await catalogue.verifyFriendCatalogue(JSON.parse(definitions),info,JSON.parse(editions[0][1]));
    roomHash=room.rules.rulesHash;
  }
  const res=await send(origin+'/api/duel',{
    method:'GET',credentials:'omit',redirect:'error',cache:'no-store',
    headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)
  });
  await res.body?.cancel();
  const actual=res.headers.get('x-duema-rules');
  if(![200,401].includes(res.status)||!/^[a-f0-9]{64}$/.test(actual??''))
    throw Error('対戦サーバーのルールを確認できません。HTTP '+res.status);
  if(roomHash!==actual)throw Error('友達対戦と公開候補のルールが異なります。公開を保留してください。');
  return roomHash;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const count=verifyDomainPages(process.argv[2]);
    console.log('統合後の検索URL・共有画像を確認しました。',count+'件');
    const hash=await verifyBattleRelease(process.argv[2]);
    console.log('公開候補の友達対戦用カード定義がサーバーと一致しました。',hash.slice(0,12));
  }catch(error){
    console.error(error.message);
    process.exitCode=1;
  }
}
