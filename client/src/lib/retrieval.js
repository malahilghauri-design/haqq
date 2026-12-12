// Citation-checked retrieval for Haqq.
// Answers come only from the verified content in content/health.json.
// Every answer carries its source. Out-of-scope questions are refused.

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "am", "be", "been", "do",
  "does", "did", "what", "how", "why", "when", "where", "who", "which",
  "i", "my", "me", "you", "your", "we", "our", "it", "its", "in", "on",
  "of", "to", "for", "and", "or", "with", "can", "could", "should",
  "please", "tell", "give", "about", "kya", "hai", "ka", "ki", "ke",
  "kaisa", "kaise", "kitne", "kitni", "mujhe", "meri", "mera", "aur",
]);

export function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function docText(doc, lang) {
  const pick = (obj, key) => obj[`${key}_${lang}`] || obj[`${key}_en`] || "";
  const parts = [
    pick(doc, "question"),
    pick(doc, "title"),
    pick(doc, "answer"),
    pick(doc, "body"),
    (doc.keywords || []).join(" "),
  ];
  return parts.join(" ");
}

// Build the searchable document list once per content load.
export function buildIndex(health) {
  const docs = [];
  for (const q of health.qa || []) {
    docs.push({ id: q.id, kind: "qa", ref: q });
  }
  for (const t of health.topics || []) {
    docs.push({ id: t.id, kind: "topic", ref: t });
  }
  const df = new Map();
  const docTokens = docs.map((doc) => {
    const tokens = tokenize(docText(doc.ref, "en") + " " + docText(doc.ref, "ro"));
    const unique = new Set(tokens);
    for (const t of unique) df.set(t, (df.get(t) || 0) + 1);
    return tokens;
  });
  const n = docs.length;
  const idf = new Map();
  for (const [t, d] of df) idf.set(t, Math.log(1 + n / d));
  return { docs, docTokens, idf };
}

export function answerQuestion(index, question, lang = "en") {
  const queryTokens = tokenize(question);
  if (queryTokens.length === 0) return null;
  let best = null;
  let bestScore = 0;
  index.docs.forEach((doc, i) => {
    const tokens = index.docTokens[i];
    const counts = new Map();
    for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);
    let score = 0;
    let overlap = 0;
    for (const q of new Set(queryTokens)) {
      if (counts.has(q)) {
        overlap += 1;
        score += (index.idf.get(q) || 1) * (1 + Math.log(counts.get(q)));
      }
    }
    // Require at least one real content-word overlap, and normalise by length.
    score = overlap > 0 ? score / Math.sqrt(tokens.length) : 0;
    if (score > bestScore) {
      bestScore = score;
      best = doc;
    }
  });
  // Threshold tuned so sample in-scope questions pass and off-topic ones refuse.
  if (!best || bestScore < 0.08) return null;
  const ref = best.ref;
  const pick = (key) => ref[`${key}_${lang}`] || ref[`${key}_en`] || "";
  return {
    id: best.id,
    kind: best.kind,
    answer: pick("answer") || pick("body"),
    source: ref.source,
    score: Number(bestScore.toFixed(3)),
  };
}
