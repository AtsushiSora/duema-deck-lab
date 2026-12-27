-- Private D1 report. JST, consenting browsers, one observation per participant per session.
-- A missing end event is counted in the denominator. Wait times cover successful searches.
WITH windows(days) AS (VALUES (7),(30))
SELECT days, count(distinct CASE WHEN kind='match' THEN browser END) AS players,
 sum(kind='queue') AS searches, sum(stage='paired') AS paired,
 round(100.0*sum(stage='paired')/nullif(sum(kind='queue'),0),1) AS paired_pct,
 round(avg(CASE WHEN stage='paired' THEN seconds END),1) AS wait_seconds,
 sum(kind='match') AS sessions,
 round(100.0*sum(stage='finish')/nullif(sum(kind='match'),0),1) AS finished_pct,
 round(100.0*sum(disconnected)/nullif(sum(kind='match'),0),1) AS interrupted_pct,
 round(100.0*sum(disconnected AND stage='finish')/nullif(sum(disconnected),0),1) AS finished_after_interruption_pct,
 round(100.0*sum(rematch)/nullif(sum(kind='match'),0),1) AS rematch_share_pct
FROM windows LEFT JOIN online_activity ON day >= date('now','+9 hours',printf('-%d days',days-1))
GROUP BY days ORDER BY days;
-- Exclude small groups. Sunday = 0. No public API or time suggestions.
SELECT strftime('%w',day) AS weekday,hour,count(distinct browser) AS browsers,
 sum(kind='match') AS sessions,sum(kind='queue') AS searches,sum(stage='paired') AS paired
FROM online_activity WHERE day>=date('now','+9 hours','-29 days')
GROUP BY weekday,hour HAVING count(distinct browser)>=5 ORDER BY weekday,hour;
