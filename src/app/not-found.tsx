export default function NotFound() {
  return (
    <main id="contenu" className="content stack">
      <h1>Page introuvable</h1>
      <p>Ce lien ne mène nulle part dans Hubi.</p>
      <div className="row">
        <a className="btn primary" href="/agenda">
          Voir l'agenda
        </a>
        <a className="btn ghost" href="/accueil">
          Accueil
        </a>
      </div>
    </main>
  );
}
