import { LogoutButton } from "@/components/login-form";
import { getCommunity } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";
import { roleLabel } from "@/lib/types";

export default async function AccountPage() {
  const viewer = await readViewer();
  if (!viewer) {
    return (
      <section className="card pad stack">
        <h1>Compte</h1>
        <p>Vous consultez Hubi sans session. L'agenda et l'annuaire restent ouverts.</p>
        <a className="btn primary" href="/connexion?suivant=/compte">
          Se connecter
        </a>
      </section>
    );
  }
  const { db } = await ensureReady();
  const community = viewer.communityId ? await getCommunity(db, viewer.communityId) : null;
  return (
    <div className="stack">
      <h1>{viewer.name}</h1>
      <p>
        {roleLabel(viewer.role)} · {viewer.email}
      </p>
      {community ? <p>Communauté suivie : {community.name}</p> : null}
      <p className="muted">Les mots de passe de démonstration sont affichés sur la page de connexion. Ils ne servent qu'à ce portail d'essai.</p>
      <LogoutButton />
      <a href="/confidentialite">Lire la page confidentialité</a>
    </div>
  );
}
