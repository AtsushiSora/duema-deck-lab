// Private reports. Only aggregated values are returned for usage.
export const day="date('now','+9 hours')";
export const since=n=>`date(${day},'-${n-1} days')`;
const ready=new WeakSet();
export async function setup(db){
 if(ready.has(db))return;
 const sql=[
 'CREATE TABLE IF NOT EXISTS master_owner(singleton INTEGER PRIMARY KEY CHECK(singleton=1), uid TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS master_settings(name TEXT PRIMARY KEY,value TEXT NOT NULL,revision INTEGER NOT NULL) WITHOUT ROWID',
 'CREATE TABLE IF NOT EXISTS master_inbox(id TEXT PRIMARY KEY,created TEXT NOT NULL,category TEXT NOT NULL,card TEXT NOT NULL,detail TEXT NOT NULL,status TEXT NOT NULL) WITHOUT ROWID',
 'CREATE INDEX IF NOT EXISTS inbox_created ON master_inbox(created)',
 'CREATE TABLE IF NOT EXISTS master_pulse(browser TEXT PRIMARY KEY,stamp INTEGER NOT NULL) WITHOUT ROWID',
 'CREATE TABLE IF NOT EXISTS master_counts(day TEXT,kind TEXT,subject TEXT,n INTEGER NOT NULL,PRIMARY KEY(day,kind,subject)) WITHOUT ROWID'
 ];
 await db.batch(sql.map(s=>db.prepare(s)));
 ready.add(db);
}
export async function expire(db){
 await setup(db);
 await db.batch([
  `DELETE FROM master_counts WHERE day<${since(60)}`,
  "DELETE FROM master_pulse WHERE stamp < unixepoch()-300",
  "DELETE FROM master_inbox WHERE created < datetime('now','-90 days')"
 ].map(s=>db.prepare(s)));
}
const dailyTraffic=`WITH totals AS (
    SELECT day,
     sum(n) FILTER(WHERE kind='unique') AS uniqueTotal,
     sum(n) FILTER(WHERE kind='screened') AS screenedViews,
     sum(n) FILTER(WHERE kind='screened' AND subject IN ('first','firstNew')) AS screenedFirst,
     sum(n) FILTER(WHERE kind='screened' AND subject IN ('firstNew','seenNew')) AS interactiveViews,
     sum(n) FILTER(WHERE kind='interaction') AS interactions,
     sum(n) FILTER(WHERE kind='botPage') AS botViews,
     sum(n) FILTER(WHERE kind='botPage' AND substr(subject,1,1)!='I') AS botVisits,
     sum(n) FILTER(WHERE kind='unique' AND subject IN ('new','entrant')) AS firstCount,
     sum(n) FILTER(WHERE kind='unique' AND subject='entrant') AS entrants,
     sum(n) FILTER(WHERE kind='debut') AS firstPlays,
     sum(n) FILTER(WHERE kind='followup' AND subject='first') AS cohort,
     sum(n) FILTER(WHERE kind='followup' AND subject='d1') AS dayOne,
     sum(n) FILTER(WHERE kind='followup' AND subject='d7') AS daySeven,
     sum(n) FILTER(WHERE kind='milestone' AND subject='finish') AS finishes,
     sum(n) FILTER(WHERE kind='milestone' AND subject='registration') AS registrations,
     sum(n) FILTER(WHERE kind='unique' AND subject='returning') AS repeatCount,
     sum(n) FILTER(WHERE kind='unique' AND subject='site') AS legacyCount,
     sum(n) FILTER(WHERE kind='source' AND subject='continued') AS continued,
     sum(n) FILTER(WHERE kind='audience') AS known,
     sum(n) FILTER(WHERE kind='audience' AND subject='x') AS xUsers,
     sum(n) FILTER(WHERE kind='audience' AND subject='google') AS googleUsers,
     sum(n) FILTER(WHERE kind='audience' AND subject='bing') AS bingUsers,
     sum(n) FILTER(WHERE kind='audience' AND subject='direct') AS directUsers,
     sum(n) FILTER(WHERE kind='audience' AND subject='other') AS otherUsers,
     sum(n) FILTER(WHERE kind='source' AND subject='x') AS xVisits,
     sum(n) FILTER(WHERE kind='xStart') AS starts,
     sum(n) FILTER(WHERE kind='page') AS views,
     sum(n) FILTER(WHERE kind='source') AS classified,
     sum(n) FILTER(WHERE kind='google') AS google,
     sum(CASE WHEN kind='source' AND subject!='internal' THEN n ELSE 0 END) AS visits,
     sum(CASE WHEN kind='source' AND subject='bing' THEN n ELSE 0 END) AS bing,
     sum(CASE WHEN kind='source' AND subject='direct' THEN n ELSE 0 END) AS direct
    FROM master_counts WHERE day BETWEEN ${since(60)} AND ${day} AND kind IN ('page','source','google','unique','audience','xStart','debut','followup','milestone','screened','botPage','interaction') GROUP BY day
   ), daily AS (
    SELECT *,
     CASE WHEN screenedViews IS NOT NULL OR botViews IS NOT NULL THEN coalesce(screenedFirst,0) END AS screenedUsers,
     CASE WHEN screenedViews IS NOT NULL OR botViews IS NOT NULL THEN coalesce(botVisits,0) END AS excludedVisits,
     CASE WHEN interactiveViews IS NOT NULL OR interactions IS NOT NULL THEN coalesce(interactions,0) END AS activeUsers,
     CASE WHEN botViews>0 AND views IS NULL THEN 0 ELSE uniqueTotal END AS uniques
    FROM totals WHERE views IS NOT NULL OR botViews IS NOT NULL OR uniqueTotal IS NOT NULL OR interactions IS NOT NULL
   ) SELECT day,uniques,screenedUsers,screenedViews,activeUsers,interactiveViews,excludedVisits,botViews,
    CASE WHEN botViews>0 THEN coalesce(views,0) ELSE views END AS views,classified,entrants,cohort,dayOne,daySeven,finishes,registrations,
    CASE WHEN entrants IS NOT NULL THEN coalesce(firstPlays,0) ELSE firstPlays END AS firstPlays,
    CASE WHEN firstCount IS NOT NULL OR repeatCount IS NOT NULL THEN coalesce(firstCount,0) END AS newUsers,
    CASE WHEN firstCount IS NOT NULL OR repeatCount IS NOT NULL THEN coalesce(repeatCount,0) END AS returningUsers,
    CASE WHEN uniques IS NOT NULL THEN coalesce(legacyCount,0) END AS unclassifiedUsers,
    CASE WHEN classified=views THEN coalesce(continued,0) END AS continued,
    CASE WHEN known>0 THEN coalesce(xUsers,0) END AS xUsers,
    CASE WHEN known>0 THEN coalesce(googleUsers,0) END AS googleUsers,
    CASE WHEN known>0 THEN coalesce(bingUsers,0) END AS bingUsers,
    CASE WHEN known>0 THEN coalesce(directUsers,0) END AS directUsers,
    CASE WHEN known>0 THEN coalesce(otherUsers,0) END AS otherUsers,
    CASE WHEN known>0 THEN coalesce(xVisits,0) ELSE xVisits END AS xVisits,
    CASE WHEN known>0 THEN coalesce(starts,0) END AS starts,
    CASE WHEN classified=views THEN coalesce(google,0) ELSE google END AS google,
    CASE WHEN classified=views OR (views IS NULL AND botViews>0) THEN visits END AS visits,
    CASE WHEN classified=views THEN bing END AS bing,
    CASE WHEN classified=views THEN direct END AS direct
   FROM daily ORDER BY day`;
