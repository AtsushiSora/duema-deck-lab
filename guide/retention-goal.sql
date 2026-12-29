-- Read-only, completed JST days only. Per-browser counts within the available window.
WITH RECURSIVE
dates(day,n) AS (
 SELECT date('now','+9 hours','-1 day'),1
 UNION ALL SELECT date(day,'-1 day'),n+1 FROM dates WHERE n<7
),
visits AS (
 SELECT day,browser,min(day) OVER(PARTITION BY browser) first_day
 FROM activity WHERE game NOT IN ('last','guide','funnel') AND day<date('now','+9 hours')
 GROUP BY day,browser
),
daily AS (
 SELECT day,count(*) active FROM visits JOIN dates USING(day) GROUP BY day
),
samples AS (
 SELECT day,browser,instr(mode,'start')>0 started,instr(mode,'finish')>0 finished,instr(mode,'save')>0 saved
 FROM activity WHERE game='funnel' AND instr(mode,'eligible')>0
),
firsts AS (
 SELECT v.browser,v.day,s.started,s.finished,s.saved
 FROM visits v JOIN dates USING(day) JOIN samples s USING(day,browser)
 WHERE v.first_day=v.day
),
returns AS (
 SELECT browser,first_day,
  max(day=date(first_day,'+1 day')) d1,max(day=date(first_day,'+7 days')) d7
 FROM visits GROUP BY browser
),
metrics(label,target,n,d) AS (
 SELECT '初日対戦開始率',70,sum(started),count(*) FROM firsts
 UNION ALL SELECT '初戦完了率',85,sum(finished),count(*) FROM firsts WHERE started
 UNION ALL SELECT '翌日再訪率',30,sum(d1),count(*) FROM returns WHERE date(first_day,'+1 day') IN (SELECT day FROM dates)
 UNION ALL SELECT '7日後再訪率',20,sum(d7),count(*) FROM returns WHERE date(first_day,'+7 days') IN (SELECT day FROM dates)
 UNION ALL SELECT '初日デッキ保存率',40,sum(saved),count(*) FROM firsts
)
SELECT dates.day label,'ブラウザ' unit,100 target,active actual,active numerator,NULL denominator,
 max(0,100-active) remaining FROM dates LEFT JOIN daily USING(day)
UNION ALL
SELECT label,'%',target,round(100.0*n/nullif(d,0),1),n,d,
 round(max(0,target-100.0*n/nullif(d,0)),1) FROM metrics;
