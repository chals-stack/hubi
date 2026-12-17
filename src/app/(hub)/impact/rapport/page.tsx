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
  const done = rows.filter((row) => row.event.status === "done");
  return (
    <article className="report-sheet">
      <header>
        <p className="kicker">Institut français du Togo</p>
        <h1>Rapport d'activité</h1>
        <p className="muted">Document de démonstration. L'impression du navigateur en fait un PDF de lecture. Le fichier généré reste le bouton ci-dessous.</p>
      </header>
      <section className="report-kpis" aria-label="Chiffres clés">
        <article className="card pad stat">
          <strong>{stats.eventsDone}</strong>
          <span className="stat-label">Séances tenues</span>
        </article>
        <article className="card pad stat">
          <strong>{stats.participants}</strong>
          <span className="stat-label">Participations</span>
        </article>
        <article className="card pad stat">
          <strong>{stats.youth}</strong>
          <span className="stat-label">Jeunes rejoints</span>
        </article>
        <article className="card pad stat">
          <strong>{stats.activeCommunities}</strong>
          <span className="stat-label">Communautés actives</span>
        </article>
      </section>
      {narrative ? (
        <section className="card pad stack">
          <h2>Récit</h2>
          <p className="pre">{narrative}</p>
        </section>
      ) : (
        <p className="empty-state">Pas encore de récit. Il se prépare depuis la page Impact.</p>
      )}
      <section className="card pad stack">
        <h2>Séances comptées</h2>
        {done.length === 0 ? <p>Aucune séance marquée comme tenue.</p> : null}
        <ul>
          {done.map((row) => (
            <li key={row.event.id}>
              {formatDateTime(row.event.startsAt)} — {row.event.title} ({row.communityName}) : {row.event.attendanceCount} personnes, {row.event.youthCount} jeunes
            </li>
          ))}
        </ul>
      </section>
      {viewer && viewer.role !== "visiteur" ? (
        <a className="btn primary no-print" href="/api/export/rapport">
          Télécharger le PDF
        </a>
      ) : (
        <p className="no-print">Le téléchargement PDF est ouvert aux comptes responsable et admin.</p>
      )}
    </article>
  );
}
