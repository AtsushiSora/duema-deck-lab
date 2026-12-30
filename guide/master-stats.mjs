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
const usage=`WITH users AS (
 SELECT day,browser FROM activity WHERE day BETWEEN ${since(60)} AND ${day} AND game NOT IN ('guide','last','funnel')
 UNION SELECT day,browser FROM journey WHERE app=1 AND day BETWEEN ${since(60)} AND ${day}
), first AS (SELECT browser,min(day) AS seen FROM users GROUP BY browser)`;
export const reports={
 overview:[
  usage+` SELECT count(DISTINCT CASE WHEN day=${day} THEN browser END) AS today,
   count(DISTINCT CASE WHEN day=date(${day},'-1 day') THEN browser END) AS yesterday,
   count(DISTINCT CASE WHEN day>=${since(7)} THEN browser END) AS week,
   count(DISTINCT CASE WHEN day>=${since(30)} THEN browser END) AS month,
   count(DISTINCT CASE WHEN day=${day} AND seen=${day} THEN browser END) AS fresh,
   count(DISTINCT CASE WHEN day=${day} AND seen<${day} THEN browser END) AS returning_count,
   ${day} AS day FROM users JOIN first USING(browser)`,
  usage+` SELECT day,count(*) AS n FROM users WHERE day>=${since(14)} GROUP BY day ORDER BY day`,
  `SELECT max(day) AS day FROM growth_daily`
 ],
 battles:[
  `SELECT count(*) AS active FROM master_pulse WHERE stamp>=unixepoch()-300`,
  `SELECT mode,count(*) AS n,sum(day=${day}) AS today FROM activity WHERE day>=${since(7)}
   AND game NOT IN ('guest','member','guide','last','funnel') AND mode!='visit' GROUP BY mode ORDER BY n DESC`,
  `SELECT count(DISTINCT CASE WHEN kind='match' THEN browser END) AS players,
   count(*) FILTER(WHERE kind='queue') AS searches,count(*) FILTER(WHERE stage='paired') AS paired,
   round(avg(seconds) FILTER(WHERE stage='paired'),1) AS wait,
   count(*) FILTER(WHERE kind='match') AS sessions,count(*) FILTER(WHERE stage='finish') AS finished,
   count(*) FILTER(WHERE kind='match' AND disconnected=1) AS disconnected,
   count(*) FILTER(WHERE kind='match' AND rematch=1) AS replay FROM online_activity WHERE day>=${since(7)}`
 ],
 popular:[
  `WITH tally AS (SELECT kind,subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind IN ('card','search','deck','streak') GROUP BY kind,subject)
   SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY kind ORDER BY n DESC,subject) AS pos FROM tally) WHERE pos<=10 ORDER BY kind,pos`,
  `SELECT subject,sum(CASE WHEN kind='victory' THEN n ELSE 0 END) AS wins,sum(n) AS games FROM master_counts
    WHERE day>=${since(7)} AND kind IN ('victory','loss') GROUP BY subject ORDER BY games DESC LIMIT 100`
 ],
 reach:[
  `WITH weekly AS (SELECT browser,max(started) AS played,max(post!='') AS x FROM journey WHERE day>=${since(7)} GROUP BY browser)
    SELECT count(*) AS visits,sum(played) AS starts,sum(x) AS via_x FROM weekly`,
  `SELECT post,count(DISTINCT browser) AS n,count(DISTINCT CASE WHEN started=1 THEN browser END) AS starts FROM journey WHERE day>=${since(7)} AND post!='' GROUP BY post ORDER BY n DESC LIMIT 100`,
  `SELECT mode,count(*) AS n FROM activity WHERE day>=${since(7)} AND game='last' GROUP BY mode ORDER BY n DESC LIMIT 10`,
  `SELECT kind,subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind IN ('page','google') GROUP BY kind,subject ORDER BY n DESC LIMIT 100`,
  `SELECT count(*) AS eligible,sum(instr(mode,'start')>0) AS started,sum(instr(mode,'finish')>0) AS finish FROM activity WHERE game='funnel' AND day BETWEEN ${since(8)} AND date(${day},'-1 day') AND instr(mode,'eligible')>0`
 ],
 shop:[
  `SELECT subject,sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind='item' GROUP BY subject ORDER BY n DESC LIMIT 20`,
  `SELECT sum(n) AS n FROM master_counts WHERE day>=${since(7)} AND kind='item'`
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
