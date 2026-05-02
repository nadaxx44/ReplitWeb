# Backend Overview (`artifacts/api-server`)

The backend is an **Express 5** API server written in TypeScript. It serves all `/api/*` requests from the frontend, handles Stripe webhooks, manages auth via Clerk, and integrates with PostgreSQL via Drizzle ORM.

## Tech stack

- **Runtime:** Node.js 24 + TypeScript 5.9
- **Framework:** Express 5
- **ORM:** Drizzle ORM + PostgreSQL (via `DATABASE_URL`)
- **Auth:** Clerk (`@clerk/express`) — proxied through `/clerk/*` on this server
- **Validation:** Zod (`zod/v4`) + drizzle-zod
- **Payments:** Stripe SDK (via Replit connector)
- **Email:** Resend
- **AI:** OpenAI (via Replit AI Integrations proxy)
- **Security:** helmet, cors, express-rate-limit

## Source layout

```
artifacts/api-server/src/
├── app.ts              # Express bootstrap: middleware stack, CORS, JSON limits, error handler
├── index.ts            # http.createServer + listen on PORT
├── stripe-client.ts    # Stripe SDK singleton
│
├── routes/             # One router file per resource (mounted in routes/index.ts)
├── middlewares/
│   ├── requireAuth.ts          # Gate: must be signed in
│   ├── requireAdmin.ts         # Gate: must be admin (Clerk metadata + DB role check)
│   └── clerkProxyMiddleware.ts # Proxies /clerk/* requests to Clerk's edge
└── lib/                # Backend utilities (mailers, helpers)
```

## Request lifecycle

The middleware stack in `app.ts` runs in this order:

1. **`trust proxy`** — required because the app sits behind Replit's proxy.
2. **Clerk proxy** mounted at `CLERK_PROXY_PATH` (`/clerk/v1`) — must be registered before body parsing because Clerk forwards raw bodies.
3. **Helmet** — sensible default security headers (CSP disabled because the frontend is served separately).
4. **CORS** — strict allowlist built from:
   - `SITE_URL` (final canonical URL once configured)
   - `REPLIT_DOMAINS` (auto-injected dev domain)
   - `ADMIN_ALLOWED_ORIGINS` (comma-separated)
   - In non-production with no allowlist, all origins are accepted (dev fallback).
5. **Static files** — `/uploads` and `/api/uploads` both serve from the same `uploads/` directory.
6. **Stripe webhook raw body** — `POST /api/payments/webhook` uses `express.raw()` because Stripe signature verification needs the unparsed buffer.
7. **JSON / urlencoded body parsing** — limited to **100 KB** to mitigate abuse.
8. **Clerk middleware** — populates `req.auth` for downstream handlers.
9. **Body-error handler** — converts `entity.parse.failed` to 400, `entity.too.large` to 413, JWT errors to 401.
10. **Main router** mounted at `/api`.
11. **Final error handler** — logs and returns 500.

## Routes

All routes are mounted in `routes/index.ts` under `/api`. See [API_ROUTES.md](./API_ROUTES.md) for the full endpoint list.

| Router | File | Mount | Purpose |
|---|---|---|---|
| Health | `health.ts` | `/api/health` | Liveness probe |
| Records | `records.ts` | `/api/records` | Quiz / assessment results storage |
| Contact | `contact.ts` | `/api/contact` | Public contact form (rate-limited) |
| Metrics | `metrics.ts` | `/api/metrics`, `/api/cyber-stats` | Site-wide stats |
| Analytics | `analytics.ts` | `/api/analytics` | Funnel events |
| Content | `content.ts` | `/api/content` | Framework Awareness courses + lessons |
| Hub | `hub.ts` | `/api/hub` | Knowledge Hub + Library Hub items |
| Settings | `settings.ts` | `/api/settings` | Site-wide configuration |
| Submissions | `submissions.ts` | `/api/submissions` | Generic form submissions |
| Profile | `profile.ts` | `/api/profile` | Authenticated user profile |
| Stats | `stats.ts` | `/api/stats` | Admin dashboards |
| Sessions | `sessions.ts` | `/api/sessions` | Course sessions / scheduling |
| LMS | `lms.ts` | `/api/lms` | Courses, quizzes, progress, certificates, manager dashboard |
| Roadmap | `roadmap.ts` | `/api/roadmap` | Cybersecurity roadmap tracks |
| Approvals | `approvals.ts` | `/api/approvals` | Content change approval workflow |
| Roles | `roles.ts` | `/api/roles` | RBAC user role management |
| Notifications | `notifications.ts` | `/api/notifications` | In-app notifications |
| Account deletion | `account-deletion.ts` | `/api/account-deletion` | 30-day grace-period deletion flow |
| Payments | `payments.ts` | `/api/payments` | Stripe sessions + webhooks + refunds |
| Translate | `translate.ts` | `/api/translate` | Bilingual content translation helper |
| Services | `services.ts` | `/api/services`, `/api/testimonials` | Marketing service CMS |
| Coupons | `coupons.ts` | `/api/coupons` | Coupon validation + admin CRUD |
| Bookable services | `bookable-services.ts` | `/api/bookable-services` | Booking wizard inventory |
| Availability | `availability.ts` | `/api/availability` | Booking availability config |
| Admin bookings | `admin-bookings.ts` | `/api/admin/bookings` | Admin booking management |
| Upload | `upload.ts` | `/api/upload` | Multipart file upload (admin-only) |
| Ask Nabeh | `ask-nabeh.ts` | `/api/ask-nabeh` | AI assistant SSE endpoint |
| Org | `org.ts` | `/api/org` and `/api/lms/org` (alias) | Org membership + invites |
| Footer | `footer.ts` | `/api/footer-links` | Footer link CMS |
| Newsletter | `newsletter.ts` | `/api/newsletter` | Subscribe / unsubscribe + welcome email |
| Newsletter campaigns | `newsletter-campaigns.ts` | `/api/newsletter/campaigns` | Admin broadcast campaigns |

## Authentication & authorization

See [SECURITY_NOTES.md](./SECURITY_NOTES.md) for the full model. In short:

- **`requireAuth`** — checks `getAuth(req).userId`. Returns 401 if missing.
- **`requireAdmin`** — extends `requireAuth`, fetches the Clerk user, validates `publicMetadata.role === "admin"`, optionally enforces an env-based allowlist, MFA, and CSRF origin checks for write operations.
- The DB `user_roles` table holds the canonical role + audit log; Clerk metadata is the **runtime cache** and is updated whenever the DB changes.

## Email

- All transactional emails go through **Resend** (`process.env.RESEND_API_KEY`).
- The default sender is configurable: `process.env.FROM_EMAIL` falls back to Resend's safe `onboarding@resend.dev` for dev.
- Email templates are inline HTML in the route files (no separate template engine). The two newsletter routes have the most elaborate templates (welcome email, unsubscribe confirmation, campaign body wrapper).
- Email links are built using a `siteBase()` helper that prefers `SITE_URL`, then `REPLIT_DOMAINS`, then a placeholder.

## Conventions

- Each route file declares its own router and exports it as default.
- Validation uses Zod schemas, often imported from `@workspace/api-zod`.
- Database queries use Drizzle's typed query builder — never raw SQL except for migrations.
- Errors are returned as `{ error: string }` JSON with appropriate HTTP status codes.
- Long-running or expensive admin operations are typically wrapped in admin-only routes prefixed with `/admin/`.
