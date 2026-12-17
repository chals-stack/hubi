import "server-only";

import nodemailer from "nodemailer";
import { audit } from "./audit";
import type { AppDb } from "./db";
import { formatDateTime } from "./format";
import { isMailTemplate, mailDraft } from "./mail-templates";
import { getEvent } from "./queries";
import { integrationEvents } from "./schema";
import { canManageCommunity } from "./session";
import type { Viewer } from "./types";

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() || smtpReady());
}

function smtpReady() {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_PORT?.trim() && process.env.EMAIL_FROM?.trim());
}

function cleanEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return "";
  return email;
}

async function deliver(input: { to: string; subject: string; text: string }) {
  const from = process.env.EMAIL_FROM?.trim() || "Hubi <hubi@institutfrancais-togo.com>";
  const resend = process.env.RESEND_API_KEY?.trim();
  if (resend) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${resend}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text }),
    });
    return response.ok ? ("ok" as const) : ("erreur" as const);
  }
  if (!smtpReady()) return "demo" as const;
  const port = Number.parseInt(process.env.SMTP_PORT ?? "", 10);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number.isFinite(port) ? port : 587,
    secure: port === 465,
    auth: process.env.SMTP_USER?.trim()
      ? { user: process.env.SMTP_USER.trim(), pass: process.env.SMTP_PASSWORD ?? "" }
      : undefined,
  });
  await transporter.sendMail({ from, to: input.to, subject: input.subject, text: input.text });
  return "ok" as const;
}

export async function sendEventMail(db: AppDb, viewer: Viewer, fields: Record<string, string>) {
  const back = `/emploi-du-temps?seance=${encodeURIComponent(fields.eventId ?? "")}&semaine=${encodeURIComponent(fields.semaine ?? "")}&courriel=1`;
  if (viewer.role === "visiteur") return { error: "interdit", status: 403, redirectTo: "/emploi-du-temps" };
  const row = await getEvent(db, fields.eventId ?? "");
  if (!row) return { error: "introuvable", status: 404, redirectTo: "/emploi-du-temps" };
  if (!canManageCommunity(viewer, row.event.communityId)) return { error: "interdit", status: 403, redirectTo: `/evenements/${row.event.id}` };
  const template = isMailTemplate(fields.template) ? fields.template : "invitation";
  const draft = mailDraft(template, {
    title: row.event.title,
    when: formatDateTime(row.event.startsAt),
    location: row.event.location,
    community: row.communityName,
    summary: row.event.summary,
  });
  const to = cleanEmail(fields.to || draft.to);
  const subject = (fields.subject || draft.subject).replace(/\s+/g, " ").trim().slice(0, 140);
  const text = (fields.body || draft.body).replace(/\r\n/g, "\n").trim().slice(0, 4000);
  if (!to || subject.length < 3 || text.length < 8) return { error: "champs", redirectTo: back };
  let mode: "demo" | "ok" | "erreur" = "demo";
  try {
    mode = await deliver({ to, subject, text });
  } catch {
    mode = "erreur";
  }
  const summary = `${template} · ${to} · ${subject}${mode === "demo" ? " · mode démo, aucun message parti" : ""}`;
  await db.insert(integrationEvents).values({
    id: crypto.randomUUID(),
    provider: "email",
    action: template,
    status: mode,
    summary: summary.slice(0, 500),
  });
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: "email.envoi",
    entity: "evenement",
    entityId: row.event.id,
    detail: summary.slice(0, 240),
  });
  if (mode === "erreur") return { error: "service", redirectTo: back };
  return { redirectTo: `${back}&ok=${mode === "demo" ? "courriel-demo" : "courriel"}#courriel`, data: { mode } };
}
