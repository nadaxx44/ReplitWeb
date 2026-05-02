# Subsystem Deep-Dives

Practical "how does X work" notes for the platform's main features. For routes see [API_ROUTES.md](./API_ROUTES.md); for tables see [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md).

---

## Newsletter

**Files:** `artifacts/api-server/src/routes/newsletter.ts`, `routes/newsletter-campaigns.ts`, `lib/db/src/schema/newsletter-subscribers.ts`, `lib/db/src/schema/newsletter-campaigns.ts`, `artifacts/be-aware/src/components/admin-newsletter-section.tsx`.

### Subscribe flow
1. User enters email in the footer subscription form.
2. Frontend `POST /api/newsletter/subscribe` with `{ email, source }` (source is the entry point — `footer`, `popup`, etc., capped at 50 chars server-side).
3. Server validates email format, applies rate limit (20/hour/IP), upserts a row in `newsletter_subscribers` with a generated `unsubscribe_token` (UUID).
4. Welcome email sent via Resend, with body built using `siteBase()` for all links and a tokenized unsubscribe URL.
5. Returns `{ message: "Thank you — please check your inbox to confirm." }`.

### Unsubscribe flow
1. User clicks the tokenized link in any newsletter email → `GET /api/newsletter/unsubscribe?token=...`.
2. Server looks up the token; if found, marks the subscriber as unsubscribed and renders a confirmation HTML page.
3. If the token is invalid / already used, renders a "Link not found" page.

### Campaigns (admin only)
1. Admin composes a campaign in `admin-newsletter-section.tsx` → subject, preheader, HTML body.
2. `POST /api/newsletter/campaigns` saves the campaign.
3. Send action batches subscribers in groups of `BATCH_SIZE = 50` with `BATCH_DELAY_MS = 600` between batches (Resend rate-limit friendly).
4. Each email is wrapped with the standard header + footer + per-recipient unsubscribe link.

### Configuration
- `RESEND_API_KEY` — required to actually send emails (otherwise the route silently logs and returns 201).
- `FROM_EMAIL` — sender address.
- `SITE_URL` — used by `siteBase()` for all links.

---

## Ask Nabeh (AI assistant)

**Files:** `artifacts/api-server/src/routes/ask-nabeh.ts`, `artifacts/be-aware/src/components/layout.tsx` (`StickyAskNabehCTA`), `artifacts/be-aware/src/pages/ask-nabeh.tsx`.

### Architecture
- Floating purple pill button, bottom-right of every page (above the Book a Session button).
- Click toggles a compact chat panel anchored above the button.
- 3 bilingual suggested prompts seed the conversation.
- **Auth-gated** — only signed-in users see the button. Controlled by `showAskNabehButton` site setting.

### Endpoint
- `POST /api/ask-nabeh/chat` (auth required).
- Body: `{ messages: [{ role: "user" | "assistant", content: string }] }`.
- Server prepends a GRC/cybersecurity system prompt and forwards to OpenAI (gpt-5.2) via the Replit AI Integrations proxy — **no OpenAI API key needed in env**.
- Response is **Server-Sent Events** (`text/event-stream`). Each chunk is a `data: {"content": "..."}` line.
- On streaming failure, the server emits a safe canned reply so the user always gets a response.

### Configuration
- `ASK_NABEH_DEBUG=1` enables verbose logging of upstream OpenAI responses.
- The button can be globally hidden by setting `showAskNabehButton` → `hidden` in admin settings.

---

## Knowledge Hub & Library Hub

**Files:** `artifacts/api-server/src/routes/hub.ts` (1,270 lines), `lib/db/src/schema/hub-content.ts`, `artifacts/be-aware/src/pages/knowledge-hub.tsx`, `artifacts/be-aware/src/pages/library-hub.tsx`, `artifacts/be-aware/src/components/admin-hub-section.tsx`.

