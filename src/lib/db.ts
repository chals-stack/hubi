import "server-only";

import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

export type AppDb = NodePgDatabase<typeof schema> | PgliteDatabase<typeof schema>;

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";

const cache = globalThis as unknown as {
  hubiPool?: pg.Pool;
  hubiDb?: AppDb;
  hubiLocal?: Promise<AppDb>;
};

export function hasDatabaseUrl() {
  return databaseUrl !== "";
}

export async function getDb(): Promise<AppDb> {
  if (databaseUrl !== "") {
    cache.hubiPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    cache.hubiDb ??= drizzlePg(cache.hubiPool, { schema });
    return cache.hubiDb;
  }
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  if (published && !building) {
    throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
  }
  cache.hubiLocal ??= startLocal().catch((error: unknown) => {
    cache.hubiLocal = undefined;
    throw error;
  });
  return cache.hubiLocal;
}

async function startLocal(): Promise<AppDb> {
  const client = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await client.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await client.query<{ name: string }>("select name from schema_migrations")).rows.map((row) => row.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files.filter((name) => !done.has(name))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await client.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return drizzlePglite(client, { schema });
  } catch (error) {
    await client.close().catch(() => undefined);
    throw error;
  }
}
