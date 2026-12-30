import {dailyCron,dailyReport,validPost,recordJourney} from './daily.mjs';
// Reports run privately in D1. No public read endpoint.
const uuid=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/;
const screens=['home','duel','endurance','offline','records','tournament','deck','account','online','online-match','editor','challenge','strongest','beginner','practice','battle','analysis','history','manual','replay'];
const modes=['cpu','legend','streak','strongest','cup','rank','event','friend','random'];
export function withActivity(site){
 return {...site,async scheduled(event,env,ctx){
  if(event.cron===dailyCron)return dailyReport(env.ACTIVITY);
  return site.scheduled?.(event,env,ctx);
 },async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname!=='/api/activity')return site.fetch(request,env,ctx);
  const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if(!env.ACTIVITY||request.method!=='POST'||url.origin!=='https://duema-deck-lab.com'||
    request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json'||
    request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1')return reply(403);
  // A proxy may omit Content-Length. Bound the actual bytes even when it is present.
  const limit=240;
  if(Number(request.headers.get('content-length'))>limit)return reply(413);
  if(!request.body)return reply(400);
  let data;
  try{
   const bytes=new Uint8Array(limit);
   let n=0;
   for await(const chunk of request.body){
    if(n+chunk.byteLength>limit)return reply(413);
    bytes.set(chunk,n);
    n+=chunk.byteLength;
   }
   data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
  }catch{return reply(400)}
  if(data?.post!==undefined){
   const {browser,stage,post}=data;
   if(Object.keys(data).length!==3||typeof browser!=='string'||!uuid.test(browser)||
      !['guide','app','start'].includes(stage)||!validPost(post))return reply(400);
   try{await recordJourney(env.ACTIVITY,data);return reply(204)}catch{return reply(503)}
  }
  if(data?.sample!==undefined){
   const {browser,sample,kind,stage,seconds,rematch}=data;
   const stages=kind==='queue'?['start','paired','cancel']:kind==='match'?['start','disconnect','finish','abort']:[];
   if(Object.keys(data).length!==6||typeof browser!=='string'||!uuid.test(browser)||typeof sample!=='string'||!uuid.test(sample)||
      !stages.includes(stage)||!Number.isInteger(seconds)||seconds<0||seconds>86400||typeof rematch!=='boolean'||
      (kind==='queue'?rematch:seconds!==0))return reply(400);
   try{
    await env.ACTIVITY.batch([
     env.ACTIVITY.prepare("DELETE FROM online_activity WHERE day<date('now','+9 hours','-59 days')"),
     env.ACTIVITY.prepare(`INSERT INTO online_activity VALUES(?,?,?,date('now','+9 hours'),CAST(strftime('%H','now','+9 hours') AS INTEGER),?,?,?,?)
      ON CONFLICT(browser,sample) DO UPDATE SET
       disconnected=max(disconnected,excluded.disconnected),
       stage=CASE WHEN stage IN ('start','disconnect') AND excluded.stage!='start' THEN excluded.stage ELSE stage END,
       seconds=CASE WHEN stage='start' THEN excluded.seconds ELSE seconds END
      WHERE kind=excluded.kind`).bind(browser,sample,kind,stage,seconds,Number(stage==='disconnect'),Number(rematch))
    ]);
    return reply(204);
   }catch{return reply(503)}
  }
  if(!data||Object.keys(data).length!==4||!Object.values(data).every(v=>typeof v==='string'))return reply(400);
  const {browser,audience,game,mode}=data;
  const funnel=game==='funnel'&&['eligible','start','finish','save'].includes(mode);
  const last=game==='last'&&mode.startsWith('last-')&&screens.includes(mode.slice(5));
  const guide=game==='guide'&&audience==='guide'&&['guide-open','guide-arrival'].includes(mode);
  if(!uuid.test(browser)||!guide&&(!['guest','member'].includes(audience)||
      !funnel&&!last&&!(mode==='visit'?game===audience:modes.includes(mode)&&uuid.test(game))))return reply(400);
  try{
   await env.ACTIVITY.batch([
    env.ACTIVITY.prepare("DELETE FROM activity WHERE day < date('now','+9 hours','-59 days')"),
    env.ACTIVITY.prepare(funnel?
     `INSERT INTO activity VALUES(date('now','+9 hours'),?,?,?,?)
      ON CONFLICT(day,browser,game) DO UPDATE SET mode=activity.mode||' '||excluded.mode
      WHERE instr(activity.mode,excluded.mode)=0`:guide?
     "INSERT INTO activity VALUES(date('now','+9 hours'),?,?,?,?) ON CONFLICT(day,browser,game) DO UPDATE SET mode=excluded.mode WHERE excluded.mode='guide-arrival'":last?
     "INSERT INTO activity VALUES(date('now','+9 hours'),?,?,?,?) ON CONFLICT(day,browser,game) DO UPDATE SET mode=excluded.mode, audience=excluded.audience":
     "INSERT OR IGNORE INTO activity VALUES(date('now','+9 hours'),?,?,?,?)").bind(browser,audience,mode,game)
   ]);
   return reply(204);
  }catch{return reply(503)}
 }};
}
