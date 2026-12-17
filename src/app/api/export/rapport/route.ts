import { audit } from "@/lib/audit";
import { formatDateTime } from "@/lib/format";
import { buildReportPdf } from "@/lib/pdf";
import { impactStats, listEvents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";
import { setting } from "@/lib/integrations";

export async function GET() {
  const viewer = await readViewer();
  if (!viewer || viewer.role === "visiteur") {
    return Response.json({ error: "Réservé à l'équipe." }, { status: 403, headers: { "cache-control": "private, no-store" } });
  }
  const { db } = await ensureReady();
  const scoped = viewer.role === "responsable" ? viewer.communityId ?? undefined : undefined;
  const stats = await impactStats(db, scoped);
  const narrativeKey = viewer.role === "admin" ? "narrative" : `narrative:${viewer.id}`;
  const narrative = await setting(db, narrativeKey);
  const rows = await listEvents(db, { communityId: scoped, publicOnly: viewer.role !== "admin" });
  const lines = rows
    .filter((row) => row.event.status === "done")
    .map((row) => `${formatDateTime(row.event.startsAt)} — ${row.event.title} (${row.communityName}) : ${row.event.attendanceCount} personnes, ${row.event.youthCount} jeunes`);
  const bytes = await buildReportPdf({
    title: viewer.role === "admin" ? "Rapport d'activité des communautés" : "Rapport de ma communauté",
    narrative,
    stats,
    lines,
    includeConventions: viewer.role === "admin",
  });
  await audit(db, {
    actorId: viewer.id,
    actorLabel: viewer.name,
    action: "rapport.export",
    entity: "impact",
    detail: "Export PDF du rapport d'activité.",
  });
  return new Response(Buffer.from(bytes), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": 'attachment; filename="hubi-rapport.pdf"',
      "cache-control": "private, no-store",
    },
  });
}
