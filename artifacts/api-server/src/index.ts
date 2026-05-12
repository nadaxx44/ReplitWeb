import net from "net";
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

// Register this process with the Replit port-authority monitor so the
// workspace can detect when we start listening.  The socket only exists
// inside a Replit container; the connection is kept alive for the lifetime
// of the process.  Errors are silently ignored so the server still starts
// normally outside of Replit.
function connectToReplitPortAuthority() {
  const SOCK = "/run/replit/socks/portauthority.sock";
  const sock = net.createConnection(SOCK);
  sock.on("error", () => {
    /* not running inside Replit — ignore */
  });
  sock.on("close", () => {
    // Re-connect after a short delay if the socket closes unexpectedly.
    setTimeout(connectToReplitPortAuthority, 2000);
  });
}

connectToReplitPortAuthority();

app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on port ${port}`);
  startReminderJob();
});
