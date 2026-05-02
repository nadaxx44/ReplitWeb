# API Routes

All routes are mounted under the `/api` prefix in `artifacts/api-server/src/app.ts`. The router composition is in `artifacts/api-server/src/routes/index.ts`.

**Auth markers used below:**
- 🌐 = public (no auth)
- 🔒 = `requireAuth` (any signed-in user)
- 🛡️ = `requireAdmin` (admin role)

> The complete list of handlers is the file itself; this document highlights the most-used endpoints. For exhaustive coverage, run:
> `rg -n "router\.(get\|post\|put\|patch\|delete)" artifacts/api-server/src/routes/`

## Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | 🌐 | Liveness probe — returns `{ ok: true }` |

## Services & Testimonials (`services.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/services` | 🌐 | List visible services (filtered by `category` query param) |
| GET | `/api/services/:slug` | 🌐 | Get single service |
| POST/PUT/DELETE | `/api/services[/...]` | 🛡️ | CRUD |
| PATCH | `/api/services/:id/visibility` | 🛡️ | Toggle visibility |
| PATCH | `/api/services/reorder` | 🛡️ | Bulk reorder |
| GET/POST/DELETE | `/api/services/:id/bookable` | 🛡️ | Link / unlink with bookable service |
| GET | `/api/testimonials` | 🌐 | List visible testimonials |
| POST/PUT/DELETE | `/api/testimonials[/:id]` | 🛡️ | CRUD |

## Hub (Knowledge + Library) (`hub.ts`)

Both hubs share the `hub_content` table; `hub_type` distinguishes them.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/hub/content` | 🌐 | List items. Filter by `hubType=knowledge\|library`, `category`, `framework` (comma-separated, JSONB containment) |
| GET | `/api/hub/content/:id` | 🌐 | Single item |
| POST/PUT/DELETE | `/api/hub/admin/content[/...]` | 🛡️ | CRUD |
| Various | `/api/hub/admin/...` | 🛡️ | Bulk import, featured toggles, reorder, LMS sync |

## LMS (`lms.ts`) — see [BACKEND_OVERVIEW.md](./BACKEND_OVERVIEW.md) for table relationships

### Public / learner endpoints
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/lms/courses` | 🌐 | List published courses |
| GET | `/api/lms/courses/:id` | 🌐 | Course detail |
| GET | `/api/lms/courses/:id/my-progress` | 🔒 | Progress for current user |
| GET | `/api/lms/courses/:id/post-survey-status` | 🔒 | Whether the user has completed the post-course survey |
| POST | `/api/lms/courses/:id/video-progress` | 🔒 | Update video % (auto-completes in `video_only` mode) |
| POST | `/api/lms/courses/:id/quiz` | 🔒 | Submit quiz answers; updates progress, sends pass email |
| GET | `/api/lms/certificate/:token` | 🌐 | Public certificate viewer (token in URL) |
| GET | `/api/lms/my-progress` | 🔒 | All courses + progress for current user |
| GET | `/api/lms/my-assignments` | 🔒 | Org-assigned courses with overdue flags |
| GET | `/api/lms/my-quiz-history` | 🔒 | Paginated quiz attempt log |

