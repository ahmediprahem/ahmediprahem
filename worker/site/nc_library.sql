CREATE TABLE IF NOT EXISTS nc_library (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL, author TEXT NOT NULL,
 kind TEXT NOT NULL, subject TEXT NOT NULL, url TEXT NOT NULL, summary TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('private','pending','published','rejected')),
 created INTEGER NOT NULL, UNIQUE(owner,url)
);
CREATE INDEX IF NOT EXISTS ncl_state ON nc_library(state,created);
CREATE INDEX IF NOT EXISTS ncl_owner ON nc_library(owner,created);
CREATE UNIQUE INDEX IF NOT EXISTS ncl_shared ON nc_library(url) WHERE state IN ('pending','published');
CREATE TABLE IF NOT EXISTS nc_coffee_posts(id TEXT PRIMARY KEY,owner TEXT NOT NULL,title TEXT NOT NULL,body TEXT NOT NULL,kind TEXT NOT NULL,status TEXT NOT NULL,created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS coffee_post_owner ON nc_coffee_posts(owner,created);
CREATE TABLE IF NOT EXISTS nc_coffee_backup(owner TEXT PRIMARY KEY,payload TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS nc_coffee_circle(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS nc_circle_exp ON nc_coffee_circle(expires);
CREATE TABLE IF NOT EXISTS nc_coffee_entry(
 circle TEXT NOT NULL REFERENCES nc_coffee_circle(id) ON DELETE CASCADE,
 scenario INTEGER NOT NULL, member TEXT NOT NULL, meals TEXT NOT NULL, pct TEXT NOT NULL,
 PRIMARY KEY(circle,scenario,member)
);

-- Revocation (level 0) also overrides the legacy environment list.
CREATE TABLE IF NOT EXISTS nc_reviewers(
 email TEXT PRIMARY KEY, level INTEGER NOT NULL CHECK(level IN (0,1,2)),
 changed INTEGER NOT NULL, actor TEXT NOT NULL
);
