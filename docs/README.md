# BeAware Cybersecurity — Documentation

Handover documentation for future maintainers. Start with [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md), then dive into the topic you need.

## Index

| Doc | What's inside |
|---|---|
| [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) | Monorepo layout, artifacts, shared libs, where to start reading |
| [FRONTEND_OVERVIEW.md](./FRONTEND_OVERVIEW.md) | React + Vite app: tech stack, routing map, conventions |
| [BACKEND_OVERVIEW.md](./BACKEND_OVERVIEW.md) | Express API: middleware stack, request lifecycle, route catalog |
| [ADMIN_PANEL_OVERVIEW.md](./ADMIN_PANEL_OVERVIEW.md) | Admin sections, common workflows, gating |
| [API_ROUTES.md](./API_ROUTES.md) | Endpoint catalog grouped by router with auth markers |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | All Drizzle tables grouped by domain + bilingual / pricing conventions |
| [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) | Required + optional env vars, domain-rollout checklist |
| [DEPLOYMENT_NOTES.md](./DEPLOYMENT_NOTES.md) | Pre-deploy checklist, post-deploy verification, rollback, gotchas |
| [SECURITY_NOTES.md](./SECURITY_NOTES.md) | Auth, authorization, CORS, rate limiting, hardening options |
| [SUBSYSTEMS.md](./SUBSYSTEMS.md) | How Newsletter, Ask Nabeh, Hub, LMS, and Site Settings work end-to-end |

The living project overview / agent memory remains in the root [`replit.md`](../replit.md).

## Conventions

- Bilingual content lives in `*_en` / `*_ar` columns; UI strings only live in `i18n.ts`.
- Prices are integers in halalat (smallest SAR unit).
- Never hard-code root-relative URLs — always prefix with the artifact's `BASE_URL`.
- Never commit secret values; manage via Replit Secrets.
