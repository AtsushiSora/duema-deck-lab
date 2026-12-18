// Bundle the tested public tree only. Never accept an alternate input directory.
import {createHash} from 'node:crypto';
import {execFileSync,spawn} from 'node:child_process';
import {lstatSync,mkdirSync,mkdtempSync,readFileSync,renameSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {checkFiles,checkPublicContent} from './output.mjs';

const root=fileURLToPath(new URL('./public',import.meta.url));
if(!lstatSync(root).isDirectory())throw Error('通常版のフォルダを確認してください');
const read=file=>readFileSync(join(root,file));
const catalog=read('cards.json');
const cards=JSON.parse(catalog);
const {files}=checkFiles(root,cards);
files.sort();
if(!gunzipSync(read('cards.json.gz')).equals(catalog))throw Error('圧縮した検索データが一致しません');
const editions=cards.flatMap(c=>[c.id,...c.prints]);
if(new Set(editions).size!==editions.length)throw Error('重複した収録版があります');
const content=createHash('sha256');
for(const file of files){
  if(/[\r\n]/.test(file))throw Error('ファイル名を確認してください');
  const data=read(file);
  checkPublicContent(file,data);
  content.update(data);
}
const output=fileURLToPath(new URL('../tmp/launch/',import.meta.url));
mkdirSync(output,{recursive:true});
const stage=mkdtempSync(join(output,'guide-'));
const archive=join(stage,'checking.zip');
const env={...process.env};
for(const k of ['ZIPOPT','ZIP','UNZIP','UNZIPOPT','ZIPINFO','ZIPINFOOPT'])delete env[k];
const run=(tool,args,input)=>execFileSync(tool,args,{cwd:root,env,input,maxBuffer:256*1024*1024});
run('zip',['-q','-X',archive,'-@'],files.join('\n')+'\n');
const listing=run('unzip',['-Z1',archive]).toString().trimEnd().split('\n');
if(listing.length!==files.length||listing.some((name,i)=>name!==files[i]))throw Error('ZIPの収録ファイルが一致しません');
const expanded=createHash('sha256');
const child=spawn('unzip',['-p',archive],{env,stdio:['ignore','pipe','inherit']});
const completed=new Promise((resolve,reject)=>child.once('close',resolve).once('error',reject));
child.stdout.on('data',chunk=>expanded.update(chunk));
if(await completed!==0||expanded.digest('hex')!==content.digest('hex'))
  throw Error('ZIPの展開内容が一致しません');
const sha256=createHash('sha256').update(readFileSync(archive)).digest('hex');
const dest=join(stage,'duema-deck-lab-guide.zip');
renameSync(archive,dest);
console.log(JSON.stringify({dest,sha256,files:files.length,cards:cards.length,editions:editions.length}));
