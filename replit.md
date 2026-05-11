# Overview

> 📚 **For new maintainers:** comprehensive handover documentation lives in [`/docs`](./docs/README.md). Start there.

This project is a pnpm workspace monorepo using TypeScript, designed for **BeAware Cybersecurity** ("كن نبيه"). It comprises a bilingual (Arabic/English) cybersecurity awareness website, a self-hosted JWT authentication system, and a PostgreSQL database for storing user records and managing a full suite of services.

The platform provides various cybersecurity services including consulting, vCISO, penetration testing, awareness & training, assessments & surveys, a Cyber Knowledge Hub, and a Cybersecurity Roadmap. It features interactive quizzes, assessmyent hubs, booking functionalities, and maturity surveys, all integrated with a robust backend for data persistence.

A key business objective is to offer comprehensive cybersecurity education and services, catering to a diverse user base with a focus on ease of access and bilingual support. The project aims to empower users with knowledge and tools to enhance their cybersecurity posture.

# User Preferences

I prefer iterative development.
Ask before making major changes.

# System Architecture

The project is structured as a pnpm workspace monorepo, facilitating the management of multiple packages. It utilizes Node.js 24, pnpm as the package manager, and TypeScript 5.9.

**Backend (`artifacts/api-server`):**
- Built with Express 5, serving as the API server.
- Uses PostgreSQL with Drizzle ORM for database interactions.
- Zod (`zod/v4`) and `drizzle-zod` are employed for API request and response validation.
- OpenAPI specification (`openapi.yaml`) is used with Orval for API client and Zod schema generation.
- Custom JWT authentication using httpOnly cookies, with roles (`user`, `admin`) for authorization.
- Integrates with Stripe for payment processing, handling course enrollments, session bookings, and Framework Awareness course content access (`framework_course` type). Coupon codes supported at checkout with full validation (expiry, usage limits, per-user limits, min amount, course applicability).
- Features a comprehensive notification system for user events.
- Implements a secure account deletion workflow with a 30-day grace period.
- Includes an admin panel for content management, user roles (RBAC/SoD), and analytics.
- Content approval workflow for managing hub, course, and roadmap content changes.
- Coupon system: `POST /coupons/validate` + admin CRUD at `/admin/coupons`. Discount applied to Stripe session amount; usage tracked in `coupon_uses` + `usedCount` on `coupons`.
- Enrollment system: admin can list and assign users to framework-awareness courses (`/content/admin/courses/:id/enrollments`) and LMS courses (`/lms/admin/courses/:id/enrollments`). Sources: assigned, paid, booked. Manual assignments can be removed.
- LMS Manager Dashboard: `GET /lms/manager/dashboard` returns aggregate stats (total learners, completions, overdue, avg score) and per-learner drill-down via `GET /lms/manager/learner/:userId`. Requires active `manager` role in `lms_org_members`.
- LMS Quiz History: `GET /lms/my-quiz-history` returns all quiz attempts with course title, score, pass/fail, and attempt date.
- Org Invite Validation: `GET /org/invite/validate?token=` is a public (non-consuming) endpoint returning `{orgName, inviterName, email}` without marking the invite as used.
- Ask Nabeh AI assistant: `POST /api/ask-nabeh/chat` — auth-gated SSE endpoint with fallback support. Accepts `{ messages: [{role, content}] }`, prepends a GRC/cybersecurity system prompt, streams OpenAI gpt-5.2 response back as `data: {content}` events, and falls back to a safe reply if streaming fails.

