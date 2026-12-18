// Local, append-only staging for the original image snippets. No network calls to shops.
import http from 'node:http';
import {existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {destinations,validateAd} from './ads.mjs';
import {escapeHTML as e} from './assets/shared.js';
const path=new URL('images.private.json',import.meta.url);
const temp=new URL('images.tmp.private.json',import.meta.url);
const host='127.0.0.1:4175';
const server=http.createServer(async(req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; form-action 'self'");
  if(req.headers.host!==host||req.url!=='/')return res.writeHead(404).end();
  try{
    let entries=[];
    if(req.method==='POST'){
      if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/x-www-form-urlencoded')return res.writeHead(403).end();
      let body='';
      req.setEncoding('utf8');
      for await(const part of req){body+=part;if(body.length>190000)throw Error('入力が長すぎます')}
      entries=JSON.parse(new URLSearchParams(body).get('items'));
    }
    const rows=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):[];
    for(const {productUrl,name,source} of entries){
      const id=[...destinations].find(([,url])=>url===productUrl)?.[0];
      if(!id||validateAd({id,source,productUrl})!=='image'||!name||rows.some(r=>r.id===id))throw Error('確認が必要 '+id);
      rows.push({id,productUrl,source,name});
    }
    if(entries.length){
      writeFileSync(temp,JSON.stringify(rows,null,2)+'\n',{mode:0o600});
      renameSync(temp,path);
    }
    const next=[...destinations].filter(([id])=>!rows.some(r=>r.id===id));
    res.end(`<!doctype html><html lang="ja"><meta charset="utf-8"><title>楽天画像の準備</title><h1>保存済み ${rows.length} 件</h1><form method="post"><label>発行原文 JSON<textarea name="items" rows="3" cols="70"></textarea></label><button>原文を保存</button></form><h2>未取得</h2><ol>${next.map(([id,url])=>'<li>'+e(id)+' '+e(url)+'</li>').join('')}</ol></html>`);
  }catch(err){res.writeHead(400).end('入力を確認してください '+e(err.message.slice(0,90)))}
});
server.listen(4175,'127.0.0.1',()=>console.log('http://'+host));
