-- Rolling JST windows, including today. A browser that signed in is not guest-only.
WITH windows(n) AS (VALUES(1),(7),(30)),
per_browser AS (
 SELECT n,browser,MAX(audience='member') AS member,COUNT(DISTINCT day) AS days,
 SUM(mode!='visit') AS matches
 FROM windows JOIN activity ON game!='last' AND day >= date('now','+9 hours','-'||(n-1)||' days')
 GROUP BY n,browser
)
SELECT n AS days_in_window,COUNT(*) AS browsers,SUM(1-member) AS guest_only,
 SUM(matches>0) AS players,SUM(matches) AS matches,
 CASE WHEN n>1 THEN ROUND(100.0*SUM(days>=2)/COUNT(*),1) END AS repeat_pct
 FROM per_browser GROUP BY n ORDER BY n;
SELECT mode, COUNT(*) AS matches,COUNT(DISTINCT browser) AS players
 FROM activity WHERE day>=date('now','+9 hours','-6 days') AND mode!='visit' AND game!='last'
 GROUP BY mode ORDER BY matches DESC;

-- First observed visit, excluding incomplete JST days. No ID in output.
WITH cohort AS (
 SELECT browser, min(day) AS first_day
 FROM activity WHERE game!='last' GROUP BY browser
 HAVING min(day) BETWEEN date('now','+9 hours','-29 days') AND date('now','+9 hours','-1 day')
), per_device AS (
 SELECT first_day,c.browser,
 max(a.day=first_day AND a.mode!='visit') AS completed,
 max(a.day=date(first_day,'+1 day')) AS next_day,
 max(a.day=date(first_day,'+7 days')) AS seventh_day
 FROM cohort c JOIN activity a ON c.browser=a.browser AND a.game!='last' GROUP BY first_day,c.browser
)
SELECT first_day,count(*) AS devices,sum(completed) AS first_day_players,
 sum(1-completed) AS no_recorded_finish,
 CASE WHEN first_day<=date('now','+9 hours','-2 days') THEN round(100.0*avg(next_day),1) END AS d1_pct,
 CASE WHEN first_day<=date('now','+9 hours','-8 days') THEN round(100.0*avg(seventh_day),1) END AS d7_pct
 FROM per_device GROUP BY first_day ORDER BY first_day DESC;

-- Seven completed JST days and the corresponding weekly unique browsers.
-- First seen means within retained history, not a new account.
WITH RECURSIVE dates(day,n) AS (
 SELECT date('now','+9 hours','-1 day'),1
 UNION ALL SELECT date(day,'-1 day'),n+1 FROM dates WHERE n<7
), windows(start,finish,period) AS (
 SELECT day,day,'day' FROM dates UNION ALL SELECT min(day),max(day),'week' FROM dates
), seen AS (
 SELECT browser,min(day) AS first_day FROM activity WHERE game!='last' GROUP BY browser
), active AS (
 SELECT DISTINCT day,browser FROM activity
 WHERE day>=date('now','+9 hours','-7 days') AND game!='last'
), users AS (
 SELECT w.*,a.browser,min(first_day) AS first_day
 FROM windows w LEFT JOIN active a ON a.day BETWEEN start AND finish
 LEFT JOIN seen USING(browser) GROUP BY start,finish,period,a.browser
)
SELECT period,start,finish,count(browser) AS browsers,
 count(CASE WHEN first_day>=start THEN 1 END) AS new_browsers,
 count(CASE WHEN first_day<start THEN 1 END) AS returning_browsers,
 round(100.0*avg(first_day<start),1) AS returning_pct
 FROM users GROUP BY period,start,finish ORDER BY period,start DESC;

-- One last hidden screen per consenting browser/day, not a confirmed abandonment.
WITH hides AS (
 SELECT substr(mode,6) AS screen,browser FROM activity
 WHERE game='last' AND day BETWEEN date('now','+9 hours','-7 days') AND date('now','+9 hours','-1 day')
)
SELECT screen,count(*) AS browser_days,count(DISTINCT browser) AS browsers,
 round(100.0*count(*)/(SELECT count(*) FROM hides),1) AS share_pct
 FROM hides GROUP BY screen ORDER BY browser_days DESC,screen;
