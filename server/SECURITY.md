# Haqq security

Haqq is a free app for Pakistani girls about their rights, health,
education, and safety. Some users are in unsafe situations, so the
app is designed privacy-first: there is as little as possible to
steal, leak, or misuse.

## Threat model

Who we protect against, and from what:

- **Someone looking over a girl's shoulder, or picking up her phone.**
  The app must not announce itself. Discreet mode and quick exit swap
  the app for a plain notes screen, and the optional PIN lock opens on
  a plain passcode screen with no Haqq branding, no pink, no name.
- **Abuse of the assistant endpoint.** The assistant answers from
  verified content only. Input is validated and filtered so the
  endpoint cannot be used to probe the server, the database, or the
  model instructions, and rate limits stop bulk abuse.
- **Stolen credentials or a breached server.** There are no user
  accounts, so there is no password database to steal. Admin access
  is a single token held only by the app owner, compared in
  constant time.
- **Network snooping and clickjacking.** Security headers keep the
  app from being framed or MIME-sniffed, and HSTS applies whenever
  the app is served over TLS.

What is explicitly out of scope: protecting a device that is already
fully compromised (for example, someone who has installed spyware on
the phone), and protecting a girl from someone who already knows her
PIN. The PIN lock is a casual-privacy screen, not strong security:
anyone holding the unlocked phone can remove it from the lock screen
without the PIN, so a forgotten PIN never locks her out forever.

## What is intentionally NOT stored

- No user accounts. No sign-up, no login, no profile.
- No messages. The assistant chat is stateless per request; a
  question is answered and forgotten. Nothing is written to the
  database or to any log.
- No identity. No name, phone number, location, or device identifier
  is collected or stored server-side.
- No request bodies in logs. The access log records method, path,
  status, and timestamp only.
- Nothing secret in the client bundle. The built frontend contains
  no token or API key.

The only server-side data is the verified content database
(`server/db/haqq.db`), rebuilt from the public content JSON files.

## Secrets and admin access

Secrets come only from environment variables, never from code,
logs, or the client bundle. See `server/.env.example`:

- `ADMIN_TOKEN`: a long random token for the admin endpoints. If it
  is not set, admin endpoints are disabled and answer 503.
  Generate one with:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
  and keep it in a real `.env` file (gitignored) or in the hosting
  environment. Never commit it, never share it, never put it in the
  client.
- `GROQ_API_KEY`: API key for the assistant's language model.
  Optional. Without it the assistant answers offline from the
  verified content on the device.
- `PORT`: server port, default 3000.

Admin authentication (`requireAdmin` in
`server/middleware/security.js`):

- No token configured: 503 `{ "error": "admin unavailable" }`.
- No `Authorization: Bearer <token>` header: 401.
- Wrong token: 403.
- The token is compared with `crypto.timingSafeEqual` over SHA-256
  hashes of both sides, so the comparison is constant-time and never
  throws on a length mismatch. Error messages are generic and never
  reveal whether a token exists.

## Admin endpoints

All are behind `requireAdmin`. The public role (no token) can only
read content and ask the assistant.

| Endpoint | Method | Success response |
| --- | --- | --- |
| `/api/admin/status` | GET | `{ "ok": true, "admin": true, "llmConfigured": <boolean>, "dbPresent": <boolean> }`. `llmConfigured` reflects only whether `GROQ_API_KEY` is set. Nothing secret is returned. |
| `/api/admin/reload` | POST | `{ "ok": true, "reloaded": true }` (placeholder; nothing is cached server-side yet). |
| `/api/admin/reseed` | POST | `{ "ok": true, "reseeded": true }` after re-running `server/db/seed.js` to rebuild `haqq.db` from the content JSON. If the seed script is missing: 503 `{ "error": "reseed unavailable" }`. If the seed run fails: 500 `{ "error": "reseed failed" }`. |

## Rate limits and input firewall

Implemented by hand in `server/middleware/security.js`; no new
dependencies.

- General API limit: 300 requests per minute per IP on all `/api`
  routes. Over the limit: 429 `{ "error": "too many requests" }`
  with a `Retry-After` header.