// flow keys: JST hour, direct/internal/other, automation signal, area and optional public ID.
// Return bounded daily totals. Never expose individual visits or a time-by-card trail.
// D1 allows five compound SELECT terms. Emit both rankings from a single term.
const dailyFlow=`WITH rankings(grouping) AS (VALUES ('entry'),('directEntry')), flow AS (
 SELECT day,substr(subject,1,2) AS hour,substr(subject,3,1) AS channel,
  substr(subject,4,1) AS flag,substr(subject,5,instr(subject,':')-5) AS area,
  substr(subject,instr(subject,':')+1) AS label,n
 FROM master_counts WHERE day BETWEEN ${since(60)} AND ${day} AND kind='flow'
), ranked AS (
 SELECT day,area,label,sum(n) AS visits,sum(iif(channel='D',n,0)) AS direct,
  row_number() OVER(PARTITION BY day ORDER BY sum(n) DESC,area,label) AS pos,
  sum(iif(channel='D' AND flag='1',n,0)) AS flaggedDirect,
  row_number() OVER(PARTITION BY day ORDER BY sum(iif(channel='D',n,0)) DESC,sum(n) DESC,area,label) AS directPos
 FROM flow WHERE channel!='I' AND label!='' GROUP BY day,area,label
)
SELECT day,'hour' AS grouping,hour AS label,'' AS area,sum(n) AS views,
 sum(iif(channel!='I',n,0)) AS visits,sum(iif(channel='D',n,0)) AS direct,
 sum(iif(channel!='I' AND flag='1',n,0)) AS flagged,
 sum(iif(channel='D' AND flag='1',n,0)) AS flaggedDirect
 FROM flow GROUP BY day,hour
UNION ALL SELECT day,'bot',substr(subject,2),'',sum(n),
 sum(iif(substr(subject,1,1)!='I',n,0)),sum(iif(substr(subject,1,1)='D',n,0)),NULL,NULL
 FROM master_counts WHERE day BETWEEN ${since(60)} AND ${day} AND kind='botPage'
 GROUP BY day,substr(subject,2)
UNION ALL SELECT day,'area','',area,sum(n),sum(iif(channel!='I',n,0)),sum(iif(channel='D',n,0)),NULL,NULL
 FROM flow GROUP BY day,area
UNION ALL SELECT day,grouping,label,area,NULL,visits,direct,NULL,iif(grouping='directEntry',flaggedDirect,NULL)
 FROM ranked CROSS JOIN rankings
 WHERE (grouping='entry' AND pos<=5) OR (grouping='directEntry' AND directPos<=5 AND direct>0)
UNION ALL SELECT day,kind,iif(kind='page',subject,''),'',sum(n),NULL,NULL,NULL,NULL
 FROM master_counts WHERE day BETWEEN ${since(60)} AND ${day} AND kind IN ('page','battle','player','signup')
 GROUP BY day,kind,iif(kind='page',subject,'')`;
