// Apply verified official source URLs to the sources table.
// Reads server/db/verified-sources.json and, for each entry marked
// verified:true, sets url, verified=1 and note on the sources row whose
// title exactly matches the entry's source_text (the exact source string
// from content/*.json). Unverified entries get only their note recorded;
// their url stays NULL so the app never links to an unconfirmed source.
// Safe to re-run. Run after every re-seed: node server/db/seed.js && node server/db/apply-verified-sources.js
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "haqq.db");
const verifiedPath = path.join(__dirname, "verified-sources.json");

const entries = JSON.parse(readFileSync(verifiedPath, "utf8"));
const db = new DatabaseSync(dbPath);

const byTitle = db.prepare("UPDATE sources SET url = ?, verified = 1, note = ? WHERE title = ?");
const noteOnly = db.prepare("UPDATE sources SET note = ? WHERE title = ? AND url IS NULL");

let updated = 0;
let noted = 0;
let missing = [];
for (const e of entries) {
  if (!e.source_text) {
    missing.push(`${e.key}: no source_text`);
    continue;
  }
  if (e.verified && e.url) {
    const r = byTitle.run(e.url, e.note || null, e.source_text);
    if (r.changes === 1) updated += 1;
    else missing.push(`${e.key}: no sources row titled "${e.source_text}"`);
  } else {
    const r = noteOnly.run(e.note || null, e.source_text);
    if (r.changes === 1) noted += 1;
    else missing.push(`${e.key}: no sources row titled "${e.source_text}"`);
  }
}

const counts = db.prepare("SELECT COUNT(*) AS n FROM sources WHERE verified = 1").get();
console.log(`verified URLs applied: ${updated}`);
console.log(`unverified notes recorded: ${noted}`);
console.log(`sources rows marked verified: ${counts.n}`);
if (missing.length > 0) {
  console.log("NOT MATCHED (check source_text):");
  for (const m of missing) console.log(`  - ${m}`);
}
db.close();
