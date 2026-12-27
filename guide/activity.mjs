// Reports run privately in D1. No public read endpoint.
const uuid=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/;
const modes=['cpu','legend','streak','strongest','cup','rank','event','friend','random'];
export function withActivity(site){
 return {...site,async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname!=='/api/activity')return site.fetch(request,env,ctx);
  const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if(!env.ACTIVITY||request.method!=='POST'||url.origin!=='https://duema-deck-lab.com'||
    request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json'||
    request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1')return reply(403);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>240)return reply(413);
  const data=await request.json().catch(()=>null);
  if(!data||Object.keys(data).length!==4||!Object.values(data).every(v=>typeof v==='string'))return reply(400);
  const {browser,audience,game,mode}=data;
  if(!uuid.test(browser)||!['guest','member'].includes(audience)||
      !(mode==='visit'?game===audience:modes.includes(mode)&&uuid.test(game)))return reply(400);
  try{
   await env.ACTIVITY.batch([
    env.ACTIVITY.prepare("DELETE FROM activity WHERE day < date('now','+9 hours','-59 days')"),
    env.ACTIVITY.prepare("INSERT OR IGNORE INTO activity VALUES(date('now','+9 hours'),?,?,?,?)").bind(browser,audience,mode,game)
   ]);
   return reply(204);
  }catch{return reply(503)}
 }};
}