### Shared model
Both hubs share the **`hub_content`** table; `hub_type` discriminates (`knowledge` / `library`). This means item creation, file upload, framework filtering, etc. all use the same code path.

### Differences in intent
- **Knowledge Hub** (`/knowledge-hub`) — *educational engagement*. Articles + videos with rich previews; meant to be read on-site.
- **Library Hub** (`/library-hub`) — *technical utility*. Downloadable templates, checklists (Excel/PDF), regulatory frameworks; meant to be downloaded.

### Content types
8 supported: `article`, `video`, `pdf`, `guide`, `checklist`, `awareness post`, `link`, `excel` (`.xlsx/.xls/.csv`).

### Frameworks (multi-select)
- `frameworks` is a JSONB array column (`["NCA ECC", "ISO 27001", …]`).
- Old `framework: text` column kept for backward compat — API normalizes both on read.
- Filter API uses Postgres `@>` containment + text equality for old rows.
- Admin form shows clickable chips: NCA ECC, SAMA CSF, ISO 27001, PDPL.

### LMS bridge
- Hub items have `lms_enabled` + `lms_passing_score` fields.
- Toggling `lms_enabled = true` triggers `syncHubLmsCourse()` in `hub.ts` which auto-creates / updates a corresponding `lms_courses` row.
- This lets editorial content be promoted to a structured LMS course without duplicating data.

### Admin workflow
1. Open admin **Hub** section → choose `Knowledge` or `Library` tab.
2. "+ New item" → fill bilingual fields, choose content type, multi-select frameworks, attach file via Upload modal.
3. Save → item is immediately visible on the public hub page (after React Query refetch).
4. Optionally enable LMS sync.

---

## LMS / Courses

**Files:** `artifacts/api-server/src/routes/lms.ts` (1,643 lines), `routes/org.ts` (876 lines), and 7 LMS-related schema files. Frontend pages: `lms-portal.tsx`, `lms-course.tsx`, `lms-dashboard.tsx`, `lms-accept-invite.tsx`, `my-learning.tsx`.

### Conceptual model
- A **course** has metadata, a video URL, optional quiz questions, a passing score, and a completion mode (`video_only` or `video_quiz`).
- A **user's progress** is uniquely keyed by `(userId, courseId)` — it persists even if the user leaves an org.
- A **quiz attempt** is an immutable log entry (history reporting).
- An **org** holds learners and managers; **assignments** map a course to a user within an org with an optional deadline.

### Learner journey
1. **Discovery** — browse `/lms` (public catalogue).
2. **Self-enrollment** — paid via Stripe → row in `course_enrollments`. Or assigned by org manager → row in `lms_assignments`.
3. **Take course** — `/learn/:id` or `/lms/:id` → video player. Progress is posted on every interval to `POST /lms/courses/:id/video-progress`.
   - In `video_only` mode, hitting 100% video = pass.
   - In `video_quiz` mode, video must be 100% AND quiz score ≥ `passing_score`.
4. **Quiz** — `POST /lms/courses/:id/quiz` with answers. Server scores, updates `lms_user_progress`, logs to `lms_quiz_attempts`. On pass, generates `certificate_token` (UUID), creates a notification, and sends a congratulations email.
5. **Certificate** — `/lms/certificate/:token` is publicly viewable; the page is built into the frontend and uses the token to fetch + render.
6. **Learner portal** — `/my-learning` has 4 tabs: Assigned Training (grouped Overdue / Not Started / In Progress / Completed), My Library (self-enrolled, excludes org-assigned), Certificates (PDF links), Quiz History.

### Manager journey
1. **Org membership** — manager invites learners by email → row in `org_members` (status `invited`) + tokenized `invite_tokens`.
2. **Invite acceptance** — learner visits `/lms/accept-invite?token=...`, validates the token (non-consuming `GET /api/org/invite/validate`), signs in if needed, then `POST /api/org/invite/accept` activates membership.
3. **Assign training** — manager picks a course + learners + deadline via the Assign Training tab.
4. **Track progress** — `/lms/dashboard` shows aggregate stats (total learners, completions, overdue, avg score) and per-learner drill-down.
5. **Quiz Results** tab — recent attempts across the org.

