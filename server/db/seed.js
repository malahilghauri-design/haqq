// Haqq database seed script.
// Reads the verified JSON content files and seeds server/db/haqq.db.
// Run from ~/workspace/haqq with: node server/db/seed.js
// Idempotent: deletes and re-seeds every table on each run.
// Uses only Node 24 built-ins (node:sqlite). No new dependencies.

import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..", "..");
const CONTENT = path.join(ROOT, "content");
const DB_PATH = path.join(__dirname, "haqq.db");
const SCHEMA_PATH = path.join(__dirname, "schema.sql");

function loadJson(name) {
  return JSON.parse(readFileSync(path.join(CONTENT, name), "utf8"));
}

// Slug for source keys: lowercase, non-alphanumerics become hyphens.
function slug(text) {
  const base = String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "unknown";
}

function joinText(...parts) {
  return parts.filter((p) => p !== null && p !== undefined && p !== "").join("\n");
}

const statistics = loadJson("statistics.json");
const helplines = loadJson("helplines.json");
const laws = loadJson("laws.json");
const health = loadJson("health.json");
const education = loadJson("education.json");
const islamicRights = loadJson("islamic-rights.json");

const db = new DatabaseSync(DB_PATH);
db.exec(readFileSync(SCHEMA_PATH, "utf8"));

// Collect the distinct source strings found across all content files.
const sourceStrings = new Set();
for (const s of statistics.statistics) if (s.source) sourceStrings.add(s.source);
for (const group of ["constitution", "penalCode", "otherLaws", "childMarriage"]) {
  for (const item of laws[group]) if (item.source) sourceStrings.add(item.source);
}
for (const t of health.topics) if (t.source) sourceStrings.add(t.source);
for (const q of health.qa) if (q.source) sourceStrings.add(q.source);
for (const p of education.programs) if (p.source) sourceStrings.add(p.source);
for (const s of education.scholarships) if (s.source) sourceStrings.add(s.source);

// Map each source string to a unique slug key.
const sourceKeyByString = new Map();
const usedKeys = new Set();
for (const text of sourceStrings) {
  let key = slug(text);
  let n = 2;
  while (usedKeys.has(key)) {
    key = `${slug(text)}-${n}`;
    n += 1;
  }
  usedKeys.add(key);
  sourceKeyByString.set(text, key);
}

const sourceKey = (text) => (text ? sourceKeyByString.get(text) ?? null : null);

const chunks = [];
function addChunk(docId, kind, title, body, sourceText) {
  chunks.push({
    doc_id: docId,
    kind,
    lang: "all",
    title: title ?? null,
    body,
    source_key: sourceKey(sourceText),
    source_text: sourceText ?? null,
  });
}

