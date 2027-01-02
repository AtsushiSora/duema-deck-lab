import {setup,expire,summarizeHighlights,reports,dashboard,day,webTraffic} from './master-stats.mjs';
import {ensure,validPost} from './daily.mjs';
const origin='https://duema-deck-lab.com';
const project='duema-deck-lab';
const ownerHash='495d4b6b8f6fc92f8d7c07762754dc47f2e660eef1fbb88ed3e9a9144cb1841e';
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Vary':'Authorization, Origin'}});
const deny=(status=403)=>reply({ok:false},status);
const shape=(d,list)=>d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).sort().join('|')===list.split(' ').sort().join('|');
const safe=(s,n,empty=false)=>typeof s==='string'&&s.length<=n&&(empty||!!s.trim())&&!/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(s);
const integer=(n,max=1000000000)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const date=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s);
async function digest(s){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
 return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
}
// Parsed claims are only rejection filters. Firebase must validate the original
// signed token and return the same verified Google identity on every request.
export async function owner(request,db,key,lookup=fetch){
 const token=request.headers.get('authorization')?.match(/^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/)?.[1];
 if(!token||token.length>8192||!key)return false;
 let c;
 try{
  const decode=s=>JSON.parse(atob(s.replaceAll('-','+').replaceAll('_','/')));
  const [h,p]=token.split('.');
  if(decode(h).alg!=='RS256')return false;
  c=decode(p);
 }catch{return false}
 const now=Math.floor(Date.now()/1000);
 if(c?.aud!==project||c.iss!=='https://securetoken.google.com/'+project||!safe(c.sub,128)||
    !integer(c.exp,1e10)||c.exp<=now||!integer(c.iat,1e10)||c.iat>now+30||
    !integer(c.auth_time,1e10)||c.auth_time>now+30||c.firebase?.sign_in_provider!=='google.com'||c.firebase.tenant||
    c.email_verified!==true||!safe(c.email,254)||await digest(c.email.toLowerCase())!==ownerHash)return false;
 const result=await lookup('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(key),{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),redirect:'manual',signal:AbortSignal.timeout(7000)
 });
 if(!result.ok)return false;
 const {users}=await result.json(),u=users?.[0];
 if(users?.length!==1||!u||u.localId!==c.sub||u.disabled||u.emailVerified!==true||u.email?.toLowerCase()!==c.email.toLowerCase()||
    Number(u.validSince||0)>c.auth_time||!u.providerUserInfo?.some(p=>p.providerId==='google.com'&&
     p.email?.toLowerCase()===c.email.toLowerCase()&&p.rawId&&c.firebase.identities?.['google.com']?.includes(p.rawId)))return false;
 await setup(db);
 const uid=await digest(project+':'+u.localId);
 await db.prepare('INSERT OR IGNORE INTO master_owner(singleton,uid) VALUES(1,?)').bind(uid).run();
 return (await db.prepare('SELECT uid FROM master_owner WHERE singleton=1').first())?.uid===uid;
}
async function read(request){
 if(!request.body||Number(request.headers.get('content-length'))>10000)return null;
 const bytes=new Uint8Array(10000);
 let n=0;
 try{
  for await(const chunk of request.body){
   if(n+chunk.length>bytes.length)return null;
   bytes.set(chunk,n);n+=chunk.length;
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
 }catch{return null}
}
function validSetting(k,v){
 if(k==='notice')return shape(v,'type title body')&&['非掲載','お知らせ','メンテナンス','アップデート'].includes(v.type)&&safe(v.title,60,v.type==='非掲載')&&safe(v.body,400,v.type==='非掲載');
 if(k==='members')return shape(v,'at total')&&date(v.at)&&integer(v.total);
 if(k==='sales'||typeof k==='string'&&/^sales:(?!decklab$)[a-zA-Z0-9_-]{1,32}$/.test(k))return shape(v,'since until clicks sales orders rewards')&&date(v.since)&&date(v.until)&&v.since<=v.until&&['clicks','sales','orders','rewards'].every(f=>integer(v[f]));
 if(k==='quota')return shape(v,'at requests reads writes')&&date(v.at)&&['requests','reads','writes'].every(f=>integer(v[f]));
 return false;
}
export async function manage(db,d,env={},topics={}){
 if(shape(d,'action')&&d.action==='access')return reply({ok:true});
 if(shape(d,'action section page')&&d.action==='read'&&typeof d.section==='string'&&Object.hasOwn(reports,d.section)&&integer(d.page,1000)){
  await ensure(db);
  const report=await dashboard(db,d.section,d.page);
  if(d.section==='overview')report.webAnalytics=!!(env.DECKLAB_ANALYTICS_TOKEN&&env.DECKLAB_ANALYTICS_ACCOUNT);
  if(d.section==='overview')for(const row of report.sets[3]){
   if(['entry','directEntry'].includes(row.grouping)&&row.area!=='card'&&Object.hasOwn(topics,row.label))row.title=topics[row.label];
  }
  if(d.section==='popular')for(const row of report.sets[0]){
   if(['recipe','supply'].includes(row.kind)&&Object.hasOwn(topics,row.subject))row.title=topics[row.subject];
  }
  if(['shop','reach'].includes(d.section))for(const row of report.sets[4]||[]){
   if(Object.hasOwn(topics,row.subject))row.title=topics[row.subject];
  }
  return reply(report);
 }
 if(shape(d,'action date')&&d.action==='traffic'&&date(d.date)&&env.DECKLAB_ANALYTICS_TOKEN&&env.DECKLAB_ANALYTICS_ACCOUNT){
  const result=await webTraffic(env,d.date);
  return result?reply(result):deny(400);
 }
 if(shape(d,'action id status previous')&&d.action==='resolve'&&uuid(d.id)&&safe(d.previous,10)&&['未対応','調査中','修正済み'].includes(d.status)){
  const r=await db.prepare('UPDATE master_inbox SET status=? WHERE id=? AND status=?').bind(d.status,d.id,d.previous).run();
  return r.meta.changes===1?reply({ok:true}):deny(409);
 }
 if(shape(d,'action name value revision')&&d.action==='save'&&integer(d.revision)&&validSetting(d.name,d.value)){
  const json=JSON.stringify(d.value);
  const r=await (d.revision===0?db.prepare('INSERT OR IGNORE INTO master_settings VALUES(?,?,1)').bind(d.name,json):
    db.prepare('UPDATE master_settings SET value=?,revision=revision+1 WHERE name=? AND revision=?').bind(json,d.name,d.revision)).run();
  return r.meta.changes===1?reply({ok:true}):deny(409);
 }
 return deny(400);
}
const fixed={
 player:['start'],signup:['google'],
 battle:['cpu','legend','streak','strongest','cup','rank','event','friend','random'],
 streak:['0','1-4','5-9','10-19','20-49','50-99','100'],
 guideExit:['shop','app'],
 buyView:['top','detail','list'],buyClick:['top','detail','list'],
 error:['online','simulation','manual'],
 google:['app','guide'],page:['app','guide','cards','card','decks','products','other']
};
// Only on the analytics endpoint. Do not block crawling or store the user agent.
// The first match wins so a named crawler with WebDriver is counted just once.
const automatedAgents=[
 ['reflection',/Reflectionbot/i],
 ['ai',/GPTBot|ChatGPT-User|OAI-SearchBot|Claude(?:Bot|-User|-SearchBot|-Web)|Anthropic-AI|Bytespider|Perplexity(?:Bot|-User)|Amazonbot|Applebot|CCBot|Google-Extended|Google-CloudVertexBot|GoogleOther|MistralAI-User|meta-external(?:agent|fetcher)|YouBot|cohere-ai|PetalBot/i],
 ['search',/Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|bingbot|BingPreview|msnbot|DuckDuckBot|YandexBot|Baiduspider|Yahoo! Slurp|AhrefsBot|SemrushBot|MJ12bot/i],
 ['preview',/Twitterbot|facebookexternalhit|Discordbot|Slackbot|LinkedInBot|TelegramBot|Line-poker|SkypeUriPreview/i],
 ['browser',/HeadlessChrome|PhantomJS|Lighthouse|Playwright|Puppeteer/i],
 // Require a product version or standalone name for generic *bot matches.
 // Android device names such as CUBOT X30 are not crawler identifiers.
 ['other',/^[\w.-]*bot$|\b[\w.-]*bot\/\d|\b[\w.-]*(?:crawler|spider)(?=[\s\/;),]|$)/i]
];
export function automationType(request,automated){
 const ua=request.headers.get('user-agent')||'';
 for(const [type,pattern] of automatedAgents)if(pattern.test(ua))return type;
 if(request.cf?.botManagement?.verifiedBot===true)return 'other';
 return automated===true?'browser':null;
}
async function record(db,d,topics,request){
 const {kind,subject}=d;
 const add=(k,s)=>db.prepare(`INSERT INTO master_counts VALUES(${day},?,?,1) ON CONFLICT(day,kind,subject) DO UPDATE SET n=n+1`).bind(k,s);
 const bot=automationType(request,d.automated);
 // Legacy clients also POST card, search and shop events independently of the page.
 if(bot&&kind!=='page')return reply({ok:true});
 if(kind==='interaction'){
  if(!shape(d,'kind subject')||subject!=='active')return deny(400);
  await add('interaction','active').run();
  return reply({ok:true});
 }
 const cardId=value=>typeof value==='string'&&/^[a-z0-9_-]{1,64}$/i.test(value);
 if(kind==='milestone'){
  if(!shape(d,'kind subject')||!['registration','finish'].includes(subject))return deny(400);
  await add(kind,subject).run();
  return reply({ok:true});
 }
 if(kind==='debut'){
  if(!shape(d,'kind subject')||subject!=='start')return deny(400);
  await add('debut','start').run();
  return reply({ok:true});
 }
 if(kind==='xStart'){
  if(!shape(d,'kind subject')||!subject||!(subject==='untagged'||validPost(subject)))return deny(400);
  await add('xStart',subject).run();
  return reply({ok:true});
 }
 if(kind==='page'){
  if(!fixed.page.includes(subject)||!['google','bing','direct','internal','other','x'].includes(d.source)||
   Object.keys(d).some(k=>!['kind','subject','source','first','firstSource','post','visitor','funnel','guide','topic','card','followup','automated','interactive'].includes(k))||
   ('interactive' in d&&d.interactive!==true)||
   ('automated' in d&&typeof d.automated!=='boolean')||
   ('guide' in d&&(subject==='app'||d.guide!==true))||
   ('followup' in d&&!(d.followup==='first'?d.funnel===true:['d1','d7'].includes(d.followup)&&d.visitor==='returning'))||
   ('card' in d&&(!d.guide||subject!=='card'||!cardId(d.card)))||
   ('topic' in d&&(!d.guide||!safe(d.topic,64)||!Object.hasOwn(topics,d.topic)||
     subject!==(d.topic.startsWith('guides-')?'products':'decks')))||
   ('funnel' in d&&(d.funnel!==true||d.visitor!=='new'))||
   ('visitor' in d&&(!d.first||!['new','returning'].includes(d.visitor)))||
   ('first' in d&&d.first!==true)||('firstSource' in d&&(d.firstSource!==true||d.source==='internal'))||
   ('post' in d&&(d.source!=='x'||!d.post||!validPost(d.post))))return deny(400);
  // A first view can be a restored tab or an internal navigation across midnight.
  // Count that day's entry without attributing it to an external referrer.
  const source=d.first&&d.source==='internal'?'continued':d.source;
  const channel=source==='direct'?'D':source==='internal'?'I':'O';
  if(bot){
   // One page signal only. Internal page views never inflate the visit total.
   await add('botPage',channel+bot).run();
   return reply({ok:true});
  }
  // Keep a separate baseline across the switch, even for older open tabs.
  const writes=[add('page',subject),add('source',source),
   add('screened',(d.first?'first':'seen')+(d.interactive?'New':''))];
  // Retain the legacy flow layout for historical reports. Never store the UA or URL.
  if('automated' in d){
   const detail=channel==='I'?'':d.card||d.topic||'';
   const suffix=channel+'0'+subject+':'+detail;
   writes.push(db.prepare(`INSERT INTO master_counts VALUES(${day},'flow',strftime('%H','now','+9 hours')||?,1)
    ON CONFLICT(day,kind,subject) DO UPDATE SET n=n+1`).bind(suffix));
  }
  if(d.followup)writes.push(add('followup',d.followup));
  if(d.card||d.topic){
   const id=d.card||d.topic;
   writes.push(add('entryView',id));
   if(['google','bing'].includes(d.source))writes.push(add('searchEntry',id));
  }
  if(d.guide)writes.push(add('guideView',subject));
  if(d.topic)writes.push(add(subject==='products'?'supply':'recipe',d.topic));
  if(d.first)writes.push(add('unique',d.funnel?'entrant':d.visitor??'site'));
  if(d.firstSource)writes.push(add('audience',d.source));
  if(d.source==='google')writes.push(add('google',subject==='app'?'app':'guide'));
  if(d.source==='x'){
   writes.push(add('xVisit',d.post||'untagged'));
   if(d.firstSource)writes.push(add('xUser',d.post||'untagged'));
  }
  await db.batch(writes);
  return reply({ok:true});
 }
 if(kind==='guideExit'&&(shape(d,'kind subject area')||shape(d,'kind subject area context'))){
  if(!fixed.guideExit.includes(subject)||!fixed.page.includes(d.area)||d.area==='app')return deny(400);
  const writes=[add(kind,subject),add(subject==='shop'?'shopFrom':'appFrom',d.area)];
  if('context' in d){
   if(d.area==='card'?!cardId(d.context):!safe(d.context,64)||!Object.hasOwn(topics,d.context)||
       d.area!==(d.context.startsWith('guides-')?'products':'decks'))return deny(400);
   if(subject==='shop')writes.push(add('entryShop',d.context));
  }
  await db.batch(writes);
  return reply({ok:true});
 }
 if(!shape(d,'kind subject')||!safe(kind,12)||!safe(subject,64)||
   !(Object.hasOwn(fixed,kind)?fixed[kind].includes(subject):['card','search','item','deck','victory','loss'].includes(kind)&&/^[a-z0-9_-]{1,64}$/i.test(subject)))return deny(400);
 await add(kind,subject).run();
 return reply({ok:true});
}
async function contact(db,d){
 if(!shape(d,'category card detail')||!['カード不具合','対戦エラー','お問い合わせ'].includes(d.category)||
  !safe(d.card,160,d.category!=='カード不具合')||!safe(d.detail,1200))return deny(400);
 const r=await db.prepare(`INSERT INTO master_inbox SELECT ?,datetime('now'),?,?,?,'未対応'
  WHERE (SELECT count(*) FROM master_inbox WHERE created>=datetime('now','-1 day'))<200`)
  .bind(crypto.randomUUID(),d.category,d.card.trim(),d.detail.trim()).run();
 return r.meta.changes?reply({ok:true}):deny(429);
}
export const endpoints=['/api/highlights','/api/master','/api/notice','/api/insights','/api/inbox'];
export function withMaster(site,key,topics={},publications={}){
 return {...site,async scheduled(event,env,ctx){
  if(event.cron==='10 15 * * *'&&env.ACTIVITY)ctx.waitUntil(expire(env.ACTIVITY).then(()=>summarizeHighlights(env,publications)));
  return site.scheduled?.(event,env,ctx);
 },async fetch(request,env,ctx){
  const {pathname:path,origin:host}=new URL(request.url);
  // Older tabs must not write browser-level activity after the switch.
  if(path==='/api/activity')return deny(410);
  if(!endpoints.includes(path))return site.fetch(request,env,ctx);
  const db=env.ACTIVITY;
  if(!db||host!==origin)return deny();
  try{
   if(path==='/api/highlights'){
    if(request.method!=='GET')return deny(405);
    await setup(db);
    const row=await db.prepare(`SELECT value FROM master_settings WHERE name='publicPicks'
     AND json_extract(value,'$.until')=date(${day},'-1 day')`).first();
    return Response.json(row?JSON.parse(row.value):null,{headers:{'Cache-Control':'public, max-age=900','X-Content-Type-Options':'nosniff'}});
   }
   if(path==='/api/notice'&&request.method==='GET'){
    await setup(db);
    const row=await db.prepare("SELECT value FROM master_settings WHERE name='notice'").first();
    const v=row&&JSON.parse(row.value);
    return reply(validSetting('notice',v)&&v.type!=='非掲載'?{type:v.type,title:v.title,body:v.body}:null);
   }
   if(request.method!=='POST'||request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return deny();
   if(path==='/api/insights'&&(request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1'))return deny();
   if(!env.LAB_LIMIT||!(await env.LAB_LIMIT.limit({key:path+':'+(request.headers.get('cf-connecting-ip')||'unknown')})).success)return deny(429);
   if(path==='/api/master'&&!await owner(request,db,key))return deny();
   const d=await read(request);
   if(!d||typeof d!=='object'||Array.isArray(d))return deny(400);
   if(path==='/api/master')return await manage(db,d,env,topics);
   await setup(db);
   return await (path==='/api/inbox'?contact(db,d):record(db,d,topics,request));
  }catch{return deny(503)}
 }};
}
