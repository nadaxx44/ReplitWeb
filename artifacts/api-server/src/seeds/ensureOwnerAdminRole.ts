/**
 * ensureOwnerAdminRole
 *
 * Runs once at server startup (dev + production).
 * Guarantees the platform owner account has role=admin in:
 *   1. user_roles DB table
 *   2. Clerk publicMetadata (so frontend clerkMetaRole fallback works immediately)
 *
 * Safe to re-run — uses ON CONFLICT DO NOTHING / only updates when needed.
 */

import { db } from "@workspace/db";
import { userRolesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { clerkClient } from "@clerk/express";

const OWNER_USER_ID = "user_3BxEO1Dl7UMgCpSv3vWFTxIVogQ";
const OWNER_EMAIL   = "mohmmadqahtani@gmail.com";

async function ensureClerkOwnerMetadata(): Promise<void> {
  try {
    const user = await clerkClient.users.getUser(OWNER_USER_ID);
    const meta = user.publicMetadata as Record<string, unknown>;
    if (meta?.role !== "admin") {
      await clerkClient.users.updateUserMetadata(OWNER_USER_ID, {
        publicMetadata: { ...meta, role: "admin" },
      });
      console.log("[ownerSeed] Clerk publicMetadata.role set to admin.");
    }
  } catch (err) {
    console.warn("[ownerSeed] Could not update Clerk metadata:", (err as Error).message);
  }
}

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
      } else {
        console.log("[ownerSeed] Owner admin role already present — skipping DB insert.");
      }
      await ensureClerkOwnerMetadata();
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
    await ensureClerkOwnerMetadata();
  } catch (err) {
    console.error("[ownerSeed] Failed to seed owner admin role:", err);
  }
}
