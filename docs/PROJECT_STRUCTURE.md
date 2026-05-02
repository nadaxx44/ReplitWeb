# Project Structure

BeAware Cybersecurity ("كن نبيه") is a bilingual (English / Arabic) cybersecurity platform built as a **pnpm workspace monorepo** on Node.js 24 + TypeScript 5.9.

## Top-level layout

```
.
├── artifacts/              # Deployable applications (each has its own port + workflow)
│   ├── api-server/         # Express 5 API + Stripe webhook + Clerk proxy
│   ├── be-aware/           # React + Vite public site, admin panel, LMS portal
│   └── mockup-sandbox/     # Internal Vite design sandbox (NOT deployed in prod)
│
├── lib/                    # Shared workspace packages (TypeScript project references)
│   ├── db/                 # Drizzle ORM schema + db client (single source of truth)
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-zod/            # Generated Zod schemas (do not edit by hand)
│   ├── api-client-react/   # Generated React Query hooks (do not edit by hand)
│   ├── integrations/       # Replit integrations base
│   ├── integrations-openai-ai-server/   # Server-side OpenAI proxy helper
│   └── integrations-openai-ai-react/    # Client-side OpenAI proxy helper
│
├── docs/                   # ← this folder (handover documentation)
├── scripts/                # Utility scripts (db migrations, seeds, post-merge)
├── attached_assets/        # User-uploaded reference assets
├── uploads/                # Runtime upload directory (served at /uploads, /api/uploads)
│
├── pnpm-workspace.yaml     # Workspace package globs + dependency catalog + security overrides
├── package.json            # Root package (private, scripts only)
├── tsconfig.base.json      # Shared compiler options
├── tsconfig.json           # Project references root
├── .replit                 # Replit dev container config (workflows, ports, deploy)
└── replit.md               # Living overview / agent memory
```

## Artifacts (deployable apps)

Each artifact is registered in `.replit` and runs as its own workflow on its own port.

| Artifact | Kind | Workflow command | Notes |
|---|---|---|---|
| `api-server` | api | `pnpm --filter @workspace/api-server run dev` | Express 5, port from `PORT` env. Mounts all routes under `/api`. |
| `be-aware` | web | `pnpm --filter @workspace/be-aware run dev` | Vite dev server with React + Wouter. The public site, admin panel, and LMS all live here. |
| `mockup-sandbox` | design | `pnpm --filter @workspace/mockup-sandbox run dev` | Internal-only — used to prototype components in iframes on the canvas. Not part of the production deploy surface. |

## Shared libraries (`lib/`)

- **`@workspace/db`** — Drizzle schemas + a singleton `db` client. Every backend route imports from here. Schema files live in `lib/db/src/schema/` and are re-exported via `index.ts`. See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md).
- **`@workspace/api-spec`** — Source of truth for the API contract. Owns `openapi.yaml` + Orval config. Run codegen with `pnpm --filter @workspace/api-spec run codegen`.
- **`@workspace/api-zod`** — Generated Zod schemas matching the OpenAPI spec. Used by the api-server for response validation and by the frontend for form validation.
- **`@workspace/api-client-react`** — Generated React Query hooks. Most data fetching in the frontend uses these.

## Build / dev model

- pnpm workspaces + TypeScript composite/project references → fast incremental builds.
- The dev container runs **three** workflows simultaneously: API server, web, and (optionally) the mockup sandbox.
- Vite serves the frontend; the API runs as a separate process. The frontend talks to the API via the artifact's `BASE_URL` (see `import.meta.env.BASE_URL` usage in `App.tsx`).
- Authentication uses **Clerk** (proxied through `/clerk/*` on the api-server to avoid CORS pitfalls).
- The PostgreSQL database is provided by Replit and exposed via `DATABASE_URL`.

## Where to start when reading the code

| To understand… | Start here |
|---|---|
| App routing | `artifacts/be-aware/src/App.tsx` |
| API surface | `artifacts/api-server/src/routes/index.ts` (route mounts) |
| Server bootstrap | `artifacts/api-server/src/app.ts` |
| Database tables | `lib/db/src/schema/index.ts` |
| Auth gating | `artifacts/api-server/src/middlewares/requireAdmin.ts`, `requireAuth.ts` |
| Site-wide settings | `artifacts/api-server/src/routes/settings.ts` + `admin-settings-section.tsx` |

See the topic-specific docs in this folder for deeper dives.
