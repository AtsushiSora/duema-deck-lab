-- 日本時間の昨日までの14日間。日次集計に成功した日のみ表示。
SELECT day,active,first_seen,returning_count,entrants,started,start_pct,remaining
FROM growth_daily WHERE day >= date('now','+9 hours','-14 days') ORDER BY day DESC;

-- Xの投稿別。1ブラウザが複数の投稿を見た場合は各投稿で1件。
SELECT day,post,landings,app,started,start_pct FROM growth_x
WHERE day >= date('now','+9 hours','-14 days') ORDER BY day DESC,landings DESC,post;

-- 当日の速報。日次確定値には含めない。
SELECT count(*) AS entrants,coalesce(sum(played),0) AS started,
 round(100.0*sum(played)/nullif(count(*),0),1) AS start_pct
FROM (SELECT browser,max(started) AS played FROM journey
 WHERE day=date('now','+9 hours') GROUP BY browser);