### Admin journey
- Admin owns course content (CRUD), quiz authoring, and global enrollment management (add / remove users from any course, revoke access).
- Revocations write to `lms_access_revocations` — checked alongside `paymentStatus` to gate access even for users who paid.

### Pricing
Stored as integer halalat (smallest SAR unit). Multiply by 100 from a SAR amount, divide on display.

---

## Site Settings

**Files:** `artifacts/api-server/src/routes/settings.ts`, `lib/db/src/schema/site-settings.ts`, `artifacts/be-aware/src/components/admin-settings-section.tsx`.

### Schema
Simple key/value store: `key` (PK), `value`, `label_en`, `label_ar`, `updated_at`.

### Endpoints
- `GET /api/settings` — public. Returns all settings; on first read, missing keys are seeded from `DEFAULT_SETTINGS`.
- `PUT /api/settings/:key` — admin only. Updates a single setting.

### Consumption
The frontend has a `site-settings` React Query that fetches once per session and is invalidated whenever an admin updates a value. A small `s(key)` helper in components reads the value with a fallback.

### Known keys
**Hero copy:** `hero_headline_en/ar`, `hero_subtext_en/ar`, `hero_cta_primary_en/ar`, `hero_cta_secondary_en/ar`.
**Contact:** `contact_email`, `footer_phone`, `footer_whatsapp`.
**Social:** `footer_social_x`, `footer_social_linkedin`, `footer_social_youtube`.
**Visibility (feature flags — `published` / `hidden`):**
- `section_org_visibility`
- `section_social_proof_visibility`
- `showAskNabehButton`
- `showLearningPortalCard`
- `showAwarenessVideosSection`
- `footer_visible`
- `footer_newsletter_enabled`

**Branding:** `footer_brand_en/ar`, `footer_desc_en/ar`, `footer_copyright_en/ar`.
**Legal:** `privacy_en/ar`, `terms_en/ar`, `privacy_last_updated`, `terms_last_updated`.
**AI:** `askNabehLabelEn/Ar`.

### Adding a new setting
1. Add a default to `DEFAULT_SETTINGS` in `settings.ts` (key, value, labels).
2. Add a row to the appropriate group in `admin-settings-section.tsx`.
3. Read the setting in the consuming component via the existing `site-settings` query.

---

## Main user flows (cheat-sheet)

| Flow | URL path | Files |
|---|---|---|
| Browse services | `/` → service cards → `/service/:slug` | `home.tsx`, `service-detail.tsx`, `services.ts` |
| Book a session | `/book-a-session` | `book-a-session.tsx`, `bookable-services.ts`, `availability.ts`, `sessions.ts` |
| Subscribe to newsletter | Footer form | `footer.tsx`, `newsletter.ts` |
| Pay for a course | `/lms/:id` → Stripe checkout → `/payment/success` | `payments.ts`, `lms.ts` |
| Use a coupon | At Stripe checkout (entered in checkout body) | `coupons.ts`, `payments.ts` |
| Take a course | `/learn/:id` → video → quiz → certificate | `lms.ts`, `lms-course.tsx` |
| Accept an org invite | `/lms/accept-invite?token=...` | `org.ts`, `lms-accept-invite.tsx` |
| Manage org learners | `/lms/dashboard` | `org.ts`, `lms.ts`, `lms-dashboard.tsx` |
| Self-assess maturity | `/survey` | `survey.tsx`, `survey-responses.ts` |
| Ask Nabeh | Floating button | `ask-nabeh.ts`, `layout.tsx` |
| Delete account | `/profile` → Delete button | `account-deletion.ts`, `delete-account-modal.tsx` |
