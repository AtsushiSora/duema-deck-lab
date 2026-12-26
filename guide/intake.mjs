// Local staging for the original image snippets. No network calls to shops.
import http from 'node:http';
import {existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {applyOriginals} from './measurement.mjs';
import {measurementQueue,checklistItem} from './measurement-queue.mjs';
import {loadPriorities,prioritize} from './measurement-priority.mjs';
import {destinations,validateNewAd} from './ads.mjs';
import {escapeHTML as e} from './assets/shared.js';
const staging=process.argv.includes('--candidates');
const measure=process.argv.includes('--measurement');
if(staging&&measure)throw Error('候補と計測IDの取り込みは分けてください');
const priority=measure?loadPriorities():null;
const port=measure?4197:staging?4189:4175;
const inventory=staging?'candidates':'images';
const allowed=staging?new Map(Object.entries(JSON.parse(readFileSync(new URL('product-candidates.json',import.meta.url))))):destinations;
const names=new Map();
if(staging)for(const card of JSON.parse(readFileSync(new URL('public/cards.json',import.meta.url))))
  for(const id of [card.id,...card.prints])names.set(id,card.name);
const path=new URL(inventory+'.private.json',import.meta.url);
const temp=new URL(inventory+'.tmp.private.json',import.meta.url);
const host='127.0.0.1:'+port;
const holdFile=new URL('measurement-holds.private.json',import.meta.url);
const readHolds=()=>existsSync(holdFile)?JSON.parse(readFileSync(holdFile,'utf8')):[];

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
      if(!Array.isArray(entries)||!entries.length)throw Error('入力なし');
    }
    const original=existsSync(path)?readFileSync(path,'utf8'):'[]';
    let rows=JSON.parse(original);
    if(measure&&entries.length)rows=applyOriginals(rows,entries);
    const saved=new Set(rows.map(row=>row.id));
    if(!measure)for(const {productUrl,name,source} of entries){
      const id=[...allowed].find(([,url])=>url===productUrl)?.[0];
      if(!id||(staging&&names.get(id)!==name)||typeof name!=='string'||!name.trim()||saved.has(id))throw Error('確認が必要 '+id);
      validateNewAd({id,source,productUrl},allowed);
      saved.add(id);
      rows.push({id,productUrl,source,name});
    }
    if(entries.length){
      if(measure&&original!==readFileSync(path,'utf8'))throw Error('取り込み中に元データが更新されました');
      writeFileSync(temp,JSON.stringify(rows,null,2)+'\n',{mode:0o600,flag:'wx'});
      renameSync(temp,path);
      // Reload the inventory with GET. Refreshing the page must never resubmit the batch.
      return res.writeHead(303,{Location:'/'}).end();
    }
    if(measure){
      const {ready,held,counts,labels,totals,period,rowInfo}=prioritize(measurementQueue(rows,readHolds()),priority);
      const breakdown=labels.map((label,i)=>e(label)+' '+totals[i]+'件').join(' ／ ');
      const items=ready.slice(0,100).map(r=>({...checklistItem(r),group:labels[rowInfo(r).tier]})).map(({id,productUrl,photo,editor,group})=>
        '<li><b>'+e(group)+'</b> <a target="_blank" rel="noopener noreferrer" href="'+e(editor)+'">'+e(id)+'</a> '+e(productUrl)+'<br><small>'+e(photo)+'</small></li>').join('');
      const heldItems=held.map(r=>'<li>'+e(r.id)+' '+e(r.productUrl)+' '+e(r.reason)+'</li>').join('');
      return res.end(`<!doctype html><html lang="ja"><meta charset="utf-8"><title>楽天の計測ID</title>
        <h1>decklab 設定済み ${counts.tracked} / ${counts.active} 件</h1>
        <form method="post"><label>楽天発行原文（HTML文字列のJSON配列）<textarea name="items" rows="5" cols="70"></textarea></label><button>照合して保存</button></form>
        <p>収録番号を開き、楽天のリンク作成画面で同じ写真、画像のみ、240 × 240、計測ID「decklab」を選びます。</p>
        <h2>未設定 ${counts.pending} 件（未処理 ${ready.length} 件、保留 ${held.length} 件）</h2>
        <p>${breakdown}</p><p>カード別閲覧数　${period?e(period):'未取得'}</p>
        <ol id="ready">${items}</ol><details><summary>保留中</summary><ul>${heldItems}</ul></details></html>`);
    }
    const next=[...allowed].filter(([id])=>!saved.has(id));
    res.end(`<!doctype html><html lang="ja"><meta charset="utf-8"><title>楽天画像の準備</title><h1>${staging?'候補（未掲載）':'確認済み'} 保存済み ${rows.length} 件</h1><p>楽天のリンク作成画面で「画像のみ」「240 × 240」、計測ID「decklab」を選んでください。IDのない新規素材は保存できません。</p><form method="post"><label>発行原文 JSON<textarea name="items" rows="3" cols="70"></textarea></label><button>原文を保存</button></form><h2>未取得</h2><ol>${next.map(([id,url])=>'<li>'+e(id)+' '+e(url)+(staging?' '+e(names.get(id)||'未登録'):'')+'</li>').join('')}</ol></html>`);
  }catch{res.writeHead(400).end('保存できませんでした。楽天で計測ID「decklab」を選び、画像のみ・240 × 240の発行原文、収録版、重複を確認してください。')}
});
server.listen(port,'127.0.0.1',()=>console.log('http://'+host));
