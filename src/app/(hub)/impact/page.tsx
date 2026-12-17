import { redirect } from "next/navigation";
import { Notice } from "@/components/chrome";
import { aiConfigured } from "@/lib/ai";
import { formatDateTime } from "@/lib/format";
import { setting } from "@/lib/integrations";
import { impactStats } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function ImpactPage({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  if (!viewer) redirect("/connexion?suivant=/impact");
  const { db } = await ensureReady();
  const scoped = viewer?.role === "responsable" ? viewer.communityId ?? undefined : undefined;
  const stats = await impactStats(db, scoped);
  const narrativeKey = viewer?.role === "admin" ? "narrative" : viewer ? `narrative:${viewer.id}` : "";
  const narrative = narrativeKey ? await setting(db, narrativeKey) : "";
  const sourceKey = viewer?.role === "admin" ? "narrative_source" : viewer ? `narrative_source:${viewer.id}` : "";
  const source = sourceKey ? await setting(db, sourceKey) : "";
  const max = Math.max(1, ...stats.byMonth.map((item) => item.participants), ...stats.byCommunity.map((item) => item.count));
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header>
        <p className="kicker">Impact</p>
        <h1>{viewer?.role === "responsable" ? "Votre communauté" : "Rapport d'activité"}</h1>
        <p className="lead">Les totaux additionnent les séances marquées comme tenues. Ils servent au bilan, pas à comparer les communautés.</p>
      </header>
      <section className="stats" aria-label="Chiffres clés">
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
      {viewer?.role === "admin" ? (
        <p className="card pad">
          Conventions à échéance proche : <strong>{stats.expiring}</strong> · déjà échues : <strong>{stats.expired}</strong>
        </p>
      ) : (
        <p className="card pad">Le nombre de conventions à échéance est réservé à l'administration.</p>
      )}
      <section className="card pad stack">
        <h2>Participations par mois</h2>
        {stats.byMonth.length === 0 ? <p className="empty-state">Aucune séance tenue à répartir.</p> : null}
        <div className="bars">
          {stats.byMonth.map((item) => (
            <div className="bar" key={item.label}>
              <span>{item.label}</span>
              <div className="track" role="img" aria-label={`${item.participants} participations en ${item.label}`}>
                <i style={{ width: `${Math.round((item.participants / max) * 100)}%` }} />
              </div>
              <span>{item.participants}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="card pad stack">
        <h2>Par communauté</h2>
        {stats.byCommunity.length === 0 ? <p className="empty-state">Aucune participation enregistrée.</p> : null}
        <div className="bars">
          {stats.byCommunity.map((item) => (
            <div className="bar-block" key={item.name}>
              <div className="between">
                <span>{item.name}</span>
                <strong>{item.count}</strong>
              </div>
              <div className="track" role="img" aria-label={`${item.count} participations pour ${item.name}`}>
                <i style={{ width: `${Math.round((item.count / max) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="card pad stack">
        <h2>Récit</h2>
        {narrative ? <p className="pre">{narrative}</p> : <p className="empty-state">Pas encore de récit. Le bouton ci-dessous le prépare à partir des chiffres.</p>}
        {source ? <p className="muted">{source === "ia" ? "Rédigé avec l'IA, sans changer les totaux." : "Rédigé en mode démo local. Ajoutez AI_GATEWAY_API_KEY pour passer par Vercel AI Gateway."}</p> : null}
        {viewer && viewer.role !== "visiteur" ? (
          <div className="row">
            <form method="post" action="/api/ai/rapport">
              <button className="primary" type="submit">
                {aiConfigured() ? "Rédiger avec l'IA" : "Rédiger en mode démo"}
              </button>
            </form>
            <a className="btn soft" href="/api/export/rapport">
              Télécharger le PDF
            </a>
            <a className="btn ghost" href="/impact/rapport">
              Version imprimable
            </a>
          </div>
        ) : (
          <div className="stack">
            <p>Le récit et le PDF sont ouverts aux comptes responsable et admin.</p>
            <a className="btn ghost" href="/impact/rapport">
              Version imprimable
            </a>
          </div>
        )}
      </section>
      <section className="stack">
        <h2>Séances comptées</h2>
        {stats.recent.length === 0 ? <p className="empty-state">Aucune séance tenue dans ce périmètre.</p> : null}
        {stats.recent.map((event) => (
          <p key={event.id}>
            <a href={`/evenements/${event.id}`}>{event.title}</a>
            <span className="muted">
              {" "}
              · {formatDateTime(event.startsAt)} · {event.attendanceCount} personnes
            </span>
          </p>
        ))}
      </section>
    </div>
  );
}
