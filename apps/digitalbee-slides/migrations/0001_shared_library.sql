PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS folders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 40),
  icon_type TEXT NOT NULL CHECK(icon_type IN ('color', 'emoji')),
  icon_value TEXT NOT NULL,
  parent_id TEXT REFERENCES folders(id) ON DELETE RESTRICT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS folders_sibling_name
  ON folders(COALESCE(parent_id, ''), lower(name));
CREATE INDEX IF NOT EXISTS folders_parent_order ON folders(parent_id, sort_order);

CREATE TABLE IF NOT EXISTS slide_assignments (
  slide_id TEXT PRIMARY KEY,
  folder_id TEXT NOT NULL REFERENCES folders(id) ON DELETE RESTRICT,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS slide_assignments_folder ON slide_assignments(folder_id);

CREATE TABLE IF NOT EXISTS library_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS folder_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS folder_audit_created ON folder_audit(created_at DESC);

INSERT OR IGNORE INTO library_metadata(key, value) VALUES ('revision', '1');

INSERT OR IGNORE INTO folders(id, name, icon_type, icon_value, parent_id, sort_order, created_by, updated_by) VALUES
  ('f-dbee0001', 'Pitch Decks', 'color', '#F6C900', NULL, 0, 'system', 'system'),
  ('f-dbee0002', 'AI UGC', 'color', '#B7A5FF', 'f-dbee0001', 0, 'system', 'system'),
  ('f-dbee0003', 'Template Library', 'color', '#111111', NULL, 1, 'system', 'system'),
  ('f-dbee0004', 'Getting Started', 'color', '#F6C900', 'f-dbee0003', 0, 'system', 'system'),
  ('f-dbee0005', 'Motion & Interaction', 'color', '#B7A5FF', 'f-dbee0003', 1, 'system', 'system'),
  ('f-dbee0006', 'Product & Technology', 'color', '#73D6A5', 'f-dbee0003', 2, 'system', 'system'),
  ('f-dbee0007', 'Showcases & Design', 'color', '#FF9F7A', 'f-dbee0003', 3, 'system', 'system');

INSERT OR IGNORE INTO slide_assignments(slide_id, folder_id, updated_by) VALUES
  ('digitalbee-ai-ugc', 'f-dbee0002', 'system'),
  ('open-slide-on-replit', 'f-dbee0004', 'system'),
  ('open-slide-anatomy', 'f-dbee0004', 'system'),
  ('image-placeholder-demo', 'f-dbee0004', 'system'),
  ('morph-demo', 'f-dbee0005', 'system'),
  ('morph-messages', 'f-dbee0005', 'system'),
  ('steps-in-motion', 'f-dbee0005', 'system'),
  ('build-on-reveal', 'f-dbee0005', 'system'),
  ('slide-transitions', 'f-dbee0005', 'system'),
  ('slide-transitions-maximal', 'f-dbee0005', 'system'),
  ('open-slide-launch', 'f-dbee0005', 'system'),
  ('vercel-ai-sdk', 'f-dbee0006', 'system'),
  ('nextjs-ppr-cache', 'f-dbee0006', 'system'),
  ('raycast-api', 'f-dbee0006', 'system'),
  ('claude-code-intro', 'f-dbee0006', 'system'),
  ('harness-engineering', 'f-dbee0006', 'system'),
  ('llm-fundamentals', 'f-dbee0006', 'system'),
  ('ssh-explained', 'f-dbee0006', 'system'),
  ('vercel-labs-2026', 'f-dbee0007', 'system'),
  ('material-design-2014', 'f-dbee0007', 'system');
