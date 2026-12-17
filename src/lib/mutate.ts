import "server-only";

import { and, eq } from "drizzle-orm";
import { draftCompteRendu, draftNarrative } from "./ai";
import { audit } from "./audit";
import type { AppDb } from "./db";
import {
  clampText,
  domainsFromInput,
  keepLines,
  parseLomeDateTime,
  slugify,
} from "./format";
import { checked, integerField } from "./http";
import { publishChannels } from "./channels";
import { exportToNotion, importFromNotion, postSlack, saveSetting, slackAnnouncement } from "./integrations";
import { eventIsFull, getCommunity, getEvent } from "./queries";
import {
  communities,
  conventions,
  events,
  referents,
  registrations,
} from "./schema";
import { canManageCommunity } from "./session";
import type { Viewer } from "./types";
import { formatDateTime } from "./format";
import { assessSlot, spaceById, spaceFromLocation } from "./hours";

const CONSENT = "J'accepte que ces informations minimales soient enregistrées pour le suivi avec l'Institut français du Togo.";

export async function createCommunity(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/communautes" };
  const name = clampText(fields.name, 80);
  const summary = clampText(fields.summary, 180);
  const description = keepLines(fields.description, 2000);
  if (name.length < 2 || summary.length < 4 || description.length < 4) {
    return { error: "champs", redirectTo: "/communautes/nouvelle" };
  }
  const id = crypto.randomUUID();
  let slug = slugify(name);
  const clash = await db.select({ id: communities.id }).from(communities).where(eq(communities.slug, slug)).limit(1);
  if (clash[0]) slug = `${slug}-${id.slice(0, 4)}`;
  await db.insert(communities).values({
    id,
    name,
    slug,
    summary,
    description,
    domains: domainsFromInput(fields.domains),
    status: fields.status === "pause" || fields.status === "archive" ? fields.status : "active",
    neighborhood: clampText(fields.neighborhood, 80) || "Lomé",
    audience: clampText(fields.audience, 120) || "Public local",
    isPublic: fields.isPublic !== "false",
    updatedAt: new Date(),
  });
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "communaute.creer", entity: "communaute", entityId: id, detail: name });
  return { redirectTo: `/communautes/${id}`, ok: "communaute" };
}

export async function updateCommunity(db: AppDb, viewer: Viewer, id: string, fields: Record<string, string>) {
  if (!canManageCommunity(viewer, id)) return { error: "interdit", status: 403, redirectTo: "/communautes" };
  const current = await getCommunity(db, id);
  if (!current) return { error: "introuvable", status: 404, redirectTo: "/communautes" };
  const name = clampText(fields.name, 80);
  const summary = clampText(fields.summary, 180);
  const description = keepLines(fields.description, 2000);
  if (name.length < 2 || summary.length < 4 || description.length < 4) {
    return { error: "champs", redirectTo: `/communautes/${id}` };
  }
  await db
    .update(communities)
    .set({
      name,
      summary,
      description,
      domains: domainsFromInput(fields.domains),
      neighborhood: clampText(fields.neighborhood, 80) || current.neighborhood,
      audience: clampText(fields.audience, 120) || current.audience,
      status: viewer.role === "admin" && (fields.status === "pause" || fields.status === "archive" || fields.status === "active") ? fields.status : current.status,
      isPublic: viewer.role === "admin" ? fields.isPublic !== "false" : current.isPublic,
      updatedAt: new Date(),
    })
    .where(eq(communities.id, id));
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "communaute.modifier", entity: "communaute", entityId: id, detail: name });
  return { redirectTo: `/communautes/${id}`, ok: "fiche" };
}

export async function createReferent(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  const communityId = fields.communityId ?? "";
  if (!canManageCommunity(viewer, communityId)) return { error: "interdit", status: 403, redirectTo: "/communautes" };
  if (!checked(fields.consent)) return { error: "consent", redirectTo: `/communautes/${communityId}` };
  const fullName = clampText(fields.fullName, 80);
  const roleTitle = clampText(fields.roleTitle, 80);
  const phone = clampText(fields.phone, 24);
  const email = clampText(fields.email, 120);
  if (fullName.length < 2 || roleTitle.length < 2 || (!phone && !email)) {
    return { error: "champs", redirectTo: `/communautes/${communityId}` };
  }
  const id = crypto.randomUUID();
  await db.insert(referents).values({
    id,
    communityId,
    fullName,
    roleTitle,
    phone: phone || null,
    email: email || null,
    consent: true,
    consentAt: new Date(),
    consentText: CONSENT,
  });
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: "referent.creer",
    entity: "referent",
    entityId: id,
    detail: "Contact de référent enregistré avec consentement.",
  });
  return { redirectTo: `/communautes/${communityId}`, ok: "referent" };
}