**Frontend (`artifacts/be-aware`):**
- Developed using React + Vite, Framer Motion for animations, Radix UI, Tailwind CSS, and shadcn/ui for UI components.
- React Hook Form with Zod for form management and validation.
- Wouter router for navigation.
- Bilingual support (Arabic/English) with an i18n utility for UI labels and RTL/LTR toggling. All service content is DB-driven (i18n contains only UI labels, not service content).
- `service-detail.tsx`: Generic DB-driven service detail page at `/service/:slug`. Routes `/consulting`, `/vciso`, `/vapt` are backward-compat aliases that render the generic page with their respective slugs.
- Homepage Services() component fully fetches from `api.getServices()`, groups by `category` field (enterprise/individual/both), and routes all cards to `/service/:slug`.
- Custom authentication context and protected routes.
- Mobile navigation drawer (`Navbar` in `layout.tsx`): hamburger button (mobile, `md:hidden`) toggles a side drawer rendered OUTSIDE the `<nav>` element (at the document root stacking context, so its `z-[110]` truly sits above all other floating UI). Backdrop (`z-[100]`) dims the page; click closes. Drawer slides from end side (right LTR / left RTL) via `translate-x` transition. Body scroll locked while open. Closes on item click, Escape key, route change, backdrop click, or close-X. Active item highlighted: hash links use `activeSection` (IntersectionObserver), route links use exact `currentLocation` match. When closed: `aria-hidden`, `inert`, and `pointer-events-none` for a11y.
- Ask Nabeh floating chat widget (`StickyAskNabehCTA` in `layout.tsx`): purple pill button (bottom-right, stacked above Book a Session at `bottom-20`). Clicking toggles a compact floating chat panel anchored above the button. Widget has a header with subtitle, 3 bilingual suggested prompts, a scrollable message list with streaming SSE updates, a composer with Enter-to-send, and a footer disclaimer. Auth-gated and controlled by `showAskNabehButton` site setting. Conversation persists in component state for the page session.
- LMS Manager Dashboard (`/lms/dashboard`): Stats cards (learners, completions, overdue, avg score) + three tabs — Learners (expandable drill-down per learner), Quiz Results, Assign Training form. Requires manager org membership; shows graceful 403 state otherwise.
- Enhanced Learner Portal (`/my-learning`): Four tabs — Assigned Training (grouped by Overdue/Not Started/In Progress/Completed with progress bars), My Library (self-enrolled courses, excludes org-assigned to avoid duplication), Certificates (PDF download links), Quiz History (paginated attempt records).
- Invite Acceptance (`/lms/accept-invite?token=...`): Validates token, shows org/inviter info, prompts sign-in if unauthenticated, auto-calls `POST /lms/org/accept-invite` on auth, redirects to `/my-learning` after 2 s.
- Design theme: Dark navy hero (#061520), primary #0F4C81, secondary #2E86C1, light content bg #F4F8FB. Fonts: Roboto Condensed, Cairo/Tajawal.

**Knowledge Hub Content (`artifacts/be-aware/src/pages/knowledge-hub.tsx`, `artifacts/be-aware/src/components/admin-hub-section.tsx`):**
- 9 content types: article, video, pdf, **word** (`.doc/.docx` — FileText icon, blue color, "Download Document" CTA), guide, checklist, awareness post, link, **excel** (`.xlsx/.xls/.csv` — FileSpreadsheet icon, emerald color).
- Word files served with correct MIME type (`application/msword` / `application/vnd.openxmlformats-officedocument.wordprocessingml.document`) and `Content-Disposition` header preserving filename.
- Framework field is now multi-select (`frameworks: string[]` in DB as `jsonb`). Old `framework: text` column is kept for backward compat; API normalizes single-framework records to an array on read. Writes update both columns.
- Admin form shows clickable framework chips (NCA ECC, SAMA CSF, ISO 27001, PDPL) with Arabic labels; badges displayed on admin item list.
- Public filter bar uses chip-based multi-framework filter (comma-joined query param). Framework badges shown on content cards and in the detail dialog meta row.
- API route (`/hub/content`): framework filter uses JSONB `@>` containment + old `framework` text eq for backward compat; accepts comma-separated multi-values.
- In-app article pages: hub items whose `url` starts with `/` (and isn't a downloadable file extension) navigate to an internal route via wouter `setLocation` instead of opening the inline detail dialog. Pattern used for the "NCA vs ISO 27001:2022 Gap Analysis" article — full React page at `artifacts/be-aware/src/pages/articles/nca-iso27001.tsx`, registered at both `/knowledge-hub/articles/nca-vs-iso27001-gap-analysis` and `/cyber-knowledge-hub/articles/nca-vs-iso27001-gap-analysis`.
- New hub-content rows that must appear in already-seeded installations are added via `EXTRA_HUB_ITEMS` + `ensureExtraHubContent()` in `artifacts/api-server/src/routes/hub.ts` (idempotent, keyed by `url`, sortOrder = MAX+1, runs alongside `seedHubContent`).

**Database (`lib/db`):**
- PostgreSQL database managed with Drizzle ORM.
- Schema includes `users`, `assessment_results`, `quiz_results`, `bookings`, `survey_responses`, `account_deletion_requests`, `deletion_audit_log`, `notifications`, `payments`, `payment_audit_log`, `user_roles`, `role_audit_log`, `content_submissions`, `content_versions`, `lms_courses`, `courses`, `services`, `testimonials`, `coupons`, `coupon_uses`, `course_enrollments`, and `lms_course_enrollments`.
- `services` table: full bilingual CMS for all 8 homepage service cards — slug, iconName, nameEn/Ar, shortDescEn/Ar, descEn/Ar, pointsEn/Ar (JSONB), hero/detail page fields, scopeItems/approachSteps/deliverables/businessValues (JSONB), ctaText/Link, status, isVisible, sortOrder.
- `bookable_services` table: services for the booking wizard (name, description, duration, price, category, enabled). Now includes optional `service_id` FK referencing `services.id` (set to NULL on delete), linking a bookable service to a marketing service.
- `testimonials` table: bilingual testimonials for the homepage SocialProof section — nameEn/Ar, roleEn/Ar, orgEn/Ar, quoteEn/Ar, rating, isVisible, sortOrder.
- Admin "Booking" tab on each marketing service: GET/POST/DELETE `/api/services/:id/bookable` endpoints allow creating, updating, and removing the link between a marketing service and the booking wizard. The admin bookable services list now joins with `services` and shows a blue badge when linked.

**Code Generation:**
- `lib/api-spec` manages the OpenAPI spec and Orval configuration.
- Generates React Query hooks (`lib/api-client-react`) and Zod schemas (`lib/api-zod`) from the OpenAPI spec.

**Monorepo Structure:**
- `artifacts/`: Deployable applications (e.g., `api-server`, `be-aware`).
- `lib/`: Shared libraries (e.g., `api-spec`, `api-client-react`, `api-zod`, `db`).
- `scripts/`: Utility scripts.
- TypeScript composite projects are used across packages to ensure correct type checking and build order using project references.

# External Dependencies

- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **API Framework:** Express 5
- **Validation:** Zod
- **API Codegen:** Orval (from OpenAPI spec)
- **Payment Gateway:** Stripe (via Replit connector `conn_stripe_01KP8RWSZWM0YGC0H6EK3RWT6B`)
- **Frontend Framework:** React
- **Styling:** Tailwind CSS, shadcn/ui
- **Animation:** Framer Motion
- **UI Components:** Radix UI
- **Form Management:** React Hook Form
- **Routing:** Wouter
- **State Management:** React Query (for API calls)

# Security

**Dependency audit status:** Clean — 0 known vulnerabilities (last audited 2026-04-21).

**Resolved vulnerabilities (18 fixed):**
- `@clerk/shared` (critical) — upgraded `@clerk/express` to `^2.1.5` and `@clerk/react` to `^6.4.2`; both now ship `@clerk/shared >=4.8.1`
- `xlsx` (high, 2 CVEs, no npm patch) — removed entirely; the library was never imported in code (only file-extension strings were used)
- `vite` (high + moderate, 3 CVEs) — bumped catalog to `^7.3.2`
- `drizzle-orm` (moderate) — bumped catalog to `^0.45.2`
- `path-to-regexp` (high + moderate) — pnpm workspace override `>=8.4.0`
- `lodash` (high + moderate) — pnpm workspace override `4.18.1` (first patched release)
- `picomatch 4.x` (high + moderate) — pnpm workspace override `4.0.4` (global)
- `picomatch 2.x` via micromatch (high) — pnpm workspace override `micromatch>picomatch: 2.3.2`
- `follow-redirects` (moderate) — pnpm workspace override `>=1.16.0`
- `brace-expansion` (moderate) — pnpm workspace override `>=2.0.3`
- `yaml` (moderate via vite) — pnpm workspace override `>=2.8.3`

**Override location:** `pnpm-workspace.yaml` overrides block (security section labelled).
