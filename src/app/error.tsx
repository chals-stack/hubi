"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenu" className="content">
      <h1>Une erreur est survenue</h1>
      <p>Rechargez la page. Si cela continue, revenez à l'accueil.</p>
      <button className="primary" type="button" onClick={() => reset()}>
        Réessayer
      </button>
    </main>
  );
}
