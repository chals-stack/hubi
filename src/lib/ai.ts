import "server-only";

import { generateText, Output } from "ai";
import { z } from "zod";

const reportSchema = z.object({
  objectif: z.string(),
  deroule: z.string(),
  chiffres: z.string(),
  points: z.array(z.string()).min(1).max(5),
  suites: z.string(),
});

const narrativeSchema = z.object({
  titre: z.string(),
  texte: z.string(),
});

export type DraftReport = z.infer<typeof reportSchema>;

const DEFAULT_MODEL = "google/gemini-3.5-flash-lite";

export function aiConfigured() {
  return Boolean(process.env.AI_GATEWAY_API_KEY?.trim() || process.env.VERCEL_OIDC_TOKEN?.trim());
}

export function aiModel() {
  return process.env.AI_GATEWAY_MODEL?.trim() || DEFAULT_MODEL;
}

const calls = globalThis as unknown as { hubiAi?: Map<string, { count: number; reset: number }> };

function allowCall(key: string) {
  calls.hubiAi ??= new Map();
  const now = Date.now();
  const current = calls.hubiAi.get(key);
  if (!current || current.reset < now) {
    calls.hubiAi.set(key, { count: 1, reset: now + 60 * 60 * 1000 });
    return true;
  }
  if (current.count >= 12) return false;
  current.count += 1;
  return true;
}

export async function draftCompteRendu(notes: string, context: { title: string; when: string; place: string; attendance: number; youth: number }, actorId: string) {
  const local = localReport(notes, context);
  if (!aiConfigured() || !allowCall(actorId)) return { source: "demo" as const, report: local };
  try {
    const { output } = await generateText({
      model: aiModel(),
      output: Output.object({ schema: reportSchema, name: "compte_rendu" }),
      system:
        "Tu rédiges des comptes rendus courts pour l'Institut français du Togo. Français simple, vouvoiement, pas de jargon. N'invente aucun chiffre qui n'est pas fourni. Quatre à huit phrases au total.",
      prompt: `Événement : ${context.title}
Quand : ${context.when}
Lieu : ${context.place}
Personnes présentes : ${context.attendance}
Dont jeunes : ${context.youth}
Notes brutes :
${notes}`,
    });
    if (!output) return { source: "demo" as const, report: local };
    return { source: "ia" as const, report: renderReport(output) };
  } catch {
    return { source: "demo" as const, report: local };
  }
}

export async function draftNarrative(
  stats: { eventsDone: number; participants: number; youth: number; activeCommunities: number; expiring: number },
  actorId: string,
) {
  const local = localNarrative(stats);
  if (!aiConfigured() || !allowCall(actorId)) return { source: "demo" as const, text: local };
  try {
    const { output } = await generateText({
      model: aiModel(),
      output: Output.object({ schema: narrativeSchema, name: "bilan" }),
      system:
        "Tu rédiges le récit d'un rapport d'activité de l'Institut français du Togo. Français simple, une page maximum, sans inventer de chiffres. Le lecteur est une direction, pas une équipe technique.",
      prompt: `Événements tenus : ${stats.eventsDone}
Personnes présentes : ${stats.participants}
Jeunes rejoints : ${stats.youth}
Communautés actives : ${stats.activeCommunities}
Conventions dont l'échéance est proche : ${stats.expiring}`,
    });
    if (!output) return { source: "demo" as const, text: local };
    return { source: "ia" as const, text: `${output.titre}\n\n${output.texte}` };
  } catch {
    return { source: "demo" as const, text: local };
  }
}

function renderReport(report: DraftReport) {
  const points = report.points.map((point) => `- ${point}`).join("\n");
  return `Objectif\n${report.objectif}\n\nDéroulé\n${report.deroule}\n\nChiffres\n${report.chiffres}\n\nPoints clés\n${points}\n\nSuites\n${report.suites}`;
}

function localReport(
  notes: string,
  context: { title: string; when: string; place: string; attendance: number; youth: number },
) {
  const lines = notes
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);
  const points = lines.length ? lines : ["Les notes brutes étaient trop courtes pour en extraire un point distinct."];
  return renderReport({
    objectif: `Rendre compte de « ${context.title} » de façon utilisable dans le bilan de l'Institut.`,
    deroule: `${context.when}, ${context.place}. Les notes indiquent : ${lines[0] ?? "aucun détail supplémentaire n'a été saisi."}`,
    chiffres: `${context.attendance} personne${context.attendance > 1 ? "s" : ""} présente${context.attendance > 1 ? "s" : ""}, dont ${context.youth} jeune${context.youth > 1 ? "s" : ""}.`,
    points,
    suites: "Relire ce texte, puis le compléter si un chiffre ou un engagement manque.",
  });
}

function localNarrative(stats: { eventsDone: number; participants: number; youth: number; activeCommunities: number; expiring: number }) {
  return `Activité des communautés accompagnées

Sur la période couverte par Hubi, ${stats.activeCommunities} communauté${stats.activeCommunities > 1 ? "s sont actives" : " est active"}. ${stats.eventsDone} événement${stats.eventsDone > 1 ? "s ont été tenus" : " a été tenu"}, avec ${stats.participants} participation${stats.participants > 1 ? "s" : ""} au total, dont ${stats.youth} jeune${stats.youth > 1 ? "s" : ""}.

Ces chiffres viennent des feuilles de présence saisies après chaque séance. Ils servent au rapport d'activité, pas à un classement des communautés. ${stats.expiring > 0 ? `${stats.expiring} convention${stats.expiring > 1 ? "s arrivent" : " arrive"} bientôt à échéance : le renouvellement peut être préparé avant la date.` : "Aucune convention n'est dans la fenêtre d'alerte."}

Ce récit a été préparé en mode démo, à partir des chiffres déjà dans le registre. Avec une clé AI Gateway, le même bouton demande une reformulation au modèle, sans changer les totaux.`;
}
