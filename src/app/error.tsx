"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenu" className="content stack">
      <h1>Une erreur est survenue</h1>
      <p>Rechargez la page. Si cela continue, revenez à l'accueil.</p>
      <div className="row">
        <button className="primary" type="button" onClick={() => reset()}>
          Réessayer
        </button>
        <a className="btn ghost" href="/accueil">
          Accueil
        </a>
      </div>
    </main>
  );
}
