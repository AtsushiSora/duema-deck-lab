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
