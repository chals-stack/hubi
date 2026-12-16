import { OfflineLibrary } from "@/components/offline";

export default function OfflinePage() {
  return (
    <main id="contenu" className="content stack">
      <h1>Vous êtes hors ligne</h1>
      <p>Hubi montre ici la copie publique de l'agenda et de l'annuaire déjà ouverte sur cet appareil. Les pages de compte ne sont pas gardées.</p>
      <OfflineLibrary />
      <a className="btn primary" href="/agenda">
        Essayer l'agenda
      </a>
    </main>
  );
}
