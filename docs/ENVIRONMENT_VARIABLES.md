# Environment Variables

> ⚠️ **Never commit secret values to source.** All secrets are managed via the Replit Secrets panel and read at runtime through `process.env`. The list below documents *which* variables exist and what they do — not their values.

## Required (production)

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_URL` | api-server | PostgreSQL connection string (provided by Replit). |
| `CLERK_SECRET_KEY` | api-server | Clerk backend secret. Used by `clerkMiddleware` and the `/clerk/v1` proxy. |
| `CLERK_PUBLISHABLE_KEY` | api-server | Clerk publishable key (also used server-side for some flows). |
| `VITE_CLERK_PUBLISHABLE_KEY` | be-aware (Vite) | Same publishable key, exposed to the browser via Vite's `import.meta.env`. **Must** be prefixed `VITE_`. |
| `RESEND_API_KEY` | api-server | Resend API key for transactional + newsletter emails. If unset, email-sending is silently disabled. |
| `STRIPE_WEBHOOK_SECRET` | api-server | Verifies Stripe webhook signatures. |

## Domain / branding (configurable)

These are **placeholder-fallback** in the code so the project runs without them in dev. **Set them in production once the canonical domain is confirmed.**

| Variable | Used by | Purpose | Fallback |
|---|---|---|---|
| `SITE_URL` | api-server (CORS, payments, newsletter, contact) | Canonical public URL of the site (e.g. `https://your-domain.com`). When set, takes priority over `REPLIT_DOMAINS` for building email links and CORS allow-list. | `REPLIT_DOMAINS[0]` → `https://example.com` |
| `PUBLIC_URL` | api-server (LMS certificates, org invites) | Same idea as `SITE_URL` but used in `lms.ts` and `org.ts` for building user-facing links. Consider unifying with `SITE_URL`. | `""` (empty) |
| `FROM_EMAIL` | api-server (newsletter, lms, etc.) | Verified Resend sender address (e.g. `noreply@your-domain.com`). | `onboarding@resend.dev` (Resend's safe testing sender) |
| `ADMIN_EMAIL` | api-server (`contact.ts` as `BUSINESS_EMAIL`) | Where the public contact form delivers. | `info@beaware-cybersecurity.com` (placeholder) |
| `ADMIN_ALLOWED_ORIGINS` | api-server (CORS + admin CSRF check) | Comma-separated list of origins permitted for admin write operations. When set, admin POST/PUT/PATCH/DELETE require an `Origin` header in this list. | `""` (empty — no CSRF check, dev only) |

## Auto-injected by Replit

| Variable | Used by | Purpose |
|---|---|---|
| `REPLIT_DOMAINS` | api-server | Comma-separated list of public Replit domains for the workspace. Used as the dev fallback for `SITE_URL`. |
| `REPLIT_DEV_DOMAIN` | api-server (CORS) | Dev preview domain. Auto-allowed in non-production. |
| `PORT` | api-server, be-aware, mockup-sandbox | Each artifact binds to its own assigned `PORT`. **Do not hard-code ports.** |
| `NODE_ENV` | api-server | `production` enables strict CORS (no dev fallback). |

## Optional admin hardening

| Variable | Used by | Purpose |
|---|---|---|
| `ADMIN_ALLOWLIST` | `requireAdmin` middleware | Comma-separated list of admin Clerk userIds and/or email addresses. When set, only matching accounts can pass admin checks (in addition to having the admin role in Clerk metadata). Comparison is case-insensitive and trimmed. |
| `ADMIN_REQUIRE_MFA` | `requireAdmin` middleware | When `"true"`, admin actions require the user to have a second factor verified in Clerk. |
| `SECURITY_WEBHOOK_URL` | `requireAdmin` middleware | If set, security events (denied admin attempts, errors) are POSTed to this URL. |

## AI / debug

| Variable | Used by | Purpose |
|---|---|---|
| `ASK_NABEH_DEBUG` | `ask-nabeh.ts` | When `"1"`, logs raw OpenAI responses for debugging the SSE stream. |

## How to set / view env vars

Use the **Replit Secrets** UI in the workspace, or via the agent's `environment-secrets` skill. Never read the actual values into code reviews, logs, or commit messages.

## How to set in production deploy

When publishing the project (Replit Deployments), copy the same secrets into the deployment's secret panel. The deployed runtime is **separate** from the dev container — secrets do not auto-propagate. See [DEPLOYMENT_NOTES.md](./DEPLOYMENT_NOTES.md).

## Domain rollout checklist

When the production domain is confirmed:

1. Set `SITE_URL` to the canonical URL (e.g. `https://beaware.example.sa`).
2. Set `PUBLIC_URL` to the same value (used by LMS / org email links).
3. Set `FROM_EMAIL` to a verified Resend sender on the domain.
4. Set `ADMIN_EMAIL` if the contact form should deliver to a different address.
5. Set `ADMIN_ALLOWED_ORIGINS` to the production domain (and any admin sub-domain) — comma-separated, including protocol.
6. Re-add the production domain to the `og:url` / `twitter:url` meta tags in `artifacts/be-aware/index.html`.
7. Re-create `artifacts/be-aware/public/sitemap.xml` and add the `Sitemap:` directive to `robots.txt`.
8. Rotate any keys that were used in dev.
