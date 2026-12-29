-- Read-only, aggregate-only dashboard. Yesterday and six preceding days (JST).
WITH RECURSIVE days(day,n) AS (
 SELECT date('now','+9 hours','-1 day'),1 UNION ALL
 SELECT date(day,'-1 day'),n+1 FROM days WHERE n<7
), events AS (
 SELECT * FROM activity WHERE day<date('now','+9 hours')
), app AS (
 SELECT day,browser,max(mode!='visit') played,min(day) OVER(PARTITION BY browser) first_day
 FROM events WHERE game NOT IN ('last','guide','funnel') GROUP BY day,browser
), week AS (
 SELECT day,count(*) active,sum(first_day=day) fresh,sum(played) played,sum(first_day=day AND played) starts
 FROM app JOIN days USING(day) GROUP BY day
), cohorts AS (
 SELECT browser,first_day,max(day=date(first_day,'+1 day')) d1,max(day=date(first_day,'+7 days')) d7
 FROM app GROUP BY browser
), guides AS (
 SELECT browser,max(mode='guide-arrival') converted FROM events JOIN days USING(day) WHERE game='guide' GROUP BY browser
)
SELECT 'day' kind,days.day label,active total,fresh,played,starts FROM days LEFT JOIN week USING(day)
UNION ALL SELECT 'rate','guide',count(*),NULL,NULL,sum(converted) FROM guides
UNION ALL SELECT 'rate','d1',count(*),NULL,NULL,sum(d1) FROM cohorts WHERE date(first_day,'+1 day') IN (SELECT day FROM days)
UNION ALL SELECT 'rate','d7',count(*),NULL,NULL,sum(d7) FROM cohorts WHERE date(first_day,'+7 days') IN (SELECT day FROM days)
UNION ALL SELECT 'mode',mode,count(distinct browser),NULL,NULL,count(*) FROM events JOIN days USING(day)
 WHERE game NOT IN ('guide','last','funnel') AND mode!='visit' GROUP BY mode;
