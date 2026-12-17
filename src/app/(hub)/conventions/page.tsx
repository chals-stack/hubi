import { Badge } from "@/components/chrome";
import { audit } from "@/lib/audit";
import { formatDay } from "@/lib/format";
import { listConventions } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function ConventionsPage({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  if (viewer?.role !== "admin") {
    return (
      <section className="card pad">
        <h1>Registre fermé</h1>
        <p>Les conventions signées ne sont visibles que par l'administration de l'Institut. Un responsable de communauté n'y accède pas, même pour sa propre fiche.</p>
      </section>
    );
  }
  const { db } = await ensureReady();
  const rows = await listConventions(db);
  const filtre = query.filtre === "echeance" || query.filtre === "echue" || query.filtre === "actives" ? query.filtre : "toutes";
  const shown = rows.filter((row) => {
    if (filtre === "echeance") return row.state === "expiring";
    if (filtre === "echue") return row.state === "expired";
    if (filtre === "actives") return row.state === "active";
    return true;
  });
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "convention.liste", entity: "convention", detail: "Consultation du registre des conventions." });
  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">Scellé</p>
        <div className="title-row">
          <h1>Conventions</h1>
          <a className="btn primary" href="/conventions/nouvelle">
            Ajouter
          </a>
        </div>
        <p className="lead">Dates, échéances et pièces. Une alerte apparaît 45 jours avant la fin, sauf autre délai sur la fiche.</p>
      </header>
      <div className="chips">
        {(
          [
            ["toutes", "Toutes"],
            ["echeance", "Échéance proche"],
            ["echue", "Échues"],
            ["actives", "En cours"],
          ] as const
        ).map(([value, label]) => (
          <a key={value} className="chip" href={value === "toutes" ? "/conventions" : `/conventions?filtre=${value}`} aria-current={filtre === value ? "page" : undefined}>
            {label}
          </a>
        ))}
      </div>
      {shown.length === 0 ? <p className="empty-state">Aucune convention pour ce filtre.</p> : null}
      <div className="card pad" style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Référence</th>
              <th>Communauté</th>
              <th>Échéance</th>
              <th>État</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.convention.id}>
                <td>
                  <span className="cell-label">Référence</span>
                  <a href={`/conventions/${row.convention.id}`}>{row.convention.referenceCode}</a>
                  <div className="muted">{row.convention.title}</div>
                </td>
                <td>
                  <span className="cell-label">Communauté</span>
                  {row.communityName}
                </td>
                <td>
                  <span className="cell-label">Échéance</span>
                  {formatDay(row.convention.expiresOn)}
                </td>
                <td>
                  <span className="cell-label">État</span>
                  <Badge value={row.state} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
