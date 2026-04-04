import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export async function seedAdmin(): Promise<void> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return;

  const existing = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  if (existing.length > 0) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await db.insert(usersTable).values({
    email,
    passwordHash,
    firstName: "Admin",
    role: "admin",
  });

  console.log(`[seed] Admin account created for ${email}`);
}
