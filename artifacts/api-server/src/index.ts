import app from "./app";
import { startReminderJob } from "./lib/reminderJob";

// Global safety nets — log the real error before Node exits so it appears
// in deployment logs (the default dump prints only minified stack context).
process.on("uncaughtException", (err) => {
  console.error("[FATAL] uncaughtException:", err?.message ?? err, err?.stack);
  process.exit(1);
});
process.on("unhandledRejection", (reason) => {
  console.error("[FATAL] unhandledRejection:", reason);
  process.exit(1);
});

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  startReminderJob();
});