### Manager endpoints
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/lms/manager/dashboard` | 🔒 (manager) | Aggregate stats for org |
| GET | `/api/lms/manager/learner/:userId` | 🔒 (manager) | Per-learner drill-down |

### Admin endpoints
| Method | Path | Auth | Description |
|---|---|---|---|
| GET / POST / PUT / DELETE | `/api/lms/admin/courses[/...]` | 🛡️ | Course CRUD |
| PATCH | `/api/lms/admin/courses/:id/publish` | 🛡️ | Publish toggle |
| GET / POST / PUT / DELETE | `/api/lms/admin/courses/:id/questions[/...]`, `/api/lms/admin/questions/:qid` | 🛡️ | Quiz question CRUD |
| GET | `/api/lms/admin/courses/:id/completions` | 🛡️ | Completion list |
| GET | `/api/lms/admin/courses/:id/metrics` | 🛡️ | Course metrics |
| GET / POST / DELETE | `/api/lms/admin/assignments[/...]` | 🛡️ | Assignment management |
| GET | `/api/lms/admin/users`, `/api/lms/admin/learners`, `/api/lms/admin/progress` | 🛡️ | Reporting |
| GET / POST / DELETE | `/api/lms/admin/courses/:id/enrollments[/...]` | 🛡️ | Enrollment management |
| POST | `/api/lms/admin/courses/:id/revoke/:userId` | 🛡️ | Revoke access (writes to `lms_access_revocations`) |

## Org / Invites (`org.ts` — also mounted at `/api/lms/org` for spec compatibility)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/org/invite/validate?token=` | 🌐 | Non-consuming token check (returns org + inviter info) |
| POST | `/api/org/invite/accept` (also `/api/lms/org/invite/accept`) | 🔒 | Accept invite, activates membership |
| GET / POST | `/api/org/admin/...` | 🛡️ | Org CRUD, invite, assign |

## Payments (`payments.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/payments/publishable-key` | 🔒 | Stripe publishable key |
| GET | `/api/payments/status/:type/:referenceId` | 🔒 | Check payment status |
| POST | `/api/payments/create-session` | 🔒 | Create Stripe Checkout session (supports coupons) |
| POST | `/api/payments/webhook` | 🌐 (Stripe-signed) | Webhook receiver — uses `express.raw` |
| POST | `/api/payments/confirm/:paymentId` | 🔒 | Manual confirmation fallback |
| POST | `/api/payments/admin/:id/refund` | 🛡️ | Issue refund |
| GET | `/api/payments/admin/all`, `/api/payments/admin/audit-log` | 🛡️ | Reporting |

## Settings (`settings.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/settings` | 🌐 | All settings (seeded with defaults on first read) |
| PUT | `/api/settings/:key` | 🛡️ | Update single setting |

## Newsletter (`newsletter.ts`, `newsletter-campaigns.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/newsletter/subscribe` | 🌐 (rate-limited 20/h) | Subscribe — sends double-opt-in / welcome email |
| GET | `/api/newsletter/unsubscribe?token=` | 🌐 | Unsubscribe via tokenized link |
| GET | `/api/newsletter/admin/...` | 🛡️ | Subscribers list, search, export |
| POST / GET | `/api/newsletter/campaigns/...` | 🛡️ | Create + send campaigns (batched) |

## Ask Nabeh (`ask-nabeh.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/ask-nabeh/chat` | 🔒 | Server-Sent Events streaming chat. Body: `{ messages: [{role, content}] }`. Streams `data: {content}` events; falls back to a safe canned reply on error. |

## Contact (`contact.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/contact` | 🌐 (rate-limited) | Public contact form — sends email to `BUSINESS_EMAIL` |
| GET | `/api/contact/admin` | 🛡️ | List submissions |

## Account deletion (`account-deletion.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/account-deletion/request` | 🔒 | Request deletion; starts 30-day grace period |
| POST | `/api/account-deletion/cancel` | 🔒 | Cancel pending deletion |
| GET | `/api/account-deletion/status` | 🔒 | Check status |
| GET | `/api/account-deletion/admin/...` | 🛡️ | Audit + manual override |

## Roles (`roles.ts`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET / POST / PATCH | `/api/roles/admin/...` | 🛡️ | List users + assign roles. Updates Clerk `publicMetadata.role` AND DB `user_roles` table; writes to `role_audit_log`. |

## Other routers

For brevity, the remaining routers (`metrics`, `analytics`, `content`, `submissions`, `profile`, `stats`, `sessions`, `roadmap`, `approvals`, `notifications`, `translate`, `coupons`, `bookable-services`, `availability`, `admin-bookings`, `upload`, `footer`) follow the same conventions:
- Public read endpoints where appropriate.
- `/admin/...` write endpoints gated by `requireAdmin`.
- All payloads validated with Zod.

Refer to the route source files for exact handler signatures.
