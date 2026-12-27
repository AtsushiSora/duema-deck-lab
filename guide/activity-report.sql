-- Rolling JST windows, including today. A browser that signed in is not guest-only.
WITH windows(n) AS (VALUES(1),(7),(30)),
per_browser AS (
 SELECT n,browser,MAX(audience='member') AS member,COUNT(DISTINCT day) AS days,
 SUM(mode!='visit') AS matches
 FROM windows JOIN activity ON day >= date('now','+9 hours','-'||(n-1)||' days')
 GROUP BY n,browser
)
SELECT n AS days_in_window,COUNT(*) AS browsers,SUM(1-member) AS guest_only,
 SUM(matches>0) AS players,SUM(matches) AS matches,
 CASE WHEN n>1 THEN ROUND(100.0*SUM(days>=2)/COUNT(*),1) END AS repeat_pct
 FROM per_browser GROUP BY n ORDER BY n;
SELECT mode, COUNT(*) AS matches,COUNT(DISTINCT browser) AS players
 FROM activity WHERE day>=date('now','+9 hours','-6 days') AND mode!='visit'
 GROUP BY mode ORDER BY matches DESC;

-- First observed visit, excluding incomplete JST days. No ID in output.
WITH cohort AS (
 SELECT browser, min(day) AS first_day
 FROM activity GROUP BY browser
 HAVING min(day) BETWEEN date('now','+9 hours','-29 days') AND date('now','+9 hours','-1 day')
), per_device AS (
 SELECT first_day,c.browser,
 max(a.day=first_day AND a.mode!='visit') AS completed,
 max(a.day=date(first_day,'+1 day')) AS next_day,
 max(a.day=date(first_day,'+7 days')) AS seventh_day
 FROM cohort c JOIN activity a ON c.browser=a.browser GROUP BY first_day,c.browser
)
SELECT first_day,count(*) AS devices,sum(completed) AS first_day_players,
 sum(1-completed) AS no_recorded_finish,
 CASE WHEN first_day<=date('now','+9 hours','-2 days') THEN round(100.0*avg(next_day),1) END AS d1_pct,
 CASE WHEN first_day<=date('now','+9 hours','-8 days') THEN round(100.0*avg(seventh_day),1) END AS d7_pct
 FROM per_device GROUP BY first_day ORDER BY first_day DESC;
