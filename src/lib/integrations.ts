import "server-only";

import { eq } from "drizzle-orm";
import type { AppDb } from "./db";
import { appSettings, communities, events, integrationEvents } from "./schema";

export function notionConfigured() {
  return Boolean(process.env.NOTION_TOKEN?.trim());
}

export function slackConfigured() {
  return Boolean(process.env.SLACK_WEBHOOK_URL?.trim());
}

export async function setting(db: AppDb, key: string) {
  const rows = await db.select().from(appSettings).where(eq(appSettings.key, key)).limit(1);
  return rows[0]?.value ?? "";
}

export async function saveSetting(db: AppDb, key: string, value: string) {
  await db
    .insert(appSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: appSettings.key, set: { value } });
}

function notionDatabaseId(dbValue: string) {
  return (process.env.NOTION_DATABASE_ID?.trim() || dbValue).replace(/[^a-fA-F0-9]/g, "");
}

async function notionFetch(path: string, init?: RequestInit) {
  const token = process.env.NOTION_TOKEN?.trim();
  if (!token) return null;
  return fetch(`https://api.notion.com/v1${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      "notion-version": "2022-06-28",
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

export async function exportToNotion(db: AppDb) {
  const databaseSetting = await setting(db, "notion_database_id");
  const databaseId = notionDatabaseId(databaseSetting);
  const communityRows = await db.select().from(communities).limit(20);
  const eventRows = await db.select().from(events).limit(20);
  const preview = [
    ...communityRows.map((row) => ({ type: "Communauté", title: row.name, detail: row.summary })),
    ...eventRows.map((row) => ({ type: "Événement", title: row.title, detail: row.location })),
  ];
  if (!notionConfigured() || !databaseId) {
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "notion",
      action: "export",
      status: "demo",
      summary: `${preview.length} fiches préparées. Aucun envoi : Notion n'est pas configuré.`,
    });
    return { mode: "demo" as const, preview, created: 0 };
  }
  const database = await notionFetch(`/databases/${databaseId}`);
  if (!database?.ok) {
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "notion",
      action: "export",
      status: "erreur",
      summary: "La base Notion n'a pas répondu. Vérifiez le jeton et l'identifiant.",
    });
    return { mode: "erreur" as const, preview, created: 0 };
  }
  const schema = (await database.json()) as { properties?: Record<string, { type?: string }> };
  const titleKey = Object.entries(schema.properties ?? {}).find(([, value]) => value.type === "title")?.[0] ?? "Name";
  let created = 0;
  for (const item of preview.slice(0, 12)) {
    const response = await notionFetch("/pages", {
      method: "POST",
      body: JSON.stringify({
        parent: { database_id: databaseId },
        properties: { [titleKey]: { title: [{ text: { content: `${item.type} — ${item.title}`.slice(0, 180) } }] } },
        children: [{ object: "block", type: "paragraph", paragraph: { rich_text: [{ text: { content: item.detail.slice(0, 1800) } }] } }],
      }),
    });
    if (response?.ok) created += 1;
  }
  await db.insert(integrationEvents).values({
    id: crypto.randomUUID(),
    provider: "notion",
    action: "export",
    status: "ok",
    summary: `${created} page${created > 1 ? "s" : ""} créée${created > 1 ? "s" : ""} dans Notion.`,
  });
  return { mode: "ok" as const, preview, created };
}

export async function importFromNotion(db: AppDb) {
  const databaseSetting = await setting(db, "notion_database_id");
  const databaseId = notionDatabaseId(databaseSetting);
  if (!notionConfigured() || !databaseId) {
    const name = "Cercle des makers de Lomé";
    const existing = await db.select({ id: communities.id }).from(communities).where(eq(communities.name, name)).limit(1);
    if (!existing[0]) {
      await db.insert(communities).values({
        id: crypto.randomUUID(),
        name,
        slug: "cercle-des-makers-de-lome",
        summary: "Fiche d'exemple importée en mode démo, sans connexion Notion.",
        description: "Cette communauté fictive montre à quoi ressemble un import. Elle peut être archivée par l'administration.",
        domains: ["Fabrication"],
        status: "active",
        neighborhood: "Adidogomé",
        audience: "Ateliers de fabrication",
        isPublic: true,
        updatedAt: new Date(),
      });
    }
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "notion",
      action: "import",
      status: "demo",
      summary: existing[0] ? "Import démo déjà appliqué." : "Communauté d'exemple ajoutée en mode démo.",
    });
    return { mode: "demo" as const, imported: existing[0] ? 0 : 1 };
  }
  const response = await notionFetch(`/databases/${databaseId}/query`, { method: "POST", body: JSON.stringify({ page_size: 10 }) });
  if (!response?.ok) {
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "notion",
      action: "import",
      status: "erreur",
      summary: "Lecture Notion impossible.",
    });
    return { mode: "erreur" as const, imported: 0 };
  }
  const payload = (await response.json()) as {
    results?: { properties?: Record<string, { type?: string; title?: { plain_text?: string }[] }> }[];
  };
  let imported = 0;
  for (const page of payload.results ?? []) {
    const titleProp = Object.values(page.properties ?? {}).find((property) => property.type === "title");
    const title = titleProp?.title?.map((part) => part.plain_text ?? "").join("").trim() ?? "";
    if (title.length < 3) continue;
    const name = title.replace(/^Communauté — /, "").slice(0, 80);
    const existing = await db.select({ id: communities.id }).from(communities).where(eq(communities.name, name)).limit(1);
    if (existing[0]) continue;
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "notion"}-${crypto.randomUUID().slice(0, 4)}`;
    await db.insert(communities).values({
      id: crypto.randomUUID(),
      name,
      slug,
      summary: "Importée depuis Notion. À compléter dans le registre.",
      description: "Fiche créée depuis le titre d'une page Notion. Aucune donnée personnelle n'est importée.",
      domains: ["Notion"],
      status: "active",
      neighborhood: "Lomé",
      audience: "À préciser",
      isPublic: true,
      updatedAt: new Date(),
    });
    imported += 1;
  }
  await db.insert(integrationEvents).values({
    id: crypto.randomUUID(),
    provider: "notion",
    action: "import",
    status: "ok",
    summary: `${imported} communauté${imported > 1 ? "s" : ""} importée${imported > 1 ? "s" : ""}.`,
  });
  return { mode: "ok" as const, imported };
}

export async function postSlack(db: AppDb, text: string) {
  const webhook = process.env.SLACK_WEBHOOK_URL?.trim();
  if (!webhook) {
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "slack",
      action: "annonce",
      status: "demo",
      summary: text.slice(0, 500),
    });
    return { mode: "demo" as const };
  }
  let response: Response;
  try {
    response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 3000) }),
    });
  } catch {
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "slack",
      action: "annonce",
      status: "erreur",
      summary: "Le webhook Slack n'a pas répondu.",
    });
    return { mode: "erreur" as const };
  }
  await db.insert(integrationEvents).values({
    id: crypto.randomUUID(),
    provider: "slack",
    action: "annonce",
    status: response.ok ? "ok" : "erreur",
    summary: response.ok ? text.slice(0, 500) : "Slack a refusé le message.",
  });
  return { mode: response.ok ? ("ok" as const) : ("erreur" as const) };
}

export function slackAnnouncement(input: { title: string; when: string; place: string; community: string; summary: string }) {
  return `Hubi — Institut français du Togo
${input.title}
${input.when}
${input.place}
Communauté : ${input.community}

${input.summary}`;
}
