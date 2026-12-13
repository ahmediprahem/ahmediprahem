CREATE TABLE IF NOT EXISTS nc_library (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL, author TEXT NOT NULL,
 kind TEXT NOT NULL, subject TEXT NOT NULL, url TEXT NOT NULL, summary TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('private','pending','published','rejected')),
 created INTEGER NOT NULL, UNIQUE(owner,url)
);
CREATE INDEX IF NOT EXISTS ncl_state ON nc_library(state,created);
CREATE INDEX IF NOT EXISTS ncl_owner ON nc_library(owner,created);
CREATE UNIQUE INDEX IF NOT EXISTS ncl_shared ON nc_library(url) WHERE state IN ('pending','published');
