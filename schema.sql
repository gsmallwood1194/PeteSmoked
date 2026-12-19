PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS opportunities (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, thesis TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'discovered',
 score REAL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS agent_runs (
 id TEXT PRIMARY KEY, opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
 agent TEXT NOT NULL, status TEXT NOT NULL, input_json TEXT, output_json TEXT, error TEXT,
 started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, finished_at TEXT
);
CREATE TABLE IF NOT EXISTS research_sources (
 id TEXT PRIMARY KEY, opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
 title TEXT NOT NULL, url TEXT, source_type TEXT, evidence TEXT, confidence REAL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS deliverables (
 id TEXT PRIMARY KEY, opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
 kind TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS approvals (
 id TEXT PRIMARY KEY, opportunity_id TEXT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
 action TEXT NOT NULL, reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP, decided_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_runs_opportunity ON agent_runs(opportunity_id, started_at);
CREATE INDEX IF NOT EXISTS idx_deliverables_opportunity ON deliverables(opportunity_id, created_at);
CREATE INDEX IF NOT EXISTS idx_approvals_status ON approvals(status);