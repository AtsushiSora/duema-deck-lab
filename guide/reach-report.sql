-- Seven completed days in Japan. Browsers who explicitly opted into guide measurement.
-- An arrival is also a guide visit. Never double-count a returning browser in this period.
WITH week AS (
 SELECT * FROM activity WHERE day BETWEEN date('now','+9 hours','-7 days') AND date('now','+9 hours','-1 day')
), guide_users AS (
 SELECT browser, max(mode='guide-arrival') arrived FROM week WHERE game='guide' GROUP BY browser
)
SELECT count(*) guide_browsers,sum(arrived) app_arrivals,
 round(100.0*sum(arrived)/nullif(count(*),0),1) guide_to_app_pct
FROM guide_users;

-- First seen within the retention window. Counts include neither guide-only visits nor hidden-only events.
WITH days AS (
 SELECT day,browser,max(mode!='visit') played,min(day) OVER(PARTITION BY browser) first_day
 FROM activity WHERE game NOT IN ('guide','last','funnel') AND day<date('now','+9 hours')
 GROUP BY day,browser
), people AS (
 SELECT browser,max(day=first_day) fresh,max(played) played,max(played AND day=first_day) first_finish,
 count(*) visits FROM days WHERE day>=date('now','+9 hours','-7 days') GROUP BY browser
)
SELECT count(*) browsers,sum(fresh) new_browsers,sum(1-fresh) previously_seen,sum(visits>1) multiple_days,
 sum(played) players,sum(first_finish) first_day_players,round(100.0*sum(first_finish)/nullif(sum(fresh),0),1) first_day_play_pct
FROM people;

-- Last hidden screen is a visibility signal, including tab switches.
SELECT CASE WHEN game='last' THEN 'screen' ELSE 'match' END kind,
 CASE WHEN game='last' THEN substr(mode,6) ELSE mode END label,
 count(distinct browser) browsers,count(*) observations
FROM activity WHERE day BETWEEN date('now','+9 hours','-7 days') AND date('now','+9 hours','-1 day')
 AND game NOT IN ('guide','funnel') AND mode!='visit' GROUP BY 1,2 ORDER BY kind,browsers DESC,observations DESC,label;
