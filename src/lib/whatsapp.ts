import "server-only";

import { and, asc, eq, gte } from "drizzle-orm";
import type { AppDb } from "./db";
import { formatDateTime } from "./format";
import { eventIsFull } from "./queries";
import { communities, events, integrationEvents, registrations, whatsappMessages, whatsappThreads } from "./schema";

export const DEMO_WHATSAPP_PHONE = "22890000099";

const MENU = `Bonjour, ici Hubi, le hub des communautés de l'Institut français du Togo.

Que souhaitez-vous faire ?
1. Voir les prochains événements
2. M'inscrire à un événement
3. Recevoir un rappel
4. Envoyer un court compte rendu

Répondez par 1, 2, 3 ou 4.
Envoyez 0 pour revoir ce menu.`;

export function whatsappConfigured() {
  return Boolean(process.env.WHATSAPP_TOKEN?.trim() && process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() && process.env.WHATSAPP_APP_SECRET?.trim());
}

export async function handleWhatsAppText(db: AppDb, phone: string, text: string) {
  const cleanPhone = phone.replace(/[^\d]/g, "").slice(0, 20);
  if (!cleanPhone) return "Numéro illisible. Réessayez.";
  const incoming = text.replace(/\s+/g, " ").trim().slice(0, 1000);
  await remember(db, cleanPhone, "in", incoming);
  const reply = await replyFor(db, cleanPhone, incoming);
  await remember(db, cleanPhone, "out", reply);
  return reply;
}

async function replyFor(db: AppDb, phone: string, text: string) {
  const normalized = text.toLowerCase();
  if (!normalized || ["0", "menu", "bonjour", "salut", "hello"].includes(normalized)) {
    await setStep(db, phone, "menu", null);
    return MENU;
  }
  const thread = await getThread(db, phone);
  const upcoming = await upcomingEvents(db);

  if (thread.step === "pick_event") {
    const index = Number.parseInt(normalized, 10);
    const chosen = upcoming[index - 1];
    if (!chosen) return `Choisissez un numéro entre 1 et ${upcoming.length}, ou 0 pour le menu.\n\n${listEvents(upcoming)}`;
    await setStep(db, phone, "register_name", chosen.event.id);
    return `Inscription à « ${chosen.event.title} ».

En envoyant votre prénom, vous acceptez qu'il soit enregistré pour cette inscription (loi togolaise n° 2019-014). Rien d'autre n'est demandé.

Quel est votre prénom ?`;
  }

  if (thread.step === "register_name" && thread.eventId) {
    const name = text.replace(/[^\p{L}\s'-]/gu, "").trim().slice(0, 40);
    if (name.length < 2) return "Écrivez seulement votre prénom, puis envoyez.";
    if (await eventIsFull(db, thread.eventId)) {
      await setStep(db, phone, "menu", null);
      return "Cet événement a déjà 300 inscriptions. Choisissez-en un autre avec 2, ou envoyez 0 pour le menu.";
    }
    await db.insert(registrations).values({
      id: crypto.randomUUID(),
      eventId: thread.eventId,
      displayName: name,
      consent: true,
      consentAt: new Date(),
      source: "whatsapp",
      status: "registered",
    });
    await setStep(db, phone, "menu", null);
    return `C'est noté, ${name}. Votre inscription est dans Hubi. Envoyez 0 pour le menu.`;
  }

  if (thread.step === "report") {
    if (text.trim().length < 8) return "Écrivez votre compte rendu en une ou deux phrases.";
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "whatsapp",
      action: "compte-rendu",
      status: "recu",
      summary: text.trim().slice(0, 500),
    });
    await setStep(db, phone, "menu", null);
    return "Merci. Votre texte est transmis à l'équipe de l'Institut. Il n'est pas publié tel quel. Envoyez 0 pour le menu.";
  }

  if (normalized === "1") {
    await setStep(db, phone, "menu", null);
    return upcoming.length ? `Prochains rendez-vous :\n${listEvents(upcoming)}\n\nEnvoyez 0 pour le menu.` : "Aucun événement à venir pour le moment. Envoyez 0 pour le menu.";
  }
  if (normalized === "2") {
    if (!upcoming.length) return "Aucun événement ouvert à l'inscription. Envoyez 0 pour le menu.";
    await setStep(db, phone, "pick_event", null);
    return `Choisissez un événement en répondant par son numéro :\n${listEvents(upcoming)}`;
  }
  if (normalized === "3") {
    const next = upcoming[0];
    await setStep(db, phone, "menu", null);
    if (!next) return "Il n'y a pas encore de prochain rendez-vous à rappeler.";
    await db.insert(integrationEvents).values({
      id: crypto.randomUUID(),
      provider: "whatsapp",
      action: "rappel",
      status: "note",
      summary: `Rappel demandé pour ${next.event.title} (${phone}).`,
    });
    return `Rappel noté pour « ${next.event.title} », le ${formatDateTime(next.event.startsAt)}, ${next.event.location}. Dans cette version, le rappel est enregistré dans Hubi.`;
  }
  if (normalized === "4") {
    await setStep(db, phone, "report", null);
    return "Écrivez votre compte rendu en quelques lignes. Il sera lu par l'équipe de l'Institut.";
  }
  return "Je n'ai pas compris. Répondez par 1, 2, 3 ou 4, ou par 0 pour le menu.";
}

function listEvents(rows: Awaited<ReturnType<typeof upcomingEvents>>) {
  return rows
    .map((row, index) => `${index + 1}. ${formatDateTime(row.event.startsAt)} — ${row.event.title} (${row.communityName})`)
    .join("\n");
}

async function upcomingEvents(db: AppDb) {
  return db
    .select({ event: events, communityName: communities.name })
    .from(events)
    .innerJoin(communities, eq(communities.id, events.communityId))
    .where(and(eq(events.status, "planned"), eq(events.isPublic, true), gte(events.startsAt, new Date(Date.now() - 3_600_000))))
    .orderBy(asc(events.startsAt))
    .limit(5);
}

async function getThread(db: AppDb, phone: string) {
  const rows = await db.select().from(whatsappThreads).where(eq(whatsappThreads.phone, phone)).limit(1);
  if (rows[0]) return rows[0];
  await db.insert(whatsappThreads).values({ phone, step: "menu" });
  return { phone, step: "menu", eventId: null as string | null, updatedAt: new Date() };
}

async function setStep(db: AppDb, phone: string, step: string, eventId: string | null) {
  await db
    .insert(whatsappThreads)
    .values({ phone, step, eventId, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: whatsappThreads.phone,
      set: { step, eventId, updatedAt: new Date() },
    });
}

async function remember(db: AppDb, phone: string, direction: "in" | "out", body: string) {
  await db.insert(whatsappMessages).values({
    id: crypto.randomUUID(),
    phone,
    direction,
    body: body.slice(0, 2000),
  });
}

export async function sendWhatsApp(to: string, body: string) {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneId) return { sent: false as const };
  const response = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneId)}/messages`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    }),
  });
  return { sent: response.ok as boolean };
}

export function displayNumber() {
  const raw = process.env.WHATSAPP_DISPLAY_NUMBER?.trim() ?? "";
  const digits = raw.replace(/[^\d]/g, "");
  return digits.length >= 8 ? digits : "";
}

export function shareLink(text: string) {
  const number = displayNumber();
  const encoded = encodeURIComponent(text);
  if (number) return `https://wa.me/${number}?text=${encoded}`;
  return `https://api.whatsapp.com/send?text=${encoded}`;
}