db.exec("BEGIN");
try {
  const tables = [
    "sources", "statistics", "helplines", "laws", "health_topics",
    "health_qa", "scholarships", "programs", "learning_paths",
    "islamic_rights", "stay_in_school", "chunks",
  ];
  for (const table of tables) db.exec(`DELETE FROM ${table}`);

  // sources
  const insertSource = db.prepare(
    "INSERT INTO sources (key, title, url, verified, note) VALUES (?, ?, NULL, 0, NULL)",
  );
  for (const text of sourceStrings) {
    insertSource.run(sourceKeyByString.get(text), text);
  }

  // statistics
  const insertStat = db.prepare(
    "INSERT INTO statistics (id, value, text_en, text_ro, text_ur, source, source_key) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  for (const s of statistics.statistics) {
    insertStat.run(s.id, s.value, s.text_en, s.text_ro, s.text_ur, s.source, sourceKey(s.source));
    addChunk(s.id, "statistic", s.id, joinText(s.text_en, s.text_ro, s.text_ur), s.source);
  }

  // helplines (no source field in the JSON)
  const insertHelpline = db.prepare(
    "INSERT INTO helplines (id, name_en, name_ro, name_ur, number, tel, province, category, org_en, hours_en, hours_ro, hours_ur) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const h of helplines.helplines) {
    insertHelpline.run(
      h.id, h.name_en, h.name_ro, h.name_ur, h.number, h.tel,
      h.province, h.category, h.org_en, h.hours_en, h.hours_ro, h.hours_ur,
    );
    addChunk(
      h.id, "helpline", h.name_en,
      joinText(h.name_en, h.name_ro, h.name_ur, h.category, h.hours_en, h.hours_ro, h.hours_ur),
      null,
    );
  }

  // laws
  const insertLaw = db.prepare(
    "INSERT INTO laws (id, category, law_en, law_ro, law_ur, section_en, province_en, province_ro, province_ur, min_age_female, min_age_male, penalty_en, penalty_ro, penalty_ur, source, source_key, extra_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );

  // Constitution, Penal Code and other laws share one shape: a title, a
  // reference, and a plain-language text. The title goes in law_en/ro/ur,
  // the reference in section_en, and the text in extra_json as JSON.
  for (const [group, category] of [
    ["constitution", "constitution"],
    ["penalCode", "penal_code"],
    ["otherLaws", "other_law"],
  ]) {
    for (const item of laws[group]) {
      insertLaw.run(
        item.id, category, item.title_en, item.title_ro, item.title_ur,
        item.ref_en, null, null, null, null, null, null, null, null,
        item.source, sourceKey(item.source),
        JSON.stringify({ text_en: item.text_en, text_ro: item.text_ro, text_ur: item.text_ur }),
      );
      addChunk(
        item.id, "law", item.title_en,
        joinText(item.title_en, item.title_ro, item.title_ur, item.text_en, item.text_ro, item.text_ur),
        item.source,
      );
    }
  }

  // Child marriage laws: act name, section, province, ages, penalty.
  for (const item of laws.childMarriage) {
    insertLaw.run(
      item.id, "child_marriage", item.law_en, item.law_ro, item.law_ur,
      item.section_en, item.province_en, item.province_ro, item.province_ur,
      item.minAgeFemale, item.minAgeMale,
      item.penalty_en, item.penalty_ro, item.penalty_ur,
      item.source, sourceKey(item.source), null,
    );
    addChunk(
      item.id, "law", item.law_en,
      joinText(item.law_en, item.law_ro, item.law_ur, item.penalty_en, item.penalty_ro, item.penalty_ur),
      item.source,
    );
  }

  // Harassment steps: numbered steps with trilingual text, no source.
  for (const step of laws.harassmentSteps) {
    const id = `harassment-step-${step.step}`;
    insertLaw.run(
      id, "harassment_step", step.text_en, step.text_ro, step.text_ur,
      `Step ${step.step}`, null, null, null, null, null, null, null, null,
      null, null, null,
    );
    addChunk(id, "harassment_step", `Step ${step.step}`, joinText(step.text_en, step.text_ro, step.text_ur), null);
  }

  // health topics
  const insertTopic = db.prepare(
    "INSERT INTO health_topics (id, title_en, title_ro, title_ur, body_en, body_ro, body_ur, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const t of health.topics) {
    insertTopic.run(t.id, t.title_en, t.title_ro, t.title_ur, t.body_en, t.body_ro, t.body_ur, t.source);
    addChunk(
      t.id, "topic", t.title_en,
      joinText(t.title_en, t.title_ro, t.title_ur, t.body_en, t.body_ro, t.body_ur),
      t.source,
    );
  }

  // health qa, keywords stored as JSON text
  const insertQa = db.prepare(
    "INSERT INTO health_qa (id, question_en, question_ro, question_ur, answer_en, answer_ro, answer_ur, keywords, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const q of health.qa) {
    insertQa.run(
      q.id, q.question_en, q.question_ro, q.question_ur,
      q.answer_en, q.answer_ro, q.answer_ur,
      JSON.stringify(q.keywords), q.source,
    );
    addChunk(
      q.id, "qa", q.question_en,
      joinText(q.question_en, q.question_ro, q.question_ur, q.answer_en, q.answer_ro, q.answer_ur),
      q.source,
    );
  }

  // scholarships
  const insertScholarship = db.prepare(
    "INSERT INTO scholarships (id, name_en, name_ro, name_ur, level_en, level_ro, level_ur, covers_en, covers_ro, covers_ur, fields_en, fields_ro, fields_ur, funder_en, funder_ro, funder_ur, ielts_en, ielts_ro, ielts_ur, status_en, status_ro, status_ur, link, link_label_en, source, source_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const s of education.scholarships) {
    insertScholarship.run(
      s.id, s.name_en, s.name_ro, s.name_ur,
      s.level_en, s.level_ro, s.level_ur,
      s.covers_en, s.covers_ro, s.covers_ur,
      s.fields_en, s.fields_ro, s.fields_ur,
      s.funder_en, s.funder_ro, s.funder_ur,
      s.ielts_en, s.ielts_ro, s.ielts_ur,
      s.status_en, s.status_ro, s.status_ur,
      s.link, s.linkLabel_en, s.source, sourceKey(s.source),
    );
    addChunk(
      s.id, "scholarship", s.name_en,
      joinText(
        s.name_en, s.name_ro, s.name_ur,
        s.level_en, s.level_ro, s.level_ur,
        s.covers_en, s.covers_ro, s.covers_ur,
        s.fields_en, s.fields_ro, s.fields_ur,
        s.funder_en, s.funder_ro, s.funder_ur,
        s.ielts_en, s.ielts_ro, s.ielts_ur,
        s.status_en, s.status_ro, s.status_ur,
      ),
      s.source,
    );
  }

  // programs
  const insertProgram = db.prepare(
    "INSERT INTO programs (id, name_en, name_ro, name_ur, org_en, org_ro, org_ur, detail_en, detail_ro, detail_ur, link, link_label_en, source, source_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const p of education.programs) {
    insertProgram.run(
      p.id, p.name_en, p.name_ro, p.name_ur,
      p.org_en, p.org_ro, p.org_ur,
      p.detail_en, p.detail_ro, p.detail_ur,
      p.link, p.linkLabel_en, p.source, sourceKey(p.source),
    );
    addChunk(
      p.id, "program", p.name_en,
      joinText(p.name_en, p.name_ro, p.name_ur, p.org_en, p.org_ro, p.org_ur, p.detail_en, p.detail_ro, p.detail_ur),
      p.source,
    );
  }

  // learning paths, steps stored as JSON text arrays (no source in JSON)
  const insertPath = db.prepare(
    "INSERT INTO learning_paths (id, title_en, title_ro, title_ur, steps_en, steps_ro, steps_ur) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  for (const p of education.learningPaths) {
    insertPath.run(
      p.id, p.title_en, p.title_ro, p.title_ur,
      JSON.stringify(p.steps_en), JSON.stringify(p.steps_ro), JSON.stringify(p.steps_ur),
    );
    addChunk(
      p.id, "learning_path", p.title_en,
      joinText(p.title_en, p.title_ro, p.title_ur, ...p.steps_en, ...p.steps_ro, ...p.steps_ur),
      null,
    );
  }

  // stay in school, facts and pressure stored as JSON text arrays
  const stay = education.stayInSchool;
  db.prepare(
    "INSERT INTO stay_in_school (id, title_en, title_ro, title_ur, facts_en, facts_ro, facts_ur, pressure_en, pressure_ro, pressure_ur) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(
    "stay-in-school", stay.title_en, stay.title_ro, stay.title_ur,
    JSON.stringify(stay.facts_en), JSON.stringify(stay.facts_ro), JSON.stringify(stay.facts_ur),
    JSON.stringify(stay.pressure_en), JSON.stringify(stay.pressure_ro), JSON.stringify(stay.pressure_ur),
  );

  // islamic rights sections, items stored as JSON text.
  // Each item keeps its ref and its trilingual text.
  const insertRight = db.prepare(
    "INSERT INTO islamic_rights (id, title_en, title_ro, title_ur, items) VALUES (?, ?, ?, ?, ?)",
  );
  for (const section of islamicRights.sections) {
    insertRight.run(
      section.id, section.title_en, section.title_ro, section.title_ur,
      JSON.stringify(section.items),
    );
    const itemText = section.items.flatMap((item) => [item.ref, item.text_en, item.text_ro, item.text_ur]);
    addChunk(
      section.id, "islamic_right", section.title_en,
      joinText(section.title_en, section.title_ro, section.title_ur, ...itemText),
      null,
    );
  }

  // Asma Jahangir note: a single note item, kept as its own row.
  const asma = islamicRights.asmaNote;
  insertRight.run("asma-note", asma.title_en, asma.title_ro, asma.title_ur, null);
  addChunk(
    "asma-note", "islamic_right", asma.title_en,
    joinText(asma.title_en, asma.title_ro, asma.title_ur, asma.text_en, asma.text_ro, asma.text_ur),
    null,
  );

  // chunks, one per content item
  const insertChunk = db.prepare(
    "INSERT INTO chunks (doc_id, kind, lang, title, body, source_key, source_text) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  for (const c of chunks) {
    insertChunk.run(c.doc_id, c.kind, c.lang, c.title, c.body, c.source_key, c.source_text);
  }

  db.exec("COMMIT");
} catch (err) {
  db.exec("ROLLBACK");
  throw err;
}

const counts = {};
for (const row of db.prepare(
  "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
).all()) {
  counts[row.name] = db.prepare(`SELECT COUNT(*) AS n FROM ${row.name}`).get().n;
}

console.log(`Seeded ${DB_PATH}`);
for (const [table, n] of Object.entries(counts)) {
  console.log(`${table}: ${n}`);
}
db.close();
