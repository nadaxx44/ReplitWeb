import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { clerkMiddleware } from "@clerk/express";
import { CLERK_PROXY_PATH, clerkProxyMiddleware } from "./middlewares/clerkProxyMiddleware";
import router from "./routes";

const UPLOADS_DIR = path.resolve("/home/runner/workspace/uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const app: Express = express();

app.set("trust proxy", 1);

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

app.use(cors({ credentials: true, origin: true }));

app.use("/uploads", express.static(UPLOADS_DIR));
app.use("/api/uploads", express.static(UPLOADS_DIR));

// Stripe webhook needs raw body for signature verification — must be before express.json()
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(clerkMiddleware());

// Catch malformed-JWT and other Clerk parser exceptions BEFORE they reach routes.
// Without this, sending `Authorization: Bearer <garbage>` produces a 500 with a
// stack trace exposing internal node_modules paths.
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (!err) return next();
  const message = err instanceof Error ? err.message : String(err);
  const isJwtError =
    /jwt|token|rfc4648|Unexpected end of data|decodeJwt|verifyJwt/i.test(message) ||
    (err as { name?: string })?.name === "SyntaxError";
  if (isJwtError) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  return next(err);
});

app.use("/api", router);

// Final JSON error handler — never leak stack traces to clients.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[api] unhandled error:", err);
  if (res.headersSent) return;
  res.status(500).json({ error: "Internal server error" });
});

export default app;
