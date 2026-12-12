// Haqq server: a small Express app that serves the API and the built
// React frontend. The app itself is offline-first: all content is
// bundled into the frontend, and no request leaves the user's device
// at runtime except loading the app itself.
//
// Privacy-first: no user accounts, no server-side storage of any
// girl's personal data, messages, or identity. The assistant chat is
// stateless per request. Request bodies and assistant messages are
// never logged; the access log records method, path, status, and
// timestamp only. Secrets (ADMIN_TOKEN, GROQ_API_KEY) come only from
// environment variables, never from code or the client bundle.
import express from "express";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  securityHeaders,
  createRateLimiter,
  requireAdmin,
  validateQuestion,
  errorHandler,
} from "./middleware/security.js";
import { createAskRouter } from "./rag.js";

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const app = express();
export default app;
// Do not advertise the framework in responses.
app.disable("x-powered-by");
const PORT = process.env.PORT || 3000;
const DIST = path.join(__dirname, "..", "client", "dist");
const CONTENT = path.join(__dirname, "..", "content");
const DB_PATH = path.join(__dirname, "db", "haqq.db");
const SEED_PATH = path.join(__dirname, "db", "seed.js");
const APPLY_PATH = path.join(__dirname, "db", "apply-verified-sources.js");

// Security headers on every response.
app.use(securityHeaders);

// Minimal access log: method, path, status, timestamp. Never bodies.
// Capture method/path now: mounted middleware rewrites req.url while
// handling, so reading them at finish time would log a wrong path.
app.use((req, res, next) => {
  const method = req.method;
  const path = req.path;
  res.on("finish", () => {
    console.log(`${new Date().toISOString()} ${method} ${path} ${res.statusCode}`);
  });
  next();
});

// JSON bodies only, capped at 10kb; oversized payloads get a 413.
app.use(express.json({ limit: "10kb" }));

// Rate limits: a looser general limit on all /api routes, and a
// stricter one on /api/ask (the route itself lands later; the limiter
// is mounted now so it applies as soon as it does).
const apiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 300 });
const askLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 60 });
app.use("/api", apiLimiter);
app.use("/api/ask", askLimiter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "haqq", version: "1.0.0" });
});

// Read-only API over the same verified content files the app bundles.
app.get("/api/content/:name", async (req, res) => {
  const allowed = [
    "statistics", "helplines", "laws", "health", "education",
    "islamic-rights", "strings",
  ];
  if (!allowed.includes(req.params.name)) {
    return res.status(404).json({ error: "unknown content" });
  }
  try {
    const text = await readFile(path.join(CONTENT, `${req.params.name}.json`), "utf8");
    res.type("application/json").send(text);
  } catch {
    res.status(500).json({ error: "content unavailable" });
  }
});

// RAG assistant: POST /api/ask and POST /api/assistant. The ask rate
// limiter is already mounted on /api/ask above, so only the input
// validation middleware is passed in here.
app.use("/api", createAskRouter({ dbPath: DB_PATH, validateQuestion }));

// --- Admin endpoints (all behind requireAdmin; no user accounts) ---

// Rebuild haqq.db from the verified content JSON via the seed script,
// then re-apply the verified official source URLs (a re-seed wipes them).
app.post("/api/admin/reseed", requireAdmin, async (_req, res) => {
  if (!existsSync(SEED_PATH)) {
    return res.status(503).json({ error: "reseed unavailable" });
  }
  try {
    await execFileAsync(process.execPath, [SEED_PATH], { timeout: 60000 });
    if (existsSync(APPLY_PATH)) {
      await execFileAsync(process.execPath, [APPLY_PATH], { timeout: 60000 });
    }
    return res.json({ ok: true, reseeded: true });
  } catch {
    return res.status(500).json({ error: "reseed failed" });
  }
});

// Placeholder: reload cached content. Nothing is cached server-side yet.
app.post("/api/admin/reload", requireAdmin, (_req, res) => {
  res.json({ ok: true, reloaded: true });
});

// Status only. Nothing secret is ever returned here.
app.get("/api/admin/status", requireAdmin, (_req, res) => {
  res.json({
    ok: true,
    admin: true,
    llmConfigured: Boolean(process.env.GROQ_API_KEY),
    dbPresent: existsSync(DB_PATH),
  });
});

app.use(express.static(DIST));
// Single-page app fallback: hash routes are client-side, so any
// unknown path serves the built index.
app.get("*", (_req, res) => {
  res.sendFile(path.join(DIST, "index.html"));
});

// Generic error handler last: no stack traces, no DB internals.
app.use(errorHandler);

// Only start listening when run directly (`node server.js`).
// Importing the app (e.g. from tests) must not start a server.
const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  app.listen(PORT, () => {
    console.log(`Haqq running at http://localhost:${PORT}`);
  });
}