export async function createEvent(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  const communityId = viewer.role === "responsable" ? viewer.communityId ?? "" : fields.communityId ?? "";
  if (!canManageCommunity(viewer, communityId)) return { error: "interdit", status: 403, redirectTo: "/agenda" };
  const title = clampText(fields.title, 120);
  const summary = clampText(fields.summary, 180);
  const description = keepLines(fields.description, 2000);
  const startsAt = parseLomeDateTime(fields.startsAt ?? "");
  const endsAt = parseLomeDateTime(fields.endsAt ?? "");
  const location = clampText(fields.location, 160);
  if (title.length < 3 || summary.length < 3 || !startsAt || !endsAt || location.length < 3) {
    return { error: "champs", redirectTo: "/evenements/nouveau" };
  }
  if (endsAt.getTime() <= startsAt.getTime()) return { error: "dates", redirectTo: "/evenements/nouveau" };
  const createdSpace = spaceById(fields.space)?.id ?? spaceFromLocation(location);
  if (!assessSlot(createdSpace, startsAt, endsAt).ok) return { error: "horaires", redirectTo: "/evenements/nouveau" };
  const id = crypto.randomUUID();
  await db.insert(events).values({
    id,
    communityId,
    title,
    summary,
    description: description || summary,
    startsAt,
    endsAt,
    location,
    status: fields.status === "done" || fields.status === "cancelled" ? fields.status : "planned",
    attendanceCount: integerField(fields.attendanceCount),
    youthCount: integerField(fields.youthCount),
    notes: keepLines(fields.notes, 4000),
    isPublic: fields.isPublic !== "false",
    updatedAt: new Date(),
  });
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "evenement.creer", entity: "evenement", entityId: id, detail: title });
  return { redirectTo: `/evenements/${id}`, ok: "evenement", data: { id } };
}

export async function updateEvent(db: AppDb, viewer: Viewer, id: string, fields: Record<string, string>) {
  const current = await getEvent(db, id);
  if (!current) return { error: "introuvable", status: 404, redirectTo: "/agenda" };
  if (!canManageCommunity(viewer, current.event.communityId)) return { error: "interdit", status: 403, redirectTo: `/evenements/${id}` };
  const title = clampText(fields.title, 120) || current.event.title;
  const startsAt = fields.startsAt ? parseLomeDateTime(fields.startsAt) : current.event.startsAt;
  const endsAt = fields.endsAt ? parseLomeDateTime(fields.endsAt) : current.event.endsAt;
  if (!startsAt || !endsAt) return { error: "champs", redirectTo: `/evenements/${id}` };
  if (endsAt.getTime() <= startsAt.getTime()) return { error: "dates", redirectTo: `/evenements/${id}` };
  const editedSpace = spaceById(fields.space)?.id ?? spaceFromLocation(clampText(fields.location, 160) || current.event.location);
  if (!assessSlot(editedSpace, startsAt, endsAt).ok) return { error: "horaires", redirectTo: `/evenements/${id}` };
  const status = fields.status === "planned" || fields.status === "done" || fields.status === "cancelled" ? fields.status : current.event.status;
  await db
    .update(events)
    .set({
      title,
      summary: clampText(fields.summary, 180) || current.event.summary,
      description: keepLines(fields.description, 2000) || current.event.description,
      startsAt,
      endsAt,
      location: clampText(fields.location, 160) || current.event.location,
      status,
      attendanceCount: fields.attendanceCount === undefined ? current.event.attendanceCount : integerField(fields.attendanceCount),
      youthCount: fields.youthCount === undefined ? current.event.youthCount : integerField(fields.youthCount),
      notes: fields.notes === undefined ? current.event.notes : keepLines(fields.notes, 4000),
      isPublic: fields.isPublic === "false" ? false : fields.isPublic === "true" ? true : current.event.isPublic,
      updatedAt: new Date(),
    })
    .where(eq(events.id, id));
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "evenement.modifier", entity: "evenement", entityId: id, detail: title });
  return { redirectTo: `/evenements/${id}`, ok: "suivi" };
}

