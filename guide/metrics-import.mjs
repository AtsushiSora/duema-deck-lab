/** Local, aggregate-only import. No raw logs, customer data, or online requests. */
import {readFileSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {origin} from './layout.mjs';
import {builtPages,report} from './metrics.mjs';

// Aggregate fields never need embedded line breaks. Reject malformed quoting
// and avoid copying the input line (which may be private) to error output.
function cells(line){
  const parts=[];
  const field=/(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
  do{
    const match=field.exec(line);
    if(!match)throw Error('CSVの引用符を確認してください');
    parts.push((match[1]?.replaceAll('""','"')??match[2]).trim());
    if(!match[3])return parts;
  }while(field.lastIndex<=line.length);
}
const formats={
  search:['path,clicks,impressions','path,clicks,impressions,position','Top pages,Clicks,Impressions,CTR,Position','上位のページ,クリック数,表示回数,CTR,掲載順位'],
  views:['path,views'],
  rakuten:['id,clicks','id,clicks,orders,confirmedYen']
};
function parse(source,type){
  const lines=source.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
  const header=cells(lines.shift());
  if(!formats[type].some(f=>f.split(',').length===header.length&&f===header.join(',')))throw Error('CSVの列が指定形式と異なります');
  return lines.map(line=>{
    const row=cells(line);
    if(row.length!==header.length)throw Error('CSVの列数が一致しません');
    return row;
  });
}
function integer(value){
  if(value===''||value===undefined)return null;
  if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value))throw Error('集計値は0以上の整数か空欄にしてください');
  const n=Number(value.replaceAll(',',''));
  if(!Number.isSafeInteger(n))throw Error('集計値が大きすぎます');
  return n;
}
function pageStats(type,row){
  if(type==='views')return {views:integer(row[1])};
  if(row.length===5&&row[3]&&(!/^\d+(?:\.\d+)?%$/.test(row[3])||parseFloat(row[3])>100))throw Error('CTRの形式を確認してください');
  const position=row.length>=4?row.at(-1):'';
  if(position&&!/^\d+(?:\.\d+)?$/.test(position))throw Error('掲載順位を確認してください');
  // Recompute CTR from counts, never from rounded percentages.
  return {clicks:integer(row[1]),impressions:integer(row[2]),position:position?Number(position):null};
}
function fields(obj,allowed){
  if(!obj||typeof obj!=='object'||Array.isArray(obj)||Object.keys(obj).some(key=>!allowed.includes(key)))throw Error('集計に不要な項目が含まれています');
}
export function importMetrics(config,known,read){
  fields(config,['month','asOf','search','views','rakuten','cloudflare','searchConsole']);
  const {month,asOf,searchConsole,cloudflare}=config;
  if(searchConsole!==undefined)fields(searchConsole,['date','from','impressions','clicks','position']);
  if(cloudflare!==undefined)fields(cloudflare,['date','visitors24h','requests24h']);
  const pages=new Map(),periods={},skipped={};
  const rakuten={clicks:null,orders:null,confirmedYen:null};
  for(const type of Object.keys(formats)){
    const src=config[type];
    if(src===undefined)continue;
    const keys=['file','from','to'];
    const totals=['clicks','orders','confirmedYen','provisionalYen'];
    fields(src,type==='rakuten'?[...keys,'scope',...totals]:type==='views'?[...keys,'total']:keys);
    periods[type]={from:src.from,to:src.to};
    if(type==='rakuten'){
      if(!['site','account','decklab'].includes(src.scope))throw Error('楽天の集計範囲を指定してください');
      rakuten.scope=src.scope;
      for(const key of totals)rakuten[key]=src[key]??null;
      if(src.file===undefined)continue;
    }
    if(type==='views'&&src.total!=null&&src.file===undefined)continue;
    if(typeof src.file!=='string'||!/^[-a-zA-Z0-9_]+\.csv$/.test(src.file))throw Error('同じフォルダ内の集計CSVを指定してください');
    const rows=parse(read(src.file),type);
    if(type==='rakuten'){
      rakuten.products=rows.map(([id,c,o,y])=>({id,clicks:integer(c),orders:integer(o),confirmedYen:integer(y)}));
      continue;
    }
    skipped[type]=0;
    const seen=new Set();
    for(const row of rows){
      // Exact canonical URLs only. Never normalize / to /guide/ or strip queries.
      const path=row[0].startsWith(origin+'/')?row[0].slice(origin.length):row[0];
      if(path==='/'||!known.has(path)){skipped[type]++;continue;}
      if(seen.has(path))throw Error('同じCSVに同一ページが複数あります');
      seen.add(path);
      const page=pages.get(path)??{path,views:null,clicks:null,impressions:null};
      pages.set(path,Object.assign(page,pageStats(type,row)));
    }
  }
  if(!Object.keys(periods).length)throw Error('対象の集計を指定してください');
  const data={month,asOf,periods,searchConsole,cloudflare,pages:[...pages.values()],rakuten};
  if(config.views?.total!=null)data.guideViews=config.views.total;
  report(data,known);
  return {data,skipped};
}
export function saveMetrics(name,data,dir=dirname(fileURLToPath(import.meta.url))){
  if(typeof name!=='string'||!/^metrics-[-a-zA-Z0-9_]+\.private\.json$/.test(name))throw Error('出力名は metrics-対象月.private.json の形式で指定してください');
  writeFileSync(join(dir,name),JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [config,name]=process.argv.slice(2);
  if(!config||!name)throw Error('設定ファイルと保存名を指定してください');
  const {data,skipped}=importMetrics(JSON.parse(readFileSync(config,'utf8')),builtPages(),file=>readFileSync(join(dirname(config),file),'utf8'));
  saveMetrics(name,data);
  console.log('保存済み '+data.pages.length+'ページ。対象外の検索行 '+(skipped.search??0)+'件、閲覧行 '+(skipped.views??0)+'件。');
}
