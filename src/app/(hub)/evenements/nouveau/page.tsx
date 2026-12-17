import { Notice } from "@/components/chrome";
import { OfflineEventForm } from "@/components/offline";
import { listCommunities } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export default async function NewEvent({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  if (!viewer || viewer.role === "visiteur") {
    return (
      <section className="card pad">
        <h1>Planification réservée</h1>
        <p>Connectez-vous comme responsable ou comme admin pour créer un événement.</p>
        <a className="btn primary" href="/connexion?suivant=/evenements/nouveau">
          Se connecter
        </a>
      </section>
    );
  }
  const { db } = await ensureReady();
  const options = viewer.role === "admin" ? await listCommunities(db, viewer) : await listCommunities(db, viewer);
  return (
    <div className="stack">
      <h1>Planifier un événement</h1>
      <p className="muted">Hors ligne, le formulaire reste sur cet appareil et part au retour du réseau.</p>
      <Notice code={query.erreur} ok={query.ok} />
      <div className="card pad">
        <OfflineEventForm>
          {viewer.role === "admin" ? (
            <label>
              Communauté
              <select name="communityId" required defaultValue={options[0]?.id}>
                {options.map((community) => (
                  <option key={community.id} value={community.id}>
                    {community.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <input type="hidden" name="communityId" value={viewer.communityId ?? ""} />
          )}
          <label>
            Titre
            <input name="title" required maxLength={120} />
          </label>
          <label>
            Résumé
            <input name="summary" required maxLength={180} />
          </label>
          <label>
            Description
            <textarea name="description" maxLength={2000} />
          </label>
          <label>
            Début
            <input name="startsAt" type="datetime-local" required />
          </label>
          <label>
            Fin
            <input name="endsAt" type="datetime-local" required />
          </label>
          <label>
            Lieu
            <input name="location" required defaultValue="Institut français du Togo" />
          </label>
          <label>
            Visible dans l'agenda public
            <select name="isPublic" defaultValue="true">
              <option value="true">Oui</option>
              <option value="false">Non</option>
            </select>
          </label>
        </OfflineEventForm>
      </div>
    </div>
  );
}