export async function registerForEvent(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  const eventId = fields.eventId ?? "";
  const current = await getEvent(db, eventId);
  if (!current || !current.event.isPublic) return { error: "introuvable", status: 404, redirectTo: "/agenda" };
  if (!checked(fields.consent)) return { error: "consent", redirectTo: `/evenements/${eventId}` };
  const displayName = clampText(fields.displayName, 40);
  if (displayName.length < 2) return { error: "champs", redirectTo: `/evenements/${eventId}` };
  if (await eventIsFull(db, eventId)) return { error: "complet", redirectTo: `/evenements/${eventId}` };
  await db.insert(registrations).values({
    id: crypto.randomUUID(),
    eventId,
    displayName,
    consent: true,
    consentAt: new Date(),
    source: "hubi",
    status: "registered",
  });
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: "inscription",
    entity: "evenement",
    entityId: eventId,
    detail: "Inscription avec prénom et consentement.",
  });
  return { redirectTo: `/evenements/${eventId}`, ok: "inscrit" };
}

export async function saveReport(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  const eventId = fields.eventId ?? "";
  const current = await getEvent(db, eventId);
  if (!current) return { error: "introuvable", status: 404, redirectTo: "/agenda" };
  if (!canManageCommunity(viewer, current.event.communityId)) return { error: "interdit", status: 403, redirectTo: `/evenements/${eventId}` };
  const notes = keepLines(fields.notes, 4000) || current.event.notes;
  if (notes.length < 8) return { error: "champs", redirectTo: `/evenements/${eventId}` };
  const draft = await draftCompteRendu(
    notes,
    {
      title: current.event.title,
      when: formatDateTime(current.event.startsAt),
      place: current.event.location,
      attendance: current.event.attendanceCount,
      youth: current.event.youthCount,
    },
    viewer.id,
  );
  await db
    .update(events)
    .set({ notes, report: draft.report, reportSource: draft.source, updatedAt: new Date() })
    .where(eq(events.id, eventId));
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: "compte-rendu",
    entity: "evenement",
    entityId: eventId,
    detail: draft.source === "ia" ? "Compte rendu préparé avec l'IA." : "Compte rendu préparé en mode démo.",
  });
  return { redirectTo: `/evenements/${eventId}`, ok: "compte-rendu", data: { source: draft.source } };
}

export async function createConvention(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/plus" };
  const title = clampText(fields.title, 140);
  const referenceCode = clampText(fields.referenceCode, 40);
  const communityId = fields.communityId ?? "";
  const community = await getCommunity(db, communityId);
  if (!community || title.length < 3 || referenceCode.length < 3) return { error: "champs", redirectTo: "/conventions/nouvelle" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.signedOn ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(fields.startsOn ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(fields.expiresOn ?? "")) {
    return { error: "dates", redirectTo: "/conventions/nouvelle" };
  }
  const id = crypto.randomUUID();
  await db.insert(conventions).values({
    id,
    communityId,
    title,
    referenceCode,
    signedOn: fields.signedOn,
    startsOn: fields.startsOn,
    expiresOn: fields.expiresOn,
    summary: keepLines(fields.summary, 1000) || title,
    documentName: clampText(fields.documentName, 80) || `${referenceCode}.txt`,
    documentText: keepLines(fields.documentText, 8000) || "Document à compléter.",
    alertDays: integerField(fields.alertDays, 45, 365) || 45,
    updatedAt: new Date(),
  });
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "convention.creer", entity: "convention", entityId: id, detail: referenceCode });
  return { redirectTo: `/conventions/${id}`, ok: "convention" };
}

export async function updateConvention(db: AppDb, viewer: Viewer, id: string, fields: Record<string, string>) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/plus" };
  const title = clampText(fields.title, 140);
  if (title.length < 3) return { error: "champs", redirectTo: `/conventions/${id}` };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.expiresOn ?? "")) return { error: "dates", redirectTo: `/conventions/${id}` };
  await db
    .update(conventions)
    .set({
      title,
      summary: keepLines(fields.summary, 1000) || title,
      expiresOn: fields.expiresOn,
      documentText: keepLines(fields.documentText, 8000) || "Document à compléter.",
      alertDays: integerField(fields.alertDays, 45, 365) || 45,
      updatedAt: new Date(),
    })
    .where(eq(conventions.id, id));
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "convention.modifier", entity: "convention", entityId: id, detail: title });
  return { redirectTo: `/conventions/${id}`, ok: "convention-maj" };
}

