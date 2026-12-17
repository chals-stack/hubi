import { formatDateTime } from "@/lib/format";
import { listAudit } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function JournalPage() {
  const viewer = await readViewer();
  if (viewer?.role !== "admin") {
    return (
      <section className="card pad">
        <h1>Journal réservé</h1>
        <p>Le journal des actions sensibles est visible uniquement par l'administration.</p>
      </section>
    );
  }
  const { db } = await ensureReady();
  const rows = await listAudit(db);
  return (
    <div className="stack">
      <header>
        <p className="kicker">Traçabilité</p>
        <h1>Journal</h1>
        <p className="lead">Connexions, conventions, exports et échanges avec les outils branchés. Les coordonnées ne sont pas recopiées ici.</p>
      </header>
      {rows.length === 0 ? <p className="empty-state">Aucune action enregistrée pour le moment.</p> : null}
      <ol className="stack">
        {rows.map((row) => (
          <li key={row.id} className="card pad">
            <strong>{row.action}</strong>
            <p className="muted">
              {formatDateTime(row.createdAt)} · {row.actorLabel}
              {row.detail ? ` · ${row.detail}` : ""}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
