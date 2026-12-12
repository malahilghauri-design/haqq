import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { getChildMarriageLaw, listProvinces, isEighteenForBoth } from "../client/src/lib/lawChecker.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const laws = JSON.parse(readFileSync(path.join(root, "content", "laws.json"), "utf8"));

const expected = {
  "cm-sindh": { male: 18, female: 18, law: /Sindh Child Marriages Restraint Act, 2013/ },
  "cm-ict": { male: 18, female: 18, law: /ICT Child Marriage Restraint Act, 2025/ },
  "cm-punjab": { male: 18, female: 18, law: /Punjab Child Marriage Restraint Act, 2026/ },
  "cm-balochistan": { male: 18, female: 18, law: /Balochistan Child Marriages Restraint Act, 2025/ },
  "cm-kp": { male: 18, female: 16, law: /Child Marriage Restraint Act, 1929/ },
};

for (const [id, want] of Object.entries(expected)) {
  test(`law checker: ${id} returns age ${want.female}/${want.male} and the right law`, () => {
    const r = getChildMarriageLaw(laws, id);
    assert.ok(r, "expected a result");
    assert.equal(r.minAgeMale, want.male);
    assert.equal(r.minAgeFemale, want.female);
    assert.match(r.law_en, want.law);
    assert.ok(r.source.length > 0, "law must carry a source");
  });
}

test("law checker: Sindh, ICT, Punjab and Balochistan are 18 for both", () => {
  for (const id of ["cm-sindh", "cm-ict", "cm-punjab", "cm-balochistan"]) {
    assert.equal(isEighteenForBoth(laws, id), true, id);
  }
});

test("law checker: Khyber Pakhtunkhwa is not 18 for both", () => {
  assert.equal(isEighteenForBoth(laws, "cm-kp"), false);
});

test("law checker: unverified provinces return null ages and say so", () => {
  for (const id of ["cm-gb", "cm-ajk"]) {
    const r = getChildMarriageLaw(laws, id);
    assert.ok(r, "expected a result entry");
    assert.equal(r.minAgeMale, null);
    assert.equal(r.minAgeFemale, null);
    assert.equal(r.verified, false);
  }
});

test("law checker: unknown province returns null", () => {
  assert.equal(getChildMarriageLaw(laws, "cm-nowhere"), null);
});

test("law checker: province list covers all five verified provinces", () => {
  const ids = listProvinces(laws).map((p) => p.id);
  for (const id of Object.keys(expected)) assert.ok(ids.includes(id), id);
});
