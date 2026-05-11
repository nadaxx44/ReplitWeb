# Security Notes

This document captures the project's security model and operational practices. It is **not** a substitute for an independent security audit, but it should give a future maintainer enough context to make safe changes.

## Authentication

- **Provider:** Clerk (`@clerk/express` server-side, `@clerk/clerk-react` client-side).
- **Proxy:** All Clerk requests go through `/clerk/v1` on the api-server (`clerkProxyMiddleware`). This avoids cross-origin cookie issues.
- **Sessions:** Clerk-managed httpOnly cookies. The frontend sets `credentials: include` on all fetch calls.
- **Sign-up / sign-in pages:** Hosted by Clerk's React widgets at `/sign-in/*?` and `/sign-up/*?`.

## Authorization model

Two layers, intentionally:

### 1. Clerk `publicMetadata.role` (runtime cache)
- Used by the frontend (`useUser()` in `pages/admin.tsx`) for fast UI gating.
- Used by the server's `requireAdmin` middleware for the primary check.

### 2. DB `user_roles` table (canonical store + audit)
- Defined in `lib/db/src/schema/user-roles.ts`.
- Roles: `user`, `reviewer`, `approver`, `auditor`, `admin`.
- `is_active` boolean — disabling a user removes their role without deleting the record.
- Every change is appended to `role_audit_log` (who changed what, when, from → to).

When an admin assigns a role via `POST /api/roles/admin/...`, the route updates **both** the DB row AND Clerk's `publicMetadata.role` (via `clerkClient.users.updateUserMetadata`). They should never drift; if they do, treat the DB as source of truth.

## Middlewares

### `requireAuth.ts`
Simple gate: returns 401 if `getAuth(req).userId` is missing.

### `requireAdmin.ts`
Stacked checks (each runs only if all previous passed):
1. **Authentication** — must be signed in.
2. **Role check** — Clerk `publicMetadata.role === "admin"`.
3. **Email / userId allowlist** *(optional)* — `ADMIN_ALLOWLIST` env var, comma-separated list of Clerk userIds and/or emails. If set, the user must match at least one entry. Comparison is **case-insensitive and trimmed** to prevent casing mismatches.
4. **MFA enforcement** *(optional)* — `ADMIN_REQUIRE_MFA=true` requires the user to have a second factor verified.
5. **CSRF origin check** *(optional, write methods only)* — when `ADMIN_ALLOWED_ORIGINS` is set, POST/PUT/PATCH/DELETE requests must have an `Origin` header matching one of the allowed origins.

All denials and errors are logged via a `securityLog()` helper. If `SECURITY_WEBHOOK_URL` is set, events are POSTed there for external SIEM ingestion.

## CORS

Configured in `app.ts`. Allow-list built from:
- `SITE_URL` (canonical production URL)
- `REPLIT_DOMAINS` (auto-injected dev domains)
- `ADMIN_ALLOWED_ORIGINS` (extra admin origins)

In **non-production** with no allow-list, all origins are accepted (dev convenience). In **production**, requests from unknown origins are rejected with `Not allowed by CORS`.

`credentials: true` is enabled because Clerk relies on cookies.

## Rate limiting

- **Newsletter subscribe:** 20 requests / hour / IP (`newsletter.ts`).
- **Contact form:** rate-limited (see `contact.ts`).
- Other public endpoints rely on the body-size cap and Clerk session enforcement.

## Body size limits

- JSON: `100 KB` cap (set in `app.ts`).
- urlencoded: `100 KB` cap.
- Oversized requests are rejected with HTTP 413 by the global error handler.

## File uploads

- Multipart uploads handled by `routes/upload.ts` (admin-only).
- Stored under `/home/runner/workspace/uploads/`, served via `/uploads` and `/api/uploads`.
- File extension validation only — **no MIME sniffing**. Treat the uploads directory as untrusted public content.

## Stripe webhook security

- Endpoint: `POST /api/payments/webhook`.
- Uses `express.raw({ type: "application/json" })` because Stripe signature verification requires the unparsed body.
- `STRIPE_WEBHOOK_SECRET` env var is checked on every request via `stripe.webhooks.constructEvent`. Invalid signatures → 400.
- All webhook events that mutate state are logged to `payment_audit_log`.

## Account deletion

- Soft-delete with **30-day grace period** (`account-deletion.ts`).
- Users can cancel within the window.
- After 30 days, a scheduled flow (or manual admin action) finalizes deletion. All actions logged to `deletion_audit_log`.

## Email security

- All emails go through Resend (`RESEND_API_KEY`).
- `FROM_EMAIL` defaults to Resend's safe `onboarding@resend.dev` for dev. **In production, set `FROM_EMAIL` to a verified sender on your domain** to avoid spam classification.
- Email body links use `siteBase()` helper (env-driven, never hardcoded).
- Newsletter emails include a tokenized unsubscribe link in every send.

## Site settings access control

- `GET /api/settings` is **public** by design (the frontend needs hero copy, feature flags, etc., before sign-in).
- `PUT /api/settings/:key` is admin-only.
- **Do not store secrets in `site_settings`.** It is publicly readable.

## Secret hygiene

- All secrets read from `process.env` only. No fallback values for actual secrets.
- The `.local/.commit_message` file used by the agent is excluded from version control via `.gitignore`.
- The agent toolchain redacts known secret values from output.

## Dependency security

- Last clean audit: `pnpm audit` — 0 known vulnerabilities (2026-04-21).
- Resolved CVEs and `pnpm-workspace.yaml` overrides are documented in `replit.md` Security section.
- Run `pnpm audit` periodically; the `security_scan` skill (`.local/skills/security_scan/SKILL.md`) bundles dependency + SAST + secrets scans.

## Known limitations / future hardening

- **No CSRF tokens** beyond the origin check. Adding a synchronizer-token pattern would be defense-in-depth.
- **Uploads are not virus-scanned.**
- **No request signing** between frontend and backend beyond Clerk session cookies.
- **`PUBLIC_URL` and `SITE_URL` overlap** — consolidating into one would reduce misconfiguration risk.
- **The legacy `users` table** still has a `password_hash` column (now unused since Clerk took over auth). Consider dropping the column once you're sure nothing reads it.
