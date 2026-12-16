import "server-only";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { ensureReady } from "./ready";
import { user } from "./schema";
import { isRole, type Viewer } from "./types";

export async function readViewer(): Promise<Viewer | null> {
  const { auth, db } = await ensureReady();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return null;
  const rows = await db.select().from(user).where(eq(user.id, session.user.id)).limit(1);
  const row = rows[0];
  if (!row || !isRole(row.role)) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    communityId: row.communityId,
  };
}

export function canManageCommunity(viewer: Viewer | null, communityId: string) {
  if (!viewer) return false;
  if (viewer.role === "admin") return true;
  return viewer.role === "responsable" && viewer.communityId === communityId;
}

export function canSeeReferents(viewer: Viewer | null, communityId: string) {
  return canManageCommunity(viewer, communityId);
}
