# Frontend Overview (`artifacts/be-aware`)

The user-facing application is a **React 19 + Vite** single-page app written in TypeScript. It serves the public marketing site, the authenticated learner experience, the LMS portal, and the admin panel — all under a single Wouter router.

## Tech stack

- **Framework:** React 19 + Vite 7
- **Routing:** [wouter](https://github.com/molefrog/wouter) (lightweight, hook-based)
- **Data layer:** TanStack React Query 5
- **Auth:** [@clerk/clerk-react](https://clerk.com/docs)
- **UI:** Tailwind CSS 3 + [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) + Framer Motion
- **Forms:** React Hook Form + Zod
- **i18n:** Custom utility (`src/lib/i18n.ts`) — covers UI labels only; **all service / hub / LMS content is DB-driven**.
- **Editor:** TipTap (used in admin content editors)
- **Markdown:** react-markdown + remark-gfm

## Source layout

```
artifacts/be-aware/src/
├── App.tsx              # Root: ClerkProvider, QueryClient, Wouter routes
├── main.tsx             # ReactDOM bootstrap
├── index.css            # Tailwind layers + global styles
│
├── pages/               # Route-level components (one file per URL)
├── components/          # Shared UI: layout, nav, footer, admin panel sections, etc.
│   └── ui/              # shadcn/ui primitives (button, dialog, toast, …)
├── lib/                 # Frontend utilities (api client, i18n, analytics, auth helpers)
├── hooks/               # Custom React hooks (use-toast, use-mobile, …)
└── data/                # Static fallback data
```

## Routing map

All routes are declared in `App.tsx`. Authenticated routes are wrapped in `<ProtectedRoute>` (see `components/protected-route.tsx`).

### Public routes
| Path | Page | Notes |
|---|---|---|
| `/` | `home.tsx` | Marketing landing — Hero, Services, Stats, Trust Badges, Social Proof, etc. |
| `/sign-in/*?` | `sign-in.tsx` | Clerk-hosted sign-in widget |
| `/sign-up/*?` | `sign-up.tsx` | Clerk-hosted sign-up widget |
| `/knowledge-hub` | `knowledge-hub.tsx` | Public-facing knowledge content list + filters |
| `/library-hub` | `library-hub.tsx` | Public-facing downloadable resources |
| `/book-a-session` | `book-a-session.tsx` | Multi-step booking wizard |
| `/survey/:id` | `public-survey.tsx` | Tokenized public survey form |
| `/service/:slug` | `service-detail.tsx` | Generic DB-driven service detail page |
| `/consulting`, `/vciso`, `/vapt` | `<ServiceRedirect>` | Backward-compat aliases that redirect to `/service/:slug` |
| `/frameworks` | `framework-awareness.tsx` | Framework Awareness landing |
| `/lms` | `lms-portal.tsx` | Public LMS course catalogue |
| `/lms/accept-invite`, `/org/invite/accept` | `lms-accept-invite.tsx` | Tokenized org invite acceptance |
| `/privacy`, `/terms` | `privacy.tsx`, `terms.tsx` | Legal pages — content sourced from `site_settings` |

### Authenticated routes (require sign-in)
| Path | Page | Notes |
|---|---|---|
| `/profile` | `profile.tsx` | User profile + account deletion |
| `/my-learning` | `my-learning.tsx` | Learner portal (Assigned, Library, Certificates, Quiz History) |
| `/learn/:id`, `/lms/:id` | `lms-course.tsx` | Course player (video + quiz) |
| `/lms/dashboard` | `lms-dashboard.tsx` | Manager dashboard (requires active org membership with `manager` role) |
| `/payment/success` | `payment-success.tsx` | Stripe redirect handler |
| `/question-bank`, `/survey`, `/roadmap` | various | Authenticated tools |

### Admin route
| Path | Page | Notes |
|---|---|---|
| `/admin` | `admin.tsx` | Admin panel — see [ADMIN_PANEL_OVERVIEW.md](./ADMIN_PANEL_OVERVIEW.md). Gated by `publicMetadata.role === "admin"`. |

## Cross-cutting frontend concerns

- **Base path:** `import.meta.env.BASE_URL` is used everywhere (image paths, API client, redirects). Never hard-code root-relative URLs (`/api/...`) — always prepend the base path.
- **Page tracking:** `<PageTracker>` in `App.tsx` fires `track("page_view", …)` on every route change.
- **Scroll-to-top:** `<ScrollToTop>` resets scroll position on navigation.
- **Clerk + React Query sync:** `<ClerkQueryCacheInvalidator>` clears the React Query cache on sign-out so stale authenticated data doesn't leak between users.
- **Floating UI:** `StickyBookCTA` and `StickyAskNabehCTA` (in `layout.tsx`) are mounted globally. The Ask Nabeh button is gated by the `showAskNabehButton` site setting.
- **Mobile drawer:** Rendered outside the `<nav>` element at the document root so its `z-index` truly sits above all other floating UI.
- **Error boundary:** `<ErrorBoundary>` wraps the whole app to prevent white-screens on render errors.

## Bilingual support

- Language is controlled by `LanguageProvider` (`src/lib/language-context.tsx`) — toggles HTML `dir="rtl|ltr"` and `lang="ar|en"` on the root.
- UI strings come from `src/lib/i18n.ts` — a flat key/value store keyed by locale.
- **Content** (services, hub items, courses, settings) is stored bilingually in the database (`*_en` / `*_ar` columns). The frontend picks the right column based on the active language.
- All custom components must support RTL (use `start`/`end` Tailwind logical utilities, not `left`/`right`).

## Adding a new page

1. Create the component in `src/pages/your-page.tsx`.
2. Lazy-import it in `App.tsx` (or import directly if small).
3. Add a `<Route path="/your-path" component={YourPage} />` line.
4. If the page needs auth, wrap in `<ProtectedRoute>`.
5. If the page needs admin, gate inside the component using `useUser()` from Clerk.
