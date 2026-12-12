-- Haqq database schema.
-- All content is seeded from the verified JSON files in content/.
-- Trilingual text is stored in separate _en, _ro and _ur columns.
-- Anything that does not fit a named column is stored as JSON text
-- in an extra_json column, so no verified field is dropped.
-- No em dashes or en dashes are used in this file.

CREATE TABLE IF NOT EXISTS sources (
  id INTEGER PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  title TEXT,
  url TEXT,
  verified INTEGER DEFAULT 0,
  note TEXT
);

CREATE TABLE IF NOT EXISTS statistics (
  id TEXT PRIMARY KEY,
  value TEXT,
  text_en TEXT,
  text_ro TEXT,
  text_ur TEXT,
  source TEXT,
  source_key TEXT
);

CREATE TABLE IF NOT EXISTS helplines (
  id TEXT PRIMARY KEY,
  name_en TEXT,
  name_ro TEXT,
  name_ur TEXT,
  number TEXT,
  tel TEXT,
  province TEXT,
  category TEXT,
  org_en TEXT,
  hours_en TEXT,
  hours_ro TEXT,
  hours_ur TEXT
);

CREATE TABLE IF NOT EXISTS laws (
  id TEXT PRIMARY KEY,
  category TEXT,
  law_en TEXT,
  law_ro TEXT,
  law_ur TEXT,
  section_en TEXT,
  province_en TEXT,
  province_ro TEXT,
  province_ur TEXT,
  min_age_female INTEGER,
  min_age_male INTEGER,
  penalty_en TEXT,
  penalty_ro TEXT,
  penalty_ur TEXT,
  source TEXT,
  source_key TEXT,
  extra_json TEXT
);

CREATE TABLE IF NOT EXISTS health_topics (
  id TEXT PRIMARY KEY,
  title_en TEXT,
  title_ro TEXT,
  title_ur TEXT,
  body_en TEXT,
  body_ro TEXT,
  body_ur TEXT,
  source TEXT
);

CREATE TABLE IF NOT EXISTS health_qa (
  id TEXT PRIMARY KEY,
  question_en TEXT,
  question_ro TEXT,
  question_ur TEXT,
  answer_en TEXT,
  answer_ro TEXT,
  answer_ur TEXT,
  keywords TEXT,
  source TEXT
);

CREATE TABLE IF NOT EXISTS scholarships (
  id TEXT PRIMARY KEY,
  name_en TEXT,
  name_ro TEXT,
  name_ur TEXT,
  level_en TEXT,
  level_ro TEXT,
  level_ur TEXT,
  covers_en TEXT,
  covers_ro TEXT,
  covers_ur TEXT,
  fields_en TEXT,
  fields_ro TEXT,
  fields_ur TEXT,
  funder_en TEXT,
  funder_ro TEXT,
  funder_ur TEXT,
  ielts_en TEXT,
  ielts_ro TEXT,
  ielts_ur TEXT,
  status_en TEXT,
  status_ro TEXT,
  status_ur TEXT,
  link TEXT,
  link_label_en TEXT,
  source TEXT,
  source_key TEXT
);

CREATE TABLE IF NOT EXISTS programs (
  id TEXT PRIMARY KEY,
  name_en TEXT,
  name_ro TEXT,
  name_ur TEXT,
  org_en TEXT,
  org_ro TEXT,
  org_ur TEXT,
  detail_en TEXT,
  detail_ro TEXT,
  detail_ur TEXT,
  link TEXT,
  link_label_en TEXT,
  source TEXT,
  source_key TEXT
);

CREATE TABLE IF NOT EXISTS learning_paths (
  id TEXT PRIMARY KEY,
  title_en TEXT,
  title_ro TEXT,
  title_ur TEXT,
  steps_en TEXT,
  steps_ro TEXT,
  steps_ur TEXT
);

CREATE TABLE IF NOT EXISTS islamic_rights (
  id TEXT PRIMARY KEY,
  title_en TEXT,
  title_ro TEXT,
  title_ur TEXT,
  items TEXT
);

CREATE TABLE IF NOT EXISTS stay_in_school (
  id TEXT PRIMARY KEY,
  title_en TEXT,
  title_ro TEXT,
  title_ur TEXT,
  facts_en TEXT,
  facts_ro TEXT,
  facts_ur TEXT,
  pressure_en TEXT,
  pressure_ro TEXT,
  pressure_ur TEXT
);

CREATE TABLE IF NOT EXISTS chunks (
  id INTEGER PRIMARY KEY,
  doc_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'all',
  title TEXT,
  body TEXT NOT NULL,
  source_key TEXT,
  source_text TEXT
);

CREATE INDEX IF NOT EXISTS idx_chunks_doc_id ON chunks (doc_id);
CREATE INDEX IF NOT EXISTS idx_chunks_kind ON chunks (kind);
CREATE INDEX IF NOT EXISTS idx_laws_category ON laws (category);
CREATE INDEX IF NOT EXISTS idx_helplines_province ON helplines (province);
