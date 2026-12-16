import { redirect } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import { setting } from "@/lib/integrations";
import { impactStats, listEvents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function PrintReport() {
  const viewer = await readViewer();
  if (!viewer) redirect("/connexion?suivant=/impact/rapport");
  const { db } = await ensureReady();
  const scoped = viewer?.role === "responsable" ? viewer.communityId ?? undefined : undefined;
  const stats = await impactStats(db, viewer?.role === "visiteur" ? undefined : scoped);
  const narrative = viewer?.role === "admin" ? await setting(db, "narrative") : viewer?.role === "responsable" ? await setting(db, `narrative:${viewer.id}`) : "";
  const rows = await listEvents(db, { communityId: scoped, publicOnly: viewer?.role !== "admin" });
  return (
    <article className="stack">
      <header>
        <p className="kicker">Institut français du Togo</p>
        <h1>Rapport d'activité</h1>
        <p className="muted">Document de démonstration. Utilisez l'impression du navigateur pour en faire un PDF.</p>
      </header>
      <p>
        {stats.eventsDone} séances tenues, {stats.participants} participations, {stats.youth} jeunes, {stats.activeCommunities} communautés actives.
      </p>
      {narrative ? <p className="pre">{narrative}</p> : null}
      <ul>
        {rows
          .filter((row) => row.event.status === "done")
          .map((row) => (
            <li key={row.event.id}>
              {formatDateTime(row.event.startsAt)} — {row.event.title} ({row.communityName}) : {row.event.attendanceCount} personnes, {row.event.youthCount} jeunes
            </li>
          ))}
      </ul>
      {viewer && viewer.role !== "visiteur" ? (
        <a className="btn primary" href="/api/export/rapport">
          Télécharger le PDF
        </a>
      ) : (
        <p>Le téléchargement PDF est ouvert aux comptes responsable et admin.</p>
      )}
    </article>
  );
}
