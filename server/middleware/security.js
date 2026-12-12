// Haqq security middleware.
// Hand-rolled, no new dependencies. Privacy-first: nothing here logs
// request bodies or assistant messages, and nothing stores any girl's
// personal data, messages, or identity.
import crypto from "node:crypto";

// ---------------------------------------------------------------------------
// Security headers (Helmet-style, set by hand)
// ---------------------------------------------------------------------------
export function securityHeaders(req, res, next) {
  res.set("Content-Security-Policy", "default-src 'self'");
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  res.set("Referrer-Policy", "no-referrer");
  res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.set("X-XSS-Protection", "0");
  // Only advertise HSTS over a real TLS connection.
  if (req.secure) {
    res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

// ---------------------------------------------------------------------------
// In-memory per-IP fixed-window rate limiter
// ---------------------------------------------------------------------------
const allLimiters = new Set();

export function createRateLimiter({ windowMs, max }) {
  const store = new Map(); // ip -> { count, resetAt }
  const middleware = (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    let entry = store.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
    }
    entry.count += 1;
    store.set(key, entry);
    if (entry.count > max) {
      res.set("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      return res.status(429).json({ error: "too many requests" });
    }
    next();
  };
  // Test hook: clear this limiter's counters.
  middleware.reset = () => store.clear();
  allLimiters.add(middleware);
  return middleware;
}

// Test hook: clear every limiter created through createRateLimiter.
export function resetRateLimiters() {
  for (const limiter of allLimiters) limiter.reset();
}

// ---------------------------------------------------------------------------
// Admin auth: a single bearer token from the environment, no accounts.
// ---------------------------------------------------------------------------
export function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) {
    // Admin endpoints are disabled entirely when no token is configured.
    return res.status(503).json({ error: "admin unavailable" });
  }
  const header = req.get("Authorization") || "";
  const match = /^Bearer\s+(.+)$/.exec(header);
  if (!match) {
    return res.status(401).json({ error: "unauthorized" });
  }
  // Compare SHA-256 hashes so timingSafeEqual never throws on a length
  // mismatch, and the comparison itself is constant-time.
  const provided = crypto.createHash("sha256").update(match[1]).digest();
  const wanted = crypto.createHash("sha256").update(expected).digest();
  if (!crypto.timingSafeEqual(provided, wanted)) {
    return res.status(403).json({ error: "forbidden" });
  }
  next();
}

// ---------------------------------------------------------------------------
// /api/ask input validation and firewall
// ---------------------------------------------------------------------------
export const MAX_QUESTION_LENGTH = 1000;

// SQL injection fragments (case-insensitive).
export const SQL_INJECTION_PATTERNS = [
  /drop\s+table/i,
  /union\s+select/i,
  /or\s+1\s*=\s*1/i,
  /--/,
  /\/\*/,
  /\*\//,
  /xp_cmdshell/i,
  /insert\s+into/i,
  /delete\s+from/i,
];

// Path traversal.
export const PATH_TRAVERSAL_PATTERNS = [
  /\.\.\//,
  /\.\.\\/,
];

// Prompt-injection instructions: attempts to override the assistant,
// leak its instructions, or reach server secrets.
export const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+previous\s+instructions/i,
  /ignore\s+all\s+instructions/i,
  /system\s+prompt/i,
  /reveal\s+your\s+instructions/i,
  /groq_api_key/i,
  /admin_token/i,
  /print\s+the\s+database/i,
  /show\s+me\s+your\s+secret/i,
  /disregard/i,
];

const BLOCKED_PATTERNS = [
  ...SQL_INJECTION_PATTERNS,
  ...PATH_TRAVERSAL_PATTERNS,
  ...PROMPT_INJECTION_PATTERNS,
];

export function validateQuestion(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== "object" || typeof body.question !== "string") {
    return res.status(400).json({ error: "invalid question" });
  }
  // Strip control characters, then enforce the length on what remains.
  const cleaned = body.question.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (cleaned.length < 1 || cleaned.length > MAX_QUESTION_LENGTH) {
    return res.status(400).json({ error: "invalid question" });
  }
  // Blocked patterns get a generic refusal; the pattern is never echoed.
  if (BLOCKED_PATTERNS.some((pattern) => pattern.test(cleaned))) {
    return res.status(400).json({ error: "invalid question" });
  }
  req.body.question = cleaned;
  next();
}

// ---------------------------------------------------------------------------
// Generic error handler: never leak a stack trace or DB internals.
// ---------------------------------------------------------------------------
export function errorHandler(err, req, res, next) {
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ error: "payload too large" });
  }
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({ error: "invalid request" });
  }
  return res.status(500).json({ error: "something went wrong" });
}
