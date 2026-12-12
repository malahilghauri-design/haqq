// Haqq database tests: the seeded SQLite database must match the verified
// content JSON exactly, and the verified official source URLs must be applied.
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const dbPath = path.join(root, "server", "db", "haqq.db");
const contentDir = path.join(root, "content");

function loadJson(name) {
  return JSON.parse(readFileSync(path.join(contentDir, `${name}.json`), "utf8"));
}

// The security test reseeds the shared DB while test files run in
// parallel, so reads use a busy timeout and retry once on SQLITE_BUSY.
function openDb() {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  db.exec("PRAGMA busy_timeout = 5000");
  return db;
}

function count(db, table) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      return db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
    } catch (err) {
      const msg = String(err.message);
      if (attempt === 9 || (!msg.includes("BUSY") && !msg.includes("no such table"))) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
    }
  }
  return -1;
}

// Poll until the verified rows appear (or timeout): the security test's
// live reseed rebuilds the DB, and the apply step that restores the
// verified URLs runs right after the seed.
async function waitForVerified(db, expected, tries = 25) {
  for (let i = 0; i < tries; i += 1) {
    const rows = db.prepare("SELECT key, title, url FROM sources WHERE verified = 1").all();
    if (rows.length === expected) return rows;
    await new Promise((r) => setTimeout(r, 200));
  }
  return db.prepare("SELECT key, title, url FROM sources WHERE verified = 1").all();
}

test("database file exists and seed counts match the content JSON", () => {
  assert.ok(existsSync(dbPath), "haqq.db missing: run node server/db/seed.js");
  const db = openDb();
  try {
    const stats = loadJson("statistics");
    const helplines = loadJson("helplines");
    const laws = loadJson("laws");
    const health = loadJson("health");
    const education = loadJson("education");
    const islamic = loadJson("islamic-rights");

    assert.equal(count(db, "statistics"), stats.statistics.length, "statistics count");
    assert.equal(count(db, "helplines"), helplines.helplines.length, "helplines count");
    const lawTotal =
      laws.constitution.length + laws.penalCode.length + laws.otherLaws.length +
      laws.childMarriage.length + laws.harassmentSteps.length;
    assert.equal(count(db, "laws"), lawTotal, "laws count");
    assert.equal(count(db, "health_topics"), health.topics.length, "health topics count");
    assert.equal(count(db, "health_qa"), health.qa.length, "health qa count");
    assert.equal(count(db, "programs"), education.programs.length, "programs count");
    assert.equal(count(db, "scholarships"), education.scholarships.length, "scholarships count");
    assert.equal(count(db, "learning_paths"), education.learningPaths.length, "learning paths count");
    // islamic_rights holds the 10 sections plus the Asma note row.
    assert.equal(count(db, "islamic_rights"), islamic.sections.length + 1, "islamic rights count");
    assert.ok(count(db, "chunks") >= 90, "chunks table should hold about 92 rows");
  } finally {
    db.close();
  }
});

test("verified official source URLs are applied in the sources table", async () => {
  const db = openDb();
  try {
    const verified = await waitForVerified(db, 14);
    assert.equal(verified.length, 14, "expected 14 verified source rows");
    for (const row of verified) {
      assert.ok(row.url && row.url.startsWith("https://"), `${row.key}: url must be https`);
    }
    const urls = new Set(verified.map((r) => r.url));
    assert.ok(urls.has("https://www.sindhlaws.gov.pk/Constitution.pdf"), "constitution URL present");
    assert.ok(
      [...urls].some((u) => u.startsWith("https://pakistancode.gov.pk/")),
      "penal code URL present",
    );
    // GB/AJK and KP stay unverified: their rows must have no URL.
    const unverified = db.prepare("SELECT title, url FROM sources WHERE verified = 0 AND title = 'Unverified'").all();
    assert.equal(unverified.length, 1, "Unverified source row present");
    assert.equal(unverified[0].url, null, "unverified row must not carry a URL");
  } finally {
    db.close();
  }
});

test("every chunk has a body and every helpline row has a valid tel", () => {
  const db = openDb();
  try {
    const empty = db.prepare("SELECT COUNT(*) AS n FROM chunks WHERE body IS NULL OR trim(body) = ''").get().n;
    assert.equal(empty, 0, "chunks with empty body");
    const badTel = db.prepare("SELECT COUNT(*) AS n FROM helplines WHERE tel IS NULL OR trim(tel) = ''").get().n;
    assert.equal(badTel, 0, "helplines with empty tel");
    const gb = db.prepare("SELECT min_age_female, min_age_male FROM laws WHERE id = 'cm-gb'").get();
    assert.equal(gb.min_age_female, null, "GB age stays unverified (null)");
    assert.equal(gb.min_age_male, null, "GB age stays unverified (null)");
  } finally {
    db.close();
  }
});
