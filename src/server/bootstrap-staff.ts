/**
 * Bootstrap staff accounts on server start.
 *
 * Reads STAFF_BOOTSTRAP_JSON from secrets — a JSON array of
 * { email, name, password } objects. For each entry, if no account
 * with that email exists yet, it is created directly in the database
 * using BetterAuth's password hashing utilities.
 *
 * Once all accounts exist the secret can be removed; this function
 * becomes a no-op when the secret is absent or the accounts already exist.
 */
import { getSecret } from '#airo/secrets';
import { db } from '@/server/db/client';
import { user, account } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { hashPassword } from '@better-auth/utils/password';

interface StaffEntry {
  email: string;
  name?: string;
  password: string;
}

let ran = false;

export async function bootstrapStaffAccounts(): Promise<void> {
  if (ran) return;
  ran = true;

  const raw = getSecret('STAFF_BOOTSTRAP_JSON') as string | undefined;
  if (!raw || raw.trim() === '') return;

  let entries: StaffEntry[];
  try {
    entries = JSON.parse(raw) as StaffEntry[];
    if (!Array.isArray(entries)) return;
  } catch {
    console.warn('bootstrap: STAFF_BOOTSTRAP_JSON is not valid JSON — skipping');
    return;
  }

  for (const entry of entries) {
    if (!entry.email?.trim() || !entry.password?.trim()) continue;

    const email = entry.email.trim().toLowerCase();

    // Check if account already exists
    const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1);
    if (existing.length > 0) {
      console.log(`bootstrap: account already exists for ${email} — skipping`);
      continue;
    }

    try {
      const userId = randomUUID();
      const now = new Date();
      const passwordHash = await hashPassword(entry.password);

      // Insert the user row
      await db.insert(user).values({
        id: userId,
        email,
        name: entry.name?.trim() ?? email,
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      });

      // Insert the credential account row (BetterAuth credential provider)
      await db.insert(account).values({
        id: randomUUID(),
        userId,
        accountId: userId,
        providerId: 'credential',
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      });

      console.log(`bootstrap: created staff account for ${email}`);
    } catch (err) {
      console.error(`bootstrap: failed to create account for ${email}:`, String(err));
    }
  }
}
