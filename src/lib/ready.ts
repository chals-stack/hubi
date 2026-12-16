import "server-only";

import { randomBytes } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { createAuth, type Auth } from "./auth";
import { getDb, type AppDb } from "./db";
import { DEMO_PEOPLE } from "./ids";
import { account, appSecrets, demoAccounts, user } from "./schema";

export type Ready = { db: AppDb; auth: Auth };

const state = globalThis as unknown as { hubiReady?: Promise<Ready> };

export function ensureReady(): Promise<Ready> {
  state.hubiReady ??= start().catch((error: unknown) => {
    state.hubiReady = undefined;
    throw error;
  });
  return state.hubiReady;
}

async function start(): Promise<Ready> {
  const db = await getDb();
  const secret = await loadSecret(db);
  const auth = createAuth(db, secret);
  await seedDemoUsers(db);
  return { db, auth };
}

async function loadSecret(db: AppDb) {
  const fromEnv = process.env.BETTER_AUTH_SECRET?.trim();
  if (fromEnv) return fromEnv;
  const rows = await db.select().from(appSecrets).where(eq(appSecrets.name, "auth_secret")).limit(1);
  if (rows[0]?.value) return rows[0].value;
  const value = randomBytes(32).toString("base64url");
  await db.insert(appSecrets).values({ name: "auth_secret", value }).onConflictDoNothing();
  const again = await db.select().from(appSecrets).where(eq(appSecrets.name, "auth_secret")).limit(1);
  if (!again[0]?.value) throw new Error("Clé de session introuvable.");
  return again[0].value;
}

function makePassword() {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(8);
  let out = "hubi-";
  for (const byte of bytes) out += alphabet[byte % alphabet.length];
  return out;
}

async function seedDemoUsers(db: AppDb) {
  for (const person of DEMO_PEOPLE) {
    const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, person.email)).limit(1);
    const known = await db.select({ email: demoAccounts.email }).from(demoAccounts).where(eq(demoAccounts.email, person.email)).limit(1);
    if (existing[0] && known[0]) continue;
    if (existing[0]) continue;
    const password = makePassword();
    const passwordHash = await hashPassword(password);
    const id = crypto.randomUUID();
    const now = new Date();
    try {
      await db.transaction(async (tx) => {
        await tx.insert(user).values({
          id,
          name: person.name,
          email: person.email,
          emailVerified: true,
          role: person.role,
          communityId: person.communityId,
          createdAt: now,
          updatedAt: now,
        });
        await tx.insert(account).values({
          id: crypto.randomUUID(),
          accountId: id,
          providerId: "credential",
          userId: id,
          password: passwordHash,
          createdAt: now,
          updatedAt: now,
        });
        await tx.insert(demoAccounts).values({
          email: person.email,
          password,
          roleLabel: person.roleLabel,
          personName: person.name,
        });
      });
    } catch {
      // Une autre instance a pu créer le compte entre-temps.
    }
  }
}
