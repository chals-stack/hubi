import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import type { AppDb } from "./db";
import { audit } from "./audit";
import * as schema from "./schema";

export function createAuth(db: AppDb, secret: string) {
  return betterAuth({
    secret,
    database: drizzleAdapter(db as NodePgDatabase<typeof schema>, {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 8,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "visiteur",
          input: false,
        },
        communityId: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },
    session: {
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    trustedOrigins: (request) => {
      if (!request) return [];
      const origin = request.headers.get("origin");
      if (!origin || origin === "null") return [];
      const site = request.headers.get("sec-fetch-site");
      if (site === "cross-site" || site === "same-site") return [];
      return [origin];
    },
    databaseHooks: {
      session: {
        create: {
          after: async (created) => {
            try {
              const rows = await db
                .select({ email: schema.user.email, name: schema.user.name })
                .from(schema.user)
                .where(eq(schema.user.id, created.userId))
                .limit(1);
              const person = rows[0];
              await audit(db, {
                actorId: created.userId,
                actorLabel: person?.name || person?.email || "Compte",
                action: "connexion",
                entity: "session",
                entityId: created.id,
                detail: "Ouverture de session.",
              });
            } catch {
              // La connexion reste valide si le journal n'a pas pu être écrit.
            }
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;
