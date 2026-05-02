# Database Schema

The single source of truth is **`lib/db/src/schema/`**. All tables are defined with [Drizzle ORM](https://orm.drizzle.team/) and re-exported from `lib/db/src/schema/index.ts`. The DB is PostgreSQL; the connection string comes from the `DATABASE_URL` env var (provided by Replit).

## How tables are organized

Each table lives in its own file, keeping the schema modular and reviewable. The `index.ts` barrel re-exports every table. The api-server imports types and tables via `@workspace/db`.

## Tables grouped by domain

### Users & RBAC
| Table | File | Purpose |
|---|---|---|
| `users` | `users.ts` | Legacy user records (pre-Clerk). Largely superseded but still used in some flows. |
| `user_roles` | `user-roles.ts` | Canonical role assignment per Clerk userId (`user`, `reviewer`, `approver`, `auditor`, `admin`). Includes `is_active`, `assigned_by`. |
| `role_audit_log` | `role-audit-log.ts` | Append-only log of every role change. |
| `account_deletion_requests` | `account-deletion.ts` | Pending account deletions (30-day grace period). |
| `deletion_audit_log` | `account-deletion.ts` | Audit trail for deletions. |

### Marketing CMS
| Table | File | Purpose |
|---|---|---|
| `services` | `services.ts` | The 8 homepage service cards. Bilingual (`*_en` / `*_ar`). Includes hero / detail page content (scope, approach, deliverables, business values — all JSONB). |
| `testimonials` | `testimonials.ts` | Bilingual homepage testimonials with rating + ordering. |
| `homepage_videos` | `homepage-videos.ts` | Featured awareness videos. |
| `cyber_stats` | `cyber-stats.ts` | Stats counters shown on the homepage. |
| `footer_links` | `footer-links.ts` | Footer link CMS. |
| `site_settings` | `site-settings.ts` | Key/value config (hero copy, contact info, feature flags, legal markdown). See [SECURITY_NOTES.md](./SECURITY_NOTES.md) for the full key list. |
| `site_metrics` | `site-metrics.ts`, `metric-audit-log.ts` | Manually curated site metrics (with audit log). |

### Booking & sessions
| Table | File | Purpose |
|---|---|---|
| `bookable_services` | `bookable-services.ts` | Inventory of bookable services for the wizard. Optional FK to `services`. |
| `bookings` | `bookings.ts` | Customer bookings (general). |
| `course_bookings` | `course-bookings.ts` | Bookings tied to a specific course. |
| `course_sessions` | `course-sessions.ts` | Scheduled sessions for courses. |
| `availability_config` | `availability-config.ts` | Allowed booking windows. |

### Knowledge / Library Hub
| Table | File | Purpose |
|---|---|---|
| `hub_content` | `hub-content.ts` | Unified table for both hubs. `hub_type` discriminates (`knowledge` / `library`). Bilingual title / desc / body. `frameworks` is JSONB array (multi-select); old `framework` text column kept for backward compat. `lms_enabled` + `lms_passing_score` allow promotion to an LMS course. |

### LMS
| Table | File | Purpose |
|---|---|---|
| `lms_courses` | `lms-courses.ts` | Course metadata, video URL, passing score, completion mode (`video_only` / `video_quiz`). May reference a `hub_content` row. |
| `lms_quiz_questions` | `lms-quiz-questions.ts` | Quiz items per course (options stored as JSONB). |
| `lms_user_progress` | `lms-user-progress.ts` | Per `(userId, courseId)` unique row: `video_progress`, `quiz_attempts`, `last_score`, `passed`, `certificate_token`. |
| `lms_quiz_attempts` | `lms-quiz-attempts.ts` | Immutable log of every attempt (for history reporting). |
| `lms_orgs` | `lms-orgs.ts` | Organization records for B2B training. |
| `org_members` | `org-members.ts` | Maps Clerk userId → orgId with role (`manager` / `learner`) and status (`invited` / `active`). |
| `lms_assignments` | `lms-assignments.ts` | Maps a course to a user within an org with optional deadline. |
| `lms_access_revocations` | `lms-access-revocations.ts` | Explicit access revocations (overrides paid access). |
| `invite_tokens` | `invite-tokens.ts` | Tokenized org invite links. |

### Framework Awareness courses (separate from LMS)
| Table | File | Purpose |
|---|---|---|
| `courses` | `courses.ts` | Framework-awareness paid courses. |
| `course_enrollments` | `course-enrollments.ts` | Enrollments (paid, booked, or admin-assigned). |

### Content workflow
| Table | File | Purpose |
|---|---|---|
| `content_submissions` | `content-submissions.ts` | Pending content changes (approval queue). |
| `content_versions` | `content-versions.ts` | Version history of approved content. |
| `content_surveys` | `content-surveys.ts` | Optional post-course surveys. |

### Surveys & assessments
| Table | File | Purpose |
|---|---|---|
| `survey_responses` | `survey-responses.ts` | Maturity survey responses. |
| `survey_submissions` | `survey-submissions.ts` | Survey submission metadata. |
| `assessment_results` | `assessment-results.ts` | Self-assessment results. |
| `quiz_results` | `quiz-results.ts` | Generic quiz results storage. |

### Roadmap
| Table | File | Purpose |
|---|---|---|
| `roadmap_tracks` | `roadmap-tracks.ts` | Cybersecurity roadmap tracks shown on `/roadmap`. |

### Payments
| Table | File | Purpose |
|---|---|---|
| `payments` | `payments.ts` | Stripe transaction records (course/session/framework). |
| `payment_audit_log` | `payments.ts` | Audit log of refunds and admin actions. |
| `coupons` | `coupons.ts` | Discount codes (expiry, usage cap, per-user cap, min amount). |
| `coupon_uses` | `coupon-uses.ts` | Per-redemption tracking. |

### Communications
| Table | File | Purpose |
|---|---|---|
| `notifications` | `notifications.ts` | In-app notifications for users. |
| `newsletter_subscribers` | `newsletter-subscribers.ts` | Email list (with `source` field, capped at 50 chars). Includes `unsubscribe_token`. |
| `newsletter_campaigns` | `newsletter-campaigns.ts` | Broadcast campaigns. |
| `contact_submissions` | `contact-submissions.ts` | Public contact form submissions. |
| `conversations`, `messages` | `conversations.ts`, `messages.ts` | Chat / Ask Nabeh conversation log (if persisted). |

### Analytics
| Table | File | Purpose |
|---|---|---|
| `analytics_events` | `analytics-events.ts` | Funnel events (page views, conversions). |
| `beneficiary_events` | `beneficiary-events.ts` | Beneficiary-tier event tracking. |

## Pricing convention

Prices are stored as **integers in the smallest currency unit** (e.g., halalat for SAR — multiply by 100). This avoids floating-point issues. Always format on display.

## Migrations

This project does **not** use Drizzle's migration runner; tables are evolved by editing the schema files and either using `drizzle-kit push` against the dev DB or applying SQL manually. **For production deploys, ensure schema changes are applied to the production DB before deploying** — the API will throw `column does not exist` / `relation does not exist` errors otherwise. See the `database` skill (`.local/skills/database/SKILL.md`) for the platform-supported "push dev to prod" workflow.

## Bilingual columns

Wherever content is user-facing, two columns exist: `*_en` and `*_ar`. The frontend selects the column matching the active locale. Always populate both — `NULL` Arabic content is a common cause of "broken" cards on the public site for Arabic visitors.

## JSONB columns

Used heavily in `services` (points, scope, approach, deliverables, business values), `hub_content` (frameworks, tags), and `lms_quiz_questions` (options). When filtering by JSONB array values (e.g., framework chips), the `hub` route uses Postgres's `@>` containment operator.