export const reports={
 overview:[
  `SELECT ${day} AS day`,
  // Legacy page and Google counts don't establish visits or the other sources.
  dailyTraffic,
  `SELECT subject AS mode,sum(n) AS n FROM master_counts WHERE kind='battle'
   AND day>=${since(8)} AND day<${day} GROUP BY subject ORDER BY n DESC,subject LIMIT 3`,
  dailyFlow
 ],
 battles:[
  `SELECT subject AS mode,sum(n) AS n,sum(CASE WHEN day=${day} THEN n ELSE 0 END) AS today
   FROM master_counts WHERE kind='battle' AND day>=${since(7)} GROUP BY subject ORDER BY n DESC`
 ],
 popular:[
  `WITH tally AS (SELECT kind,subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind IN ('card','search','deck','streak','recipe','supply') GROUP BY kind,subject)
   SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY kind ORDER BY n DESC,subject) AS pos FROM tally) WHERE pos<=10 ORDER BY kind,pos`,
  `SELECT subject,sum(CASE WHEN kind='victory' THEN n ELSE 0 END) AS wins,sum(n) AS games FROM master_counts
    WHERE day>=${since(7)} AND kind IN ('victory','loss') GROUP BY subject ORDER BY games DESC LIMIT 100`
 ],
 reach:[
  `SELECT kind,subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind IN ('page','source')
   GROUP BY kind,subject ORDER BY n DESC`,
  `SELECT ${day} AS day`,
  dailyTraffic,
  `SELECT day,subject,
    sum(CASE WHEN kind='xVisit' THEN n ELSE 0 END) AS visits,
    sum(CASE WHEN kind='xUser' THEN n ELSE 0 END) AS users,
    sum(CASE WHEN kind='xStart' THEN n ELSE 0 END) AS starts
   FROM master_counts WHERE day BETWEEN ${since(60)} AND ${day} AND kind IN ('xVisit','xUser','xStart')
   GROUP BY day,subject ORDER BY day DESC,visits DESC,subject LIMIT 1501`,
  `SELECT subject,sum(n) AS n FROM master_counts WHERE day BETWEEN ${since(7)} AND ${day} AND kind='searchEntry'
   GROUP BY subject ORDER BY n DESC,subject LIMIT 10`
 ],
 shop:[
  `SELECT subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind='item' GROUP BY subject ORDER BY n DESC LIMIT 20`,
  `SELECT sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind='item'`,
  `SELECT sum(n) FILTER(WHERE kind='guideView') AS views,
    sum(n) FILTER(WHERE kind='guideExit' AND subject='shop') AS shop,
    sum(n) FILTER(WHERE kind='guideExit' AND subject='app') AS app
   FROM master_counts WHERE day>=${since(7)} AND kind IN ('guideView','guideExit')`,
  `SELECT subject,sum(n) FILTER(WHERE kind='guideView') AS views,
    coalesce(sum(n) FILTER(WHERE kind='shopFrom'),0) AS clicks,
    coalesce(sum(n) FILTER(WHERE kind='appFrom'),0) AS games
   FROM master_counts WHERE day>=${since(7)} AND kind IN ('guideView','shopFrom','appFrom')
   GROUP BY subject HAVING views>0 ORDER BY clicks DESC,views DESC,subject`,
  `WITH summary AS (SELECT subject,sum(n) FILTER(WHERE kind='entryView') AS views,
     coalesce(sum(n) FILTER(WHERE kind='entryShop'),0) AS clicks
    FROM master_counts WHERE day BETWEEN ${since(7)} AND ${day} AND kind IN ('entryView','entryShop')
    GROUP BY subject HAVING views>0),
   ranked AS (SELECT *,row_number() OVER(PARTITION BY subject LIKE 'decks-%' OR subject LIKE 'meta-%' OR subject LIKE 'winners-%' OR subject LIKE 'practice-%' ORDER BY clicks DESC,views DESC,subject) AS pos,
    row_number() OVER(ORDER BY clicks,views DESC,subject) AS low FROM summary)
   SELECT * FROM ranked WHERE pos<=20 OR low<=10 ORDER BY clicks DESC,views DESC,subject`,
  `SELECT subject,sum(CASE WHEN kind='buyView' THEN n ELSE 0 END) views,
    sum(CASE WHEN kind='buyClick' THEN n ELSE 0 END) clicks FROM master_counts
    WHERE day BETWEEN ${since(7)} AND ${day} AND kind IN ('buyView','buyClick') GROUP BY subject ORDER BY views DESC`,
  "SELECT substr(name,7) AS id,value,revision FROM master_settings WHERE name GLOB 'sales:*' ORDER BY name"
 ],
 support:[
  `SELECT id,datetime(created,'+9 hours') AS created,category,card,detail,status FROM master_inbox WHERE created>=datetime('now','-90 days') ORDER BY created DESC,id DESC LIMIT 51 OFFSET ?`,
  `SELECT card,count(*) AS n FROM master_inbox WHERE card!='' AND created>=datetime('now','-90 days') GROUP BY card ORDER BY n DESC LIMIT 10`,
  `SELECT subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind='error' GROUP BY subject ORDER BY n DESC`,
  `SELECT status,count(*) AS n FROM master_inbox WHERE created>=datetime('now','-90 days') GROUP BY status`
 ],
 site:[`SELECT count(*) AS tables_count FROM sqlite_master WHERE type='table' AND name IN ('activity','online_activity','growth_daily','growth_x','journey')`]
};
export async function dashboard(db,section,page){
 const pref={overview:'members',shop:'sales',site:'notice'}[section];
 const queries=reports[section].map((q,i)=>section==='support'&&i===0?db.prepare(q).bind(page*50):db.prepare(q));
 if(pref)queries.push(db.prepare('SELECT value,revision FROM master_settings WHERE name=?').bind(pref));
 if(section==='site')queries.push(db.prepare("SELECT value,revision FROM master_settings WHERE name='quota'"));
 const rows=await db.batch(queries);
 const unpack=r=>r?.results?.length?{...JSON.parse(r.results[0].value),revision:r.results[0].revision}:{revision:0};
 const quota=section==='site'?unpack(rows.pop()):undefined;
 const setting=pref?unpack(rows.pop()):undefined;
 return {sets:rows.map(r=>r.results),setting,quota};
}

