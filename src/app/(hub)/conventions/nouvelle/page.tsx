import { Notice } from "@/components/chrome";
import { listCommunities } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function NewConvention({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  if (viewer?.role !== "admin") {
    return (
      <section className="card pad">
        <h1>Accès refusé</h1>
      </section>
    );
  }
  const { db } = await ensureReady();
  const communities = await listCommunities(db, viewer);
  return (
    <div className="stack">
      <h1>Nouvelle convention</h1>
      <Notice code={query.erreur} ok={query.ok} />
      <form className="card pad stack" method="post" action="/api/conventions">
        <label>
          Communauté
          <select name="communityId" required>
            {communities.map((community) => (
              <option key={community.id} value={community.id}>
                {community.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Titre
          <input name="title" required />
        </label>
        <label>
          Référence
          <input name="referenceCode" required placeholder="IFT-2026-000" />
        </label>
        <label>
          Signature
          <input name="signedOn" type="date" required />
        </label>
        <label>
          Début
          <input name="startsOn" type="date" required />
        </label>
        <label>
          Échéance
          <input name="expiresOn" type="date" required />
        </label>
        <label>
          Alerte (jours avant)
          <input name="alertDays" type="number" min={1} max={365} defaultValue={45} />
        </label>
        <label>
          Résumé
          <textarea name="summary" required />
        </label>
        <label>
          Nom du document
          <input name="documentName" placeholder="IFT-2026-000.txt" />
        </label>
        <label>
          Texte du document
          <textarea name="documentText" />
        </label>
        <button className="primary" type="submit">
          Enregistrer
        </button>
      </form>
    </div>
  );
}
