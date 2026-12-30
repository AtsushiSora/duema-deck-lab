// Private D1 reports. Cron expressions are in UTC, event days are in JST.
export const dailyCron='10 15 * * *';
const today="date('now','+9 hours')";
const yesterday="date('now','+9 hours','-1 day')";
const schema=[
 `CREATE TABLE IF NOT EXISTS journey(
   day TEXT NOT NULL,browser TEXT NOT NULL,post TEXT NOT NULL,
   guide INTEGER NOT NULL,app INTEGER NOT NULL,started INTEGER NOT NULL,
   PRIMARY KEY(day,browser,post)) WITHOUT ROWID`,
 `CREATE TABLE IF NOT EXISTS growth_daily(
   day TEXT PRIMARY KEY,active INTEGER,first_seen INTEGER,returning_count INTEGER,
   entrants INTEGER,started INTEGER,start_pct REAL,remaining INTEGER) WITHOUT ROWID`,
 `CREATE TABLE IF NOT EXISTS growth_x(
   day TEXT,post TEXT,landings INTEGER,app INTEGER,started INTEGER,start_pct REAL,
   PRIMARY KEY(day,post)) WITHOUT ROWID`
];
const ready=new WeakSet();
export async function ensure(db){
 if(ready.has(db))return;
 await db.batch(schema.map(sql=>db.prepare(sql)));
 ready.add(db);
}
export function validPost(post){
 if(post==='')return true;
 if(typeof post!=='string'||!/^20\d{6}-(?:0[1-9]|[1-9]\d|(?:deck|legend|streak|result|online|profile|auto)-[a-f0-9]{8})$/.test(post))return false;
 const date=post.slice(0,4)+'-'+post.slice(4,6)+'-'+post.slice(6,8);
 return Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;
}
export async function recordJourney(db,{browser,stage,post}){
 await ensure(db);
 await db.batch([db.prepare(`INSERT INTO journey VALUES(${today},?,?,?,?,?)
   ON CONFLICT(day,browser,post) DO UPDATE SET
    guide=max(guide,excluded.guide),app=max(app,excluded.app),started=max(started,excluded.started)
   WHERE guide<excluded.guide OR app<excluded.app OR started<excluded.started`)
   .bind(browser,post,Number(stage==='guide'),Number(stage!=='guide'),Number(stage==='start'))]);
}
export async function dailyReport(db){
 await ensure(db);
 // Collect the previous complete day only. Earlier days determine whether a browser is returning.
 const summary=`INSERT OR REPLACE INTO growth_daily
  WITH usage AS (
    SELECT browser,day FROM activity WHERE game NOT IN ('last','guide','funnel')
      AND day BETWEEN date(${yesterday},'-58 days') AND ${yesterday}
    UNION ALL SELECT browser,day FROM journey WHERE app=1
      AND day BETWEEN date(${yesterday},'-58 days') AND ${yesterday}
  ), visitors AS (
    SELECT browser,min(day) AS first_day FROM usage GROUP BY browser HAVING max(day)=${yesterday}
  ), funnel AS (
    SELECT browser,max(started) AS played FROM journey WHERE day=${yesterday} GROUP BY browser
  ), totals AS (
    SELECT count(*) AS visitors,count(*) FILTER (WHERE first_day=${yesterday}) AS fresh FROM visitors
  )
  SELECT ${yesterday},visitors,fresh,visitors-fresh,n,plays,round(100.0*plays/nullif(n,0),1),
    CASE WHEN visitors>0 THEN max(0,100-visitors) END
  FROM totals CROSS JOIN (SELECT count(*) AS n,coalesce(sum(played),0) AS plays FROM funnel)`;
 const posts=`INSERT OR REPLACE INTO growth_x
   SELECT day,post,count(*),sum(app),sum(started),round(100.0*sum(started)/count(*),1)
   FROM journey WHERE day=${yesterday} AND post<>'' GROUP BY day,post`;
 const clean=['journey','growth_x','growth_daily','activity','online_activity'].map(table=>
  `DELETE FROM ${table} WHERE day<date(${today},'-59 days')`);
 await db.batch([summary,posts,...clean].map(sql=>db.prepare(sql)));
}