// The caller has already verified the master. Request only this site's aggregates.
// The account tag and read-only token are Worker secrets, never client parameters.
const trafficQuery=`query Visits($account: String!, $start: Time!, $end: Time!) {
 viewer { accounts(filter: {accountTag: $account}) {
  rumPageloadEventsAdaptiveGroups(limit: 1000, filter: {
   requestHost: "duema-deck-lab.com", datetime_geq: $start, datetime_lt: $end
  }) { dimensions { refererHost } count sum { visits } }
 } }
}`;
export async function analyticsDay(env,date,now=Date.now(),send=fetch){
 const start=new Date(date+'T00:00:00+09:00'),end=new Date(Math.min(now,+start+86400000));
 const iso=d=>d.toISOString().replace(/\.\d{3}Z$/,'Z');
 const res=await send('https://api.cloudflare.com/client/v4/graphql',{
  method:'POST',redirect:'manual',signal:AbortSignal.timeout(6000),
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.DECKLAB_ANALYTICS_TOKEN},
  body:JSON.stringify({query:trafficQuery,variables:{account:env.DECKLAB_ANALYTICS_ACCOUNT,start:iso(start),end:iso(end)}})
 });
 if(!res.ok)throw Error('analytics');
 const {data,errors}=await res.json(),accounts=data?.viewer?.accounts;
 const groups=accounts?.[0]?.rumPageloadEventsAdaptiveGroups;
 if(errors?.length||accounts?.length!==1||!Array.isArray(groups)||groups.length>=1000)throw Error('analytics');
 if(!groups.length)return null;
 const row={day:date,views:0,visits:0,google:0,bing:0,direct:0,xVisits:0};
 for(const group of groups){
  const visits=group.sum?.visits;
  if(!Number.isSafeInteger(visits)||visits<0||!Number.isSafeInteger(group.count)||group.count<0||
    !Object.hasOwn(group.dimensions||{},'refererHost'))throw Error('analytics');
  const host=(group.dimensions.refererHost??'').trim().toLowerCase().replace(/\.$/,'');
  row.views+=group.count;row.visits+=visits;
  if(!host||['unknown','(direct)','direct','-'].includes(host))row.direct+=visits;
  else if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(host))row.xVisits+=visits;
  else if(/^(www\.)?google\.(com|co\.jp)$/.test(host))row.google+=visits;
  else if(/(^|\.)bing\.com$/.test(host))row.bing+=visits;
 }
 return row;
}
export async function webTraffic(env,date,now=Date.now()){
 const diff=Date.parse(new Date(now+32400000).toISOString().slice(0,10))-Date.parse(date);
 if(!Number.isFinite(diff)||diff<0||diff>59*86400000)return null;
 const prior=new Date(Date.parse(date)-86400000).toISOString().slice(0,10);
 const dates=diff===59*86400000?[date]:[prior,date];
 const rows=await Promise.all(dates.map(day=>analyticsDay(env,day,now)));
 return {rows:rows.filter(Boolean)};
}

