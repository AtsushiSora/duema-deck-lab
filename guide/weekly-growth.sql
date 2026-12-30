-- Private D1 report. Use completed JST days, counting a browser once per week.
WITH periods AS (
 SELECT date('now','+9 hours','-7 days') AS since,date('now','+9 hours','-1 day') AS until
 UNION ALL SELECT date('now','+9 hours','-14 days'),date('now','+9 hours','-8 days')
), seen AS (
 SELECT browser,day FROM activity WHERE game NOT IN ('guide','last','funnel')
 UNION ALL SELECT browser,day FROM journey WHERE app=1
), first_visit AS (
 SELECT browser,min(day) AS initial FROM seen GROUP BY browser
), visitors AS (
 SELECT DISTINCT since,s.browser,initial FROM periods JOIN seen s ON s.day BETWEEN since AND until
 JOIN first_visit f ON f.browser=s.browser
), audience AS (
 SELECT since,count(*) AS active,sum(initial>=since) AS new_browsers,
 sum(initial<since) AS returning_count FROM visitors GROUP BY since
), reach AS (
 SELECT since,browser,max(started) AS played,max(post<>'') AS via_x FROM periods
 JOIN journey ON day BETWEEN since AND until GROUP BY since,browser
), conversion AS (
 SELECT since,count(*) AS entrants,sum(played) AS started,sum(via_x) AS x_browsers,
 round(100.0*sum(played)/count(*),1) AS start_pct FROM reach GROUP BY since
), daily AS (
 SELECT since,count(day) AS reports,count(remaining) AS observed,
 round(avg(CASE WHEN active>0 THEN active END),1) AS daily_mean,
 sum(CASE WHEN active>=100 THEN 1 ELSE 0 END) AS goal_days,
 max(CASE WHEN day=until THEN remaining END) AS last_gap
 FROM periods LEFT JOIN growth_daily ON day BETWEEN since AND until GROUP BY since
)
SELECT since,until,reports,observed,daily_mean,goal_days,last_gap,active,new_browsers,
 returning_count,entrants,started,start_pct,x_browsers FROM periods
 LEFT JOIN daily USING(since) LEFT JOIN audience USING(since)
 LEFT JOIN conversion USING(since) ORDER BY since DESC;
