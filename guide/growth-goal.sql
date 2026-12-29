-- Private, read-only D1 report. Last 14 complete JST days. Missing observations stay NULL.
WITH RECURSIVE
days(n,day) AS (
 SELECT 1,date('now','+9 hours','-1 day')
 UNION ALL SELECT n+1,date(day,'-1 day') FROM days WHERE n<14
),
visits AS (
 SELECT day,browser,max(mode!='visit') played,
  min(day) OVER (PARTITION BY browser) first_day
 FROM activity WHERE game NOT IN ('last','guide','funnel') AND day<date('now','+9 hours')
 GROUP BY day,browser
),
counts AS (
 SELECT day,count(*) active,sum(first_day=day) first_seen,sum(first_day<day) returning_count,
  sum(played) players, sum(first_day=day AND played) first_day_players
 FROM visits WHERE day>=(SELECT min(day) FROM days) GROUP BY day
),
matches AS (
 SELECT day, sum(kind='queue') searches, sum(kind='queue' AND stage='paired') paired
 FROM online_activity WHERE day>=(SELECT min(day) FROM days) GROUP BY day
),
daily AS (
 SELECT d.day,d.n,active,first_seen,returning_count,players,
  round(100.0*first_day_players/nullif(first_seen,0),1) first_day_play_pct,
  round(100.0*paired/nullif(searches,0),1) paired_pct,
  CASE WHEN count(active) OVER w=7 THEN round(avg(active) OVER w,1) END avg_7d
 FROM days d LEFT JOIN counts USING(day) LEFT JOIN matches USING(day)
 WINDOW w AS (ORDER BY d.day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)
)
SELECT day,100 target,active, max(0,100-active) remaining, first_seen,returning_count,players,
 first_day_play_pct,paired_pct,avg_7d,active-lag_7d change_vs_last_week
FROM (SELECT *,lag(active,7) OVER (ORDER BY day) lag_7d FROM daily)
WHERE n<=7 ORDER BY day DESC;