export async function writeNarrative(db: AppDb, viewer: Viewer) {
  if (viewer.role === "visiteur") return { error: "interdit", status: 403, redirectTo: "/impact" };
  const { impactStats } = await import("./queries");
  const stats = await impactStats(db, viewer.role === "responsable" ? viewer.communityId ?? undefined : undefined);
  const draft = await draftNarrative(
    {
      eventsDone: stats.eventsDone,
      participants: stats.participants,
      youth: stats.youth,
      activeCommunities: stats.activeCommunities,
      expiring: viewer.role === "admin" ? stats.expiring : 0,
    },
    viewer.id,
  );
  await saveSetting(db, viewer.role === "admin" ? "narrative" : `narrative:${viewer.id}`, draft.text);
  await saveSetting(db, viewer.role === "admin" ? "narrative_source" : `narrative_source:${viewer.id}`, draft.source);
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: "rapport.rediger",
    entity: "impact",
    detail: draft.source === "ia" ? "Récit préparé avec l'IA." : "Récit préparé en mode démo.",
  });
  return { redirectTo: "/impact", ok: "recit", data: { source: draft.source } };
}

export async function runNotion(db: AppDb, viewer: Viewer, action: string) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/integrations" };
  const result = action === "import" ? await importFromNotion(db) : await exportToNotion(db);
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: action === "import" ? "notion.import" : "notion.export",
    entity: "integration",
    detail: result.mode === "demo" ? "Simulation Notion." : "Échange Notion.",
  });
  if (result.mode === "erreur") return { error: "service", redirectTo: "/integrations" };
  const ok =
    action === "import"
      ? result.mode === "demo"
        ? "notion-import-demo"
        : "notion-import"
      : result.mode === "demo"
        ? "notion-export-demo"
        : "notion-export";
  return { redirectTo: "/integrations", ok, data: result };
}

export async function runSlack(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/integrations" };
  const eventId = fields.eventId ?? "";
  let text = keepLines(fields.text, 1500);
  if (eventId) {
    const current = await getEvent(db, eventId);
    if (!current) return { error: "introuvable", redirectTo: "/integrations" };
    text = slackAnnouncement({
      title: current.event.title,
      when: formatDateTime(current.event.startsAt),
      place: current.event.location,
      community: current.communityName,
      summary: current.event.summary,
    });
  }
  if (text.length < 4) return { error: "champs", redirectTo: "/integrations" };
  await postSlack(db, text);
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "slack.annonce", entity: "integration", detail: "Annonce préparée." });
  return { redirectTo: eventId ? `/evenements/${eventId}` : "/integrations", ok: "annonce" };
}

export async function runPublish(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/integrations" };
  const eventId = fields.eventId ?? "";
  let text = keepLines(fields.text, 1500);
  if (eventId) {
    const current = await getEvent(db, eventId);
    if (!current) return { error: "introuvable", redirectTo: "/integrations" };
    text = slackAnnouncement({
      title: current.event.title,
      when: formatDateTime(current.event.startsAt),
      place: current.event.location,
      community: current.communityName,
      summary: current.event.summary,
    });
  }
  if (text.length < 4) return { error: "champs", redirectTo: eventId ? `/evenements/${eventId}` : "/integrations" };
  await postSlack(db, text);
  await publishChannels(db, text);
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "canaux.annonce", entity: "integration", detail: "Annonce envoyée aux canaux." });
  return { redirectTo: eventId ? `/evenements/${eventId}` : "/integrations", ok: "annonce" };
}

export async function saveNotionDatabase(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  if (viewer.role !== "admin") return { error: "interdit", status: 403, redirectTo: "/integrations" };
  const value = (fields.notionDatabaseId ?? "").replace(/[^a-fA-F0-9-]/g, "").slice(0, 40);
  await saveSetting(db, "notion_database_id", value);
  return { redirectTo: "/integrations", ok: "notion-reglage" };
}

export async function applyOffline(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  if (fields.op === "create_event") return createEvent(db, viewer, fields);
  if (fields.op === "save_notes") {
    const eventId = fields.eventId ?? "";
    const current = await getEvent(db, eventId);
    if (!current || !canManageCommunity(viewer, current.event.communityId)) return { error: "interdit", status: 403 };
    await db.update(events).set({ notes: keepLines(fields.notes, 4000), updatedAt: new Date() }).where(and(eq(events.id, eventId)));
    return { data: { id: eventId } };
  }
  return { error: "champs" };
}
