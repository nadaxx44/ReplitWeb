# Deployment Notes

This project is built to run on **Replit Deployments**. The deployed environment is a **separate runtime** from the dev workspace — secrets, file uploads, and database state do not auto-propagate. Plan rollouts accordingly.

## What gets deployed

The pnpm workspace exposes three artifacts. In production, the user-facing surface is:

- **`be-aware`** (web) — the React + Vite single-page app. Built static assets are served, with SPA fallback to `index.html`.
- **`api-server`** — the Express API. Listens on `PORT`. All `/api/*` requests go here.

The **`mockup-sandbox`** artifact is internal/dev-only — it should not be exposed publicly.

## Pre-deploy checklist

1. **Database schema is up to date** — apply any new tables / columns to the production DB before deploying. Drizzle does not auto-migrate. See the `database` skill (`.local/skills/database/SKILL.md`) for the platform-supported "push dev to prod" workflow.
2. **Secrets are set in the Deployment** — `DATABASE_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, `RESEND_API_KEY`, `STRIPE_WEBHOOK_SECRET`. See [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) for the full list.
3. **Domain configured** — set `SITE_URL`, `PUBLIC_URL`, `FROM_EMAIL`, `ADMIN_EMAIL`, `ADMIN_ALLOWED_ORIGINS`. Update `og:url` + `twitter:url` in `artifacts/be-aware/index.html`. Re-add `sitemap.xml` and the `Sitemap:` directive in `robots.txt`.
4. **Stripe webhook endpoint registered** — in the Stripe dashboard, register `https://<your-domain>/api/payments/webhook` and copy the signing secret into `STRIPE_WEBHOOK_SECRET`.
5. **Clerk allowed origins** — add the production domain to the Clerk dashboard's allowed origins.
6. **Resend domain verified** — verify the sending domain in the Resend dashboard so transactional emails don't land in spam (and so `FROM_EMAIL` works).
7. **Run a security audit** — `pnpm audit` should report 0 known vulnerabilities (see `replit.md` Security section).

## How to deploy

Use the Replit **Publish** flow (or the agent's `suggest_deploy` tool). The platform handles:
- Building the static assets (`pnpm --filter @workspace/be-aware run build`).
- Bundling and starting the api-server with the correct `PORT`.
- Provisioning TLS certificates.
- Health checks against the `/api/health` endpoint.

## Post-deploy verification

In order:

1. **Health check** — `curl https://<domain>/api/health` → expect `{"ok":true}`.
2. **CORS** — open the public site and check the browser console for any CORS errors. If you see one, the request origin is missing from the allow-list (set `ADMIN_ALLOWED_ORIGINS` correctly).
3. **Sign-in** — sign in with a test account; confirm Clerk widgets render and the session cookie is set.
4. **Newsletter** — subscribe with a test email; confirm the welcome email arrives (check the `From:` matches `FROM_EMAIL`).
5. **Contact form** — submit a test message; confirm the email arrives at `ADMIN_EMAIL` / `BUSINESS_EMAIL`.
6. **Stripe** — initiate a test payment (use Stripe test mode if not yet live); confirm the webhook fires and the `payments` table records the transaction.
7. **LMS** — sign in as an admin, create a test assignment, accept the invite as a learner, complete a course, confirm the certificate URL works.
8. **Site settings** — change a hero text in admin → reload public site → confirm it updates.

## Rolling back

If a deploy breaks production:
- Use Replit Deployments' **rollback** to the previous version.
- If the issue is data-related, the `database` skill supports point-in-time restore for the production DB.
- The dev workspace also has automatic checkpoints (chat + code + DB); use the `diagnostics` skill to roll the dev environment back if needed.

## File uploads

`/uploads/` is a runtime directory served by the api-server. **It is not persistent across deploys** in some Replit deployment modes. For long-term storage, consider migrating uploads to **App Storage** (object storage) — see the `object-storage` skill (`.local/skills/object-storage/SKILL.md`).

## Logging

In production, view server logs via the deployment's **Logs** tab. Use the `fetch_deployment_logs` tool when debugging deployed-app issues. Common patterns to grep:
- `ERROR` / `Exception` — server errors
- `Stripe webhook` — payment processing
- `Clerk` — auth issues
- `[security]` — `requireAdmin` security events

## Common production gotchas

| Symptom | Likely cause |
|---|---|
| 401 from `/api/...` calls | Clerk session cookie not being sent — check CORS + `credentials: include` on the client |
| `Not allowed by CORS` | Origin missing from allow-list — set `SITE_URL` or `ADMIN_ALLOWED_ORIGINS` |
| `column does not exist` / `relation does not exist` | Schema not pushed to prod DB |
| Welcome emails not arriving | `RESEND_API_KEY` unset, sending domain not verified, or `FROM_EMAIL` not allowed |
| Stripe webhook 400s | `STRIPE_WEBHOOK_SECRET` mismatch, OR the webhook route is sitting *after* `express.json()` (it must use `express.raw`) |
| Certificate links 404 | `PUBLIC_URL` unset → links point to `/lms/certificate/...` (no host) |
| Image / asset 404 with the artifact prefix in the path twice | Missing `import.meta.env.BASE_URL` prefix in the client; or hardcoded `/api/...` URL |

## Open items at handover

- **Final domain not yet committed.** All references are env-driven with placeholder fallbacks. Run the [Domain rollout checklist](./ENVIRONMENT_VARIABLES.md#domain-rollout-checklist) once the domain is confirmed.
- **Sitemap.xml is removed** — recreate before SEO launch.
- **Some legacy `users` table** still exists alongside Clerk. Audit any flows that read it before removing.