// Aggregate once per JST day, never for each public page view. Do not return
// raw subjects, counts or private deck names to the public endpoint.
export async function summarizeHighlights(env,publications){
 const db=env.ACTIVITY;
 await setup(db);
 const {results}=await db.prepare(`SELECT kind,subject,
  sum(CASE WHEN day>=${since(8)} THEN n ELSE 0 END) AS recent,
  sum(CASE WHEN day<${since(8)} THEN n ELSE 0 END) AS prior,
  count(CASE WHEN day>=${since(8)} THEN 1 END) AS days
  FROM master_counts WHERE day>=${since(15)} AND day<${day}
  AND kind IN ('card','recipe','item') GROUP BY kind,subject
  HAVING recent>=5 AND days>=2 ORDER BY recent DESC,subject LIMIT 400`).all();
 const eligible=new Map();
 if(results.some(r=>r.kind==='card'||r.kind==='item')){
  const res=await env.ASSETS.fetch('https://duema-deck-lab.com/cards.json');
  if(!res.ok)throw Error('public catalogue unavailable');
  const ids=new Set(results.map(r=>r.subject));
  for(const {name,id,prints} of await res.json()){
   const href='/cards/'+encodeURIComponent(id)+'/';
   if(ids.has(id))eligible.set(id,{name,href});
   for(const print of prints)if(ids.has(print))eligible.set(print,{name:name+'（'+print.toUpperCase()+'）',href:href+'?print='+encodeURIComponent(print)});
  }
 }
 const groups={};
 for(const kind of ['card','recipe','rising','item']){
  let rows=results.filter(r=>r.kind===(kind==='rising'?'card':kind));
  if(kind==='rising')rows=rows.filter(r=>r.prior>=2&&r.recent>r.prior)
    .sort((a,b)=>(b.recent-b.prior)-(a.recent-a.prior));
  const picks=[];
  for(const {subject} of rows){
   const article=Object.hasOwn(publications,subject)&&publications[subject];
   const target=kind==='recipe'?(article?.href?.startsWith('/decks/')&&article):
     eligible.get(subject)||(kind==='item'&&article?.href?.startsWith('/guides/')&&article);
   if(target)picks.push(target);
   if(picks.length===3)break;
  }
  if(picks.length>=2)groups[kind]=picks;
 }
 const until=(await db.prepare(`SELECT ${since(2)} AS d`).first()).d;
 const snapshot=JSON.stringify({until,groups});
 await db.prepare("INSERT INTO master_settings VALUES('publicPicks',?,1) ON CONFLICT(name) DO UPDATE SET value=excluded.value,revision=revision+1").bind(snapshot).run();
}
