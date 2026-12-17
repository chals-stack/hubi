import { Notice } from "@/components/chrome";
import { readViewer } from "@/lib/session";

export default async function NewCommunity({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  if (viewer?.role !== "admin") {
    return (
      <section className="card pad">
        <h1>Ajout réservé</h1>
        <p>Seule l'administration de l'Institut crée une communauté.</p>
      </section>
    );
  }
  return (
    <div className="stack">
      <h1>Nouvelle communauté</h1>
      <Notice code={query.erreur} ok={query.ok} />
      <form className="stack card pad" method="post" action="/api/communautes">
        <label>
          Nom
          <input name="name" required maxLength={80} />
        </label>
        <label>
          Résumé
          <input name="summary" required maxLength={180} />
        </label>
        <label>
          Description
          <textarea name="description" required maxLength={2000} />
        </label>
        <label>
          Domaines, séparés par des virgules
          <input name="domains" placeholder="Web, Mobile" />
        </label>
        <label>
          Quartier
          <input name="neighborhood" placeholder="Lomé" />
        </label>
        <label>
          Public visé
          <input name="audience" />
        </label>
        <label>
          Statut
          <select name="status" defaultValue="active">
            <option value="active">Active</option>
            <option value="pause">En pause</option>
            <option value="archive">Archivée</option>
          </select>
        </label>
        <label>
          Visible dans l'annuaire public
          <select name="isPublic" defaultValue="true">
            <option value="true">Oui</option>
            <option value="false">Non</option>
          </select>
        </label>
        <button className="primary" type="submit">
          Enregistrer
        </button>
      </form>
    </div>
  );
}
