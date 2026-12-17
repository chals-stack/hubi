import { Badge, Notice } from "@/components/chrome";
import { SnapshotCache } from "@/components/offline";
import { listCommunities, listPublicCommunities } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function CommunitiesPage({ searchParams }: { searchParams: Promise<{ q?: string; erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const managed = viewer?.role === "responsable" ? await listCommunities(db, viewer, query.q ?? "") : [];
  const directory = viewer?.role === "admin" ? await listCommunities(db, viewer, query.q ?? "") : await listPublicCommunities(db);
  const shown = (viewer?.role === "admin" ? directory : directory).filter((row) => {
    const term = (query.q ?? "").trim().toLowerCase();
    if (!term) return true;
    return row.name.toLowerCase().includes(term) || row.neighborhood.toLowerCase().includes(term);
  });
  const directorySnapshot = directory
    .filter((row) => row.isPublic)
    .map((row) => ({
      id: row.id,
      name: row.name,
      summary: row.summary,
      neighborhood: row.neighborhood,
      status: row.status,
      domains: row.domains,
    }));
  return (
    <div className="stack">
      <SnapshotCache storeKey="communautes" data={directorySnapshot} />
      <Notice code={query.erreur} ok={query.ok} />
      <header className="page-head">
        <p className="kicker">Registre</p>
        <div className="title-row">
          <h1>Communautés</h1>
          {viewer?.role === "admin" ? (
            <a className="btn primary" href="/communautes/nouvelle">
              Ajouter
            </a>
          ) : null}
        </div>
        <p className="lead">Annuaire des communautés tech de Lomé accompagnées par l'Institut. Les contacts des référents ne s'affichent que pour les personnes autorisées.</p>
      </header>
      <form className="row" method="get" action="/communautes">
        <label className="grow">
          Rechercher
          <input name="q" defaultValue={query.q ?? ""} placeholder="Nom ou quartier" />
        </label>
        <button className="primary" type="submit">
          Chercher
        </button>
      </form>
      {viewer?.role === "responsable" ? (
        <section className="stack">
          <h2>Votre communauté</h2>
          {managed.map((row) => (
            <CommunityCard key={row.id} row={row} />
          ))}
        </section>
      ) : null}
      <section className="stack">
        <h2>{viewer?.role === "admin" ? "Toutes les fiches" : "Annuaire public"}</h2>
        <p className="demo-note">Fiches reprises de pages publiques. Les comptes de connexion restent des comptes de démonstration.</p>
        <div className="grid-cards two">
          {shown.filter((row) => viewer?.role !== "responsable" || row.id !== viewer.communityId).length === 0 ? (
            <p className="empty-state">Aucune communauté ne correspond à cette recherche.</p>
          ) : null}
          {shown
            .filter((row) => viewer?.role !== "responsable" || row.id !== viewer.communityId)
            .map((row) => (
              <CommunityCard key={row.id} row={row} />
            ))}
        </div>
      </section>
    </div>
  );
}

function CommunityCard({ row }: { row: { id: string; name: string; summary: string; neighborhood: string; status: string; domains: string[] } }) {
  return (
    <article className="card pad stack">
      <div className="between">
        <h3>
          <a href={`/communautes/${row.id}`}>{row.name}</a>
        </h3>
        <Badge value={row.status} />
      </div>
      <p>{row.summary}</p>
      <p className="muted">{row.neighborhood}</p>
      <div className="chips">
        {row.domains.map((domain) => (
          <span className="chip" key={domain}>
            {domain}
          </span>
        ))}
      </div>
    </article>
  );
}
