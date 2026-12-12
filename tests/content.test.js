import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { isValidTel } from "../client/src/lib/helpers.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "content");
const helplines = JSON.parse(readFileSync(path.join(contentDir, "helplines.json"), "utf8"));

test("every helpline has a valid tel: number and no empty fields", () => {
  assert.ok(helplines.helplines.length >= 15, "expected at least 15 helplines");
  for (const h of helplines.helplines) {
    assert.ok(h.id, "id missing");
    assert.ok(h.name_en && h.name_en.trim(), `${h.id}: name_en empty`);
    assert.ok(h.province && h.province.trim(), `${h.id}: province empty`);
    assert.ok(h.category && h.category.trim(), `${h.id}: category empty`);
    assert.ok(h.number && h.number.trim(), `${h.id}: number empty`);
    assert.ok(h.tel && h.tel.trim(), `${h.id}: tel empty`);
    assert.ok(isValidTel(h.tel), `${h.id}: tel "${h.tel}" is not a valid dial string`);
    assert.ok(h.hours_en && h.hours_en.trim(), `${h.id}: hours_en empty`);
  }
});

test("emergency numbers are present", () => {
  const tels = new Set(helplines.helplines.map((h) => h.tel));
  for (const n of ["15", "1122", "1099", "1043", "1094"]) {
    assert.ok(tels.has(n), `missing emergency helpline ${n}`);
  }
});

test("every content JSON file parses and has no em dash or en dash in user-facing strings", () => {
  const bad = [];
  function scan(value, where) {
    if (typeof value === "string") {
      if (value.includes("—") || value.includes("–")) bad.push(`${where}: ${value.slice(0, 60)}`);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => scan(v, `${where}[${i}]`));
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) scan(v, `${where}.${k}`);
    }
  }
  for (const file of readdirSync(contentDir).filter((f) => f.endsWith(".json"))) {
    const data = JSON.parse(readFileSync(path.join(contentDir, file), "utf8"));
    scan(data, file);
  }
  assert.deepEqual(bad, [], "em/en dashes found in content");
});

test("statistics all carry a source", () => {
  const stats = JSON.parse(readFileSync(path.join(contentDir, "statistics.json"), "utf8"));
  assert.ok(stats.statistics.length >= 10);
  for (const s of stats.statistics) {
    assert.ok(s.text_en && s.text_en.trim(), `${s.id}: text empty`);
    assert.ok(s.source && s.source.trim(), `${s.id}: source empty`);
    assert.ok(s.value && s.value.trim(), `${s.id}: value empty`);
  }
});

test("health topics and QA pairs all carry a source", () => {
  const health = JSON.parse(readFileSync(path.join(contentDir, "health.json"), "utf8"));
  for (const t of health.topics) assert.ok(t.source, `${t.id}: source empty`);
  for (const q of health.qa) assert.ok(q.source, `${q.id}: source empty`);
});

test("scholarships never print an unverified deadline", () => {
  const edu = JSON.parse(readFileSync(path.join(contentDir, "education.json"), "utf8"));
  for (const s of edu.scholarships) {
    assert.ok(s.status_en, `${s.id}: status empty`);
    assert.ok(!/deadline/i.test(s.status_en) || /not verified|closed 31 August 2026|expected/i.test(s.status_en),
      `${s.id}: status mentions a deadline without verification wording`);
  }
});
