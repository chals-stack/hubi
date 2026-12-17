import "server-only";

import { and, asc, desc, eq, gte, ilike, or, sql } from "drizzle-orm";
import type { AppDb } from "./db";
import { conventionState, lomeParts } from "./format";
import {
  auditLog,
  communities,
  conventions,
  demoAccounts,
  events,
  integrationEvents,
  referents,
  registrations,
  whatsappMessages,
} from "./schema";
import type { Viewer } from "./types";

export async function listDemoLogins(db: AppDb) {
  return db
    .select({
      email: demoAccounts.email,
      password: demoAccounts.password,
      roleLabel: demoAccounts.roleLabel,
      personName: demoAccounts.personName,
    })
    .from(demoAccounts)
    .orderBy(demoAccounts.email);
}

export async function listCommunities(db: AppDb, viewer: Viewer | null, query = "") {
  const term = query.trim();
  const filters = [];
  if (viewer?.role === "responsable" && viewer.communityId) {
    filters.push(eq(communities.id, viewer.communityId));
  } else if (!viewer || viewer.role === "visiteur") {
    filters.push(eq(communities.isPublic, true));
  }
  if (term) {
    filters.push(or(ilike(communities.name, `%${term}%`), ilike(communities.neighborhood, `%${term}%`))!);
  }
  const rows = await db
    .select()
    .from(communities)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(communities.name);
  return rows;
}

export async function listPublicCommunities(db: AppDb) {
  return db.select().from(communities).where(eq(communities.isPublic, true)).orderBy(communities.name);
}

