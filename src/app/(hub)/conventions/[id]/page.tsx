import { Badge, Notice } from "@/components/chrome";
import { audit } from "@/lib/audit";
import { formatDay } from "@/lib/format";
import { getConvention } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function ConventionPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const viewer = await readViewer();
  if (viewer?.role !== "admin") {
    return (
      <section className="card pad">
        <h1>Registre fermé</h1>
        <p>Cette convention n'est pas accessible avec votre rôle.</p>
      </section>
    );
  }
  const { db } = await ensureReady();
  const row = await getConvention(db, id);
  if (!row) {
    return (
      <section className="card pad">
        <h1>Introuvable</h1>
      </section>
    );
  }
  await audit(db, { actorId: viewer.id, actorLabel: viewer.name, action: "convention.voir", entity: "convention", entityId: id, detail: row.convention.referenceCode });
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header className="page-head">
        <p className="kicker">{row.convention.referenceCode}</p>
        <div className="title-row">
          <h1>{row.convention.title}</h1>
          <Badge value={row.state} />
        </div>
        <p className="lead">{row.communityName}</p>
      </header>
      <p>
        Signée le {formatDay(row.convention.signedOn)}. Du {formatDay(row.convention.startsOn)} au {formatDay(row.convention.expiresOn)}.
      </p>
      <p>{row.convention.summary}</p>
      <section className="card pad">
        <h2>{row.convention.documentName}</h2>
        <p className="pre">{row.convention.documentText}</p>
      </section>
      <form className="card pad stack" method="post" action={`/api/conventions/${row.convention.id}`}>
        <h2>Mettre à jour</h2>
        <label>
          Titre
          <input name="title" defaultValue={row.convention.title} required />
        </label>
        <label>
          Échéance
          <input name="expiresOn" type="date" defaultValue={row.convention.expiresOn} required />
        </label>
        <label>
          Alerte (jours)
          <input name="alertDays" type="number" min={1} max={365} defaultValue={row.convention.alertDays} />
        </label>
        <label>
          Résumé
          <textarea name="summary" defaultValue={row.convention.summary} />
        </label>
        <label>
          Document
          <textarea name="documentText" defaultValue={row.convention.documentText} />
        </label>
        <button className="primary" type="submit">
          Enregistrer
        </button>
      </form>
    </div>
  );
}
