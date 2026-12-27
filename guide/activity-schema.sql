CREATE TABLE IF NOT EXISTS activity(
 day TEXT NOT NULL, browser TEXT NOT NULL, audience TEXT NOT NULL, mode TEXT NOT NULL, game TEXT NOT NULL,
 PRIMARY KEY(day,browser,game)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS online_activity(
 browser TEXT NOT NULL, sample TEXT NOT NULL, kind TEXT NOT NULL,
 day TEXT NOT NULL, hour INTEGER NOT NULL, stage TEXT NOT NULL,
 seconds INTEGER NOT NULL, disconnected INTEGER NOT NULL, rematch INTEGER NOT NULL,
 PRIMARY KEY(browser,sample)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS online_activity_day ON online_activity(day);
