import "server-only";

import type { AppDb } from "./db";
import { auditLog } from "./schema";

export async function audit(
  db: AppDb,
  entry: {
    actorId?: string | null;
    actorLabel: string;
    action: string;
    entity: string;
    entityId?: string | null;
    detail?: string | null;
  },
) {
  await db.insert(auditLog).values({
    id: crypto.randomUUID(),
    actorId: entry.actorId ?? null,
    actorLabel: entry.actorLabel.slice(0, 120),
    action: entry.action.slice(0, 80),
    entity: entry.entity.slice(0, 80),
    entityId: entry.entityId ?? null,
    detail: entry.detail ? entry.detail.slice(0, 500) : null,
  });
}
