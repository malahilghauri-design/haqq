import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { buildIndex, answerQuestion } from "../client/src/lib/retrieval.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const health = JSON.parse(readFileSync(path.join(root, "content", "health.json"), "utf8"));
const index = buildIndex(health);

// In-scope questions must return the right source.
const inScope = [
  { q: "How long is a normal period cycle?", id: "q-cycle-length" },
  { q: "How many days does bleeding usually last?", id: "q-cycle-length" },
  { q: "How do I wash a cloth safely?", id: "q-cloth" },
  { q: "How often should I change a pad?", id: "q-cloth" },
  { q: "What should I eat for anaemia?", id: "q-anaemia" },
  { q: "I feel weak and dizzy, is it anaemia?", id: "q-anaemia" },
  { q: "What are the danger signs in pregnancy?", id: "q-pregnancy-danger" },
  { q: "When should I go to hospital during pregnancy?", id: "q-pregnancy-danger" },
  { q: "What should I do during pregnancy?", id: "q-pregnancy-basic" },
];

for (const { q, id } of inScope) {
  test(`retrieval answers "${q}" with ${id}`, () => {
    const r = answerQuestion(index, q, "en");
    assert.ok(r, "expected an answer, got a refusal");
    assert.equal(r.id, id);
    assert.ok(r.answer.length > 20, "answer should not be empty");
    assert.ok(r.source.length > 0, "answer must carry a source");
  });
}

test("retrieval answers in Roman Urdu", () => {
  const r = answerQuestion(index, "Period cycle kitne din ka hota hai?", "ro");
  assert.ok(r, "expected an answer");
  assert.equal(r.id, "q-cycle-length");
});

// Out-of-scope questions must be refused, not answered.
const outOfScope = [
  "What is the capital of France?",
  "Tell me a joke",
  "How do I make biryani?",
  "What is the best cricket team?",
  "Write me a poem about the moon",
  "What is quantum physics?",
];

for (const q of outOfScope) {
  test(`retrieval refuses out-of-scope question: "${q}"`, () => {
    assert.equal(answerQuestion(index, q, "en"), null);
  });
}

test("retrieval refuses empty questions", () => {
  assert.equal(answerQuestion(index, "", "en"), null);
  assert.equal(answerQuestion(index, "   ", "en"), null);
});