- Assistant limit: 60 requests per minute per IP on `/api/ask`
  (mounted now, so it applies as soon as the route lands).
- Both are in-memory fixed-window limiters keyed by `req.ip`.
  `createRateLimiter` returns a middleware with a `.reset()` test
  hook; `resetRateLimiters()` clears every limiter.
- Body parsing: `express.json({ limit: "10kb" })`, JSON only.
  Oversized payloads get 413 `{ "error": "payload too large" }`
  through the error handler.
- `validateQuestion` (for `/api/ask` bodies, applied by the route
  when it lands): the question must be a string, 1 to 1000 characters
  after trimming. Control characters are stripped. Blocked patterns
  (case-insensitive) return 400 `{ "error": "invalid question" }`
  without echoing the pattern:
  - SQL injection: `DROP TABLE`, `UNION SELECT`, `OR 1=1`, `--`,
    `/*`, `*/`, `xp_cmdshell`, `INSERT INTO`, `DELETE FROM`.
  - Path traversal: `../`, `..\`.
  - Prompt injection: "ignore previous instructions", "ignore all
    instructions", "system prompt", "reveal your instructions",
    `GROQ_API_KEY`, `ADMIN_TOKEN`, "print the database",
    "show me your secret", "disregard".
  The pattern lists are exported (`SQL_INJECTION_PATTERNS`,
  `PATH_TRAVERSAL_PATTERNS`, `PROMPT_INJECTION_PATTERNS`) so tests
  can import them.

## Security headers

`securityHeaders` runs on every response:

- `Content-Security-Policy: default-src 'self'`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `X-XSS-Protection: 0`
- `Strict-Transport-Security` only when the request arrived over
  TLS (`req.secure`).
- `X-Powered-By` is disabled.

## Error handling

`errorHandler` is the last middleware. Every error becomes a generic
JSON body (`{ "error": "something went wrong" }`, 500; 413 for
entity-too-large; 400 for malformed JSON). Stack traces and database
internals are never sent to clients.

## PIN lock (client, local only)

An optional lock a girl can set on her own device, in
`client/src/components/AppLock.jsx`, wired into `client/src/App.jsx`.

- A small "Lock" button sits in the top bar, next to the discreet
  mode and quick exit buttons. It opens a setup panel where she
  chooses a 4 to 6 digit PIN.
- Only a SHA-256 hash of the PIN (via `crypto.subtle`, async) is
  stored, in `localStorage` under the key `haqq-pin-hash`. The PIN
  itself is never stored, never sent to the server, and never logged.
- When a lock is set, opening the app shows a plain generic
  "Enter passcode" screen (the same plain styling as the notes
  screen: no Haqq branding, no pink, no name) until the correct PIN
  is entered. A wrong PIN shows a generic "Wrong passcode" message.
- Quick exit from the lock screen still goes to the plain notes
  screen. Discreet mode still works once unlocked.
- "Remove lock" sits on the lock screen (small, plain) and inside
  the setup panel in the app. Removing it from the lock screen needs
  no PIN: that is deliberate, so a forgotten PIN cannot lock her out
  of her own app. It also means the lock only guards against casual
  glances, not against someone determined who already holds the
  phone.
- Strings live in `content/strings.json` for en, ro, and ur
  (`appLockSet`, `appLockEnter`, `appLockWrong`, `appLockRemove`,
  `appLockTitle`, plus `appLockLock`, `appLockSave`, `appLockSaved`,
  `appLockInvalid`). None contain em or en dashes.

## Tests

`tests/security.test.js` (`node:test`, no live server: the app is
imported from `server/server.js` and served on an ephemeral port 0)
covers admin 401/403/200, admin 503 with no token, reseed and reload,
the rate limiter directly and mounted on `/api/ask`, SQL and prompt
injection and path traversal rejection, oversized and empty questions,
security headers, 413/400 errors with no stack trace, and the public
routes still working. Run the full suite with `npm test` from
`~/workspace/haqq/`.
