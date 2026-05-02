import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import fs from "fs";
import { clerkMiddleware } from "@clerk/express";
import { CLERK_PROXY_PATH, clerkProxyMiddleware } from "./middlewares/clerkProxyMiddleware";
import router from "./routes";

const UPLOADS_DIR = path.resolve("/home/runner/workspace/uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const app: Express = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

function normaliseOrigin(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

const allowedOrigins = new Set<string>();
function addOrigin(raw: string | undefined) {
  if (!raw) return;
  const o = normaliseOrigin(raw);
  if (o) allowedOrigins.add(o);
}
addOrigin(process.env.SITE_URL);
process.env.REPLIT_DOMAINS?.split(",").forEach((d) => addOrigin(`https://${d.trim()}`));
process.env.ADMIN_ALLOWED_ORIGINS?.split(",").forEach((o) => addOrigin(o));
if (process.env.NODE_ENV !== "production") {
  if (process.env.REPLIT_DEV_DOMAIN) addOrigin(`https://${process.env.REPLIT_DEV_DOMAIN}`);
}

const isProduction = process.env.NODE_ENV === "production";

app.use(
  cors({
    credentials: true,
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      const normalised = normaliseOrigin(origin);
      if (!normalised) return cb(new Error("Not allowed by CORS"));
      if (allowedOrigins.has(normalised)) return cb(null, true);
      if (!isProduction && allowedOrigins.size === 0) {
        return cb(null, true);
      }
      return cb(new Error("Not allowed by CORS"));
    },
  }),
);

app.use("/uploads", express.static(UPLOADS_DIR));
app.use("/api/uploads", express.static(UPLOADS_DIR));

app.use("/api/payments/webhook", express.raw({ type: "application/json" }));

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

app.use(clerkMiddleware());

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (!err) return next();
  const e = err as Error & { type?: string; body?: unknown };
  const message = e?.message ?? String(err);
  const name = e?.name ?? "";
  const stack = e?.stack ?? "";

  if (e?.type === "entity.parse.failed" || (name === "SyntaxError" && "body" in (err as object))) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  if (e?.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body too large" });
  }

  const isClerkError =
    /@clerk\+?backend|decodeJwt|verifyJwt|verifyToken|authenticateRequest/.test(stack) ||
    /\b(jwt|rfc4648|Invalid signature|Invalid token)\b/i.test(message) ||
    name.startsWith("JWT");

  if (isClerkError) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  return next(err);
});

app.use("/api", router);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[api] unhandled error:", err);
  if (res.headersSent) return;
  res.status(500).json({ error: "Internal server error" });
});

export default app;
