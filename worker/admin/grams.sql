CREATE TABLE IF NOT EXISTS grams_foods (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, payload TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('draft','active','off')),
 rev INTEGER NOT NULL, actor TEXT NOT NULL, ts INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS grams_food_active_name ON grams_foods(name COLLATE NOCASE) WHERE status='active';
