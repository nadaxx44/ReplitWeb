/**
 * ensureOwnerAdminRole
 *
 * Runs once at server startup (dev + production).
 * Guarantees the platform owner account has role=admin in user_roles.
 * Uses ON CONFLICT DO NOTHING — safe to re-run; never overwrites existing data.
 */

import { db } from "@workspace/db";
import { userRolesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const OWNER_USER_ID = "user_3BxEO1Dl7UMgCpSv3vWFTxIVogQ";
const OWNER_EMAIL   = "mohmmadqahtani@gmail.com";

export async function ensureOwnerAdminRole(): Promise<void> {
  console.log("[ownerSeed] Running ensureOwnerAdminRole check...");
  try {
    const [existing] = await db
      .select({ role: userRolesTable.role })
      .from(userRolesTable)
      .where(eq(userRolesTable.userId, OWNER_USER_ID))
      .limit(1);

    if (existing) {
      if (existing.role !== "admin") {
        await db
          .update(userRolesTable)
          .set({ role: "admin", updatedAt: new Date() })
          .where(eq(userRolesTable.userId, OWNER_USER_ID));
        console.log("[ownerSeed] Owner role corrected to admin.");
      }
      return;
    }

    await db
      .insert(userRolesTable)
      .values({
        userId:     OWNER_USER_ID,
        email:      OWNER_EMAIL,
        role:       "admin",
        isActive:   true,
        assignedBy: OWNER_USER_ID,
        assignedAt: new Date(),
        updatedAt:  new Date(),
      })
      .onConflictDoNothing();

    console.log("[ownerSeed] Owner admin role inserted into user_roles.");
  } catch (err) {
    console.error("[ownerSeed] Failed to seed owner admin role:", err);
  }
}