export async function getCommunity(db: AppDb, id: string) {
  const rows = await db.select().from(communities).where(eq(communities.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function listReferents(db: AppDb, communityId: string) {
  return db.select().from(referents).where(eq(referents.communityId, communityId)).orderBy(referents.fullName);
}

export async function listEvents(db: AppDb, options?: { communityId?: string; publicOnly?: boolean }) {
  const filters = [];
  if (options?.communityId) filters.push(eq(events.communityId, options.communityId));
  if (options?.publicOnly) filters.push(eq(events.isPublic, true));
  return db
    .select({
      event: events,
      communityName: communities.name,
      communityStatus: communities.status,
    })
    .from(events)
    .innerJoin(communities, eq(communities.id, events.communityId))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(asc(events.startsAt));
}

export async function getEvent(db: AppDb, id: string) {
  const rows = await db
    .select({ event: events, communityName: communities.name })
    .from(events)
    .innerJoin(communities, eq(communities.id, events.communityId))
    .where(eq(events.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export const EVENT_SEAT_CAP = 300;

export async function eventIsFull(db: AppDb, eventId: string) {
  const rows = await db.select({ id: registrations.id }).from(registrations).where(eq(registrations.eventId, eventId)).limit(EVENT_SEAT_CAP);
  return rows.length >= EVENT_SEAT_CAP;
}

export async function listRegistrations(db: AppDb, eventId: string) {
  return db.select().from(registrations).where(eq(registrations.eventId, eventId)).orderBy(registrations.createdAt);
}

export async function listConventions(db: AppDb) {
  const rows = await db
    .select({ convention: conventions, communityName: communities.name })
    .from(conventions)
    .innerJoin(communities, eq(communities.id, conventions.communityId))
    .orderBy(asc(conventions.expiresOn));
  return rows.map((row) => ({
    ...row,
    state: conventionState(row.convention.expiresOn, row.convention.alertDays),
  }));
}

export async function getConvention(db: AppDb, id: string) {
  const rows = await db
    .select({ convention: conventions, communityName: communities.name })
    .from(conventions)
    .innerJoin(communities, eq(communities.id, conventions.communityId))
    .where(eq(conventions.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  return { ...row, state: conventionState(row.convention.expiresOn, row.convention.alertDays) };
}

export async function listAudit(db: AppDb) {
  return db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(200);
}

export async function listIntegrationEvents(db: AppDb) {
  return db.select().from(integrationEvents).orderBy(desc(integrationEvents.createdAt)).limit(30);
}

export async function listWhatsappMessages(db: AppDb, phone: string) {
  return db
    .select()
    .from(whatsappMessages)
    .where(eq(whatsappMessages.phone, phone))
    .orderBy(asc(whatsappMessages.createdAt))
    .limit(80);
}

export async function listWhatsappSignups(db: AppDb, communityId?: string) {
  const filters = [eq(registrations.source, "whatsapp")];
  if (communityId) filters.push(eq(events.communityId, communityId));
  return db
    .select({
      id: registrations.id,
      displayName: registrations.displayName,
      eventId: registrations.eventId,
      eventTitle: events.title,
      createdAt: registrations.createdAt,
    })
    .from(registrations)
    .innerJoin(events, eq(events.id, registrations.eventId))
    .where(and(...filters))
    .orderBy(desc(registrations.createdAt))
    .limit(5);
}

export async function impactStats(db: AppDb, communityId?: string) {
  const filters = communityId ? eq(events.communityId, communityId) : undefined;
  const rows = await db.select().from(events).where(filters);
  const communityRows = communityId
    ? await db.select().from(communities).where(eq(communities.id, communityId))
    : await db.select().from(communities);
  const conventionRows = communityId
    ? await db.select().from(conventions).where(eq(conventions.communityId, communityId))
    : await db.select().from(conventions);

  const done = rows.filter((row) => row.status === "done");
  const participants = done.reduce((sum, row) => sum + row.attendanceCount, 0);
  const youth = done.reduce((sum, row) => sum + row.youthCount, 0);
  const activeCommunities = communityRows.filter((row) => row.status === "active").length;
  const expiring = conventionRows.filter((row) => conventionState(row.expiresOn, row.alertDays) === "expiring");
  const expired = conventionRows.filter((row) => conventionState(row.expiresOn, row.alertDays) === "expired");

  const months = new Map<string, { label: string; events: number; participants: number }>();
  for (const row of done) {
    const parts = lomeParts(row.startsAt);
    const current = months.get(parts.monthKey) ?? {
      label: new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Lome", month: "short", year: "2-digit" }).format(row.startsAt),
      events: 0,
      participants: 0,
    };
    current.events += 1;
    current.participants += row.attendanceCount;
    months.set(parts.monthKey, current);
  }

  const byCommunity = new Map<string, number>();
  for (const row of done) {
    byCommunity.set(row.communityId, (byCommunity.get(row.communityId) ?? 0) + row.attendanceCount);
  }
  const names = new Map(communityRows.map((row) => [row.id, row.name]));

  return {
    eventsTotal: rows.length,
    eventsDone: done.length,
    eventsUpcoming: rows.filter((row) => row.status === "planned").length,
    participants,
    youth,
    activeCommunities,
    expiring: expiring.length,
    expired: expired.length,
    byMonth: [...months.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, value]) => value),
    byCommunity: [...byCommunity.entries()]
      .map(([id, count]) => ({ name: names.get(id) ?? "Communauté", count }))
      .sort((a, b) => b.count - a.count),
    recent: [...done].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime()).slice(0, 8),
  };
}

export async function upcomingPublic(db: AppDb, limit = 5) {
  return db
    .select({ event: events, communityName: communities.name })
    .from(events)
    .innerJoin(communities, eq(communities.id, events.communityId))
    .where(and(eq(events.status, "planned"), eq(events.isPublic, true), gte(events.startsAt, new Date(Date.now() - 86_400_000))))
    .orderBy(asc(events.startsAt))
    .limit(limit);
}

export async function registrationCount(db: AppDb, eventId: string) {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(registrations)
    .where(and(eq(registrations.eventId, eventId), eq(registrations.status, "registered")));
  return Number(rows[0]?.count ?? 0);
}
