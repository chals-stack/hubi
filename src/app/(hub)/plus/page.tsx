import { readViewer } from "@/lib/session";

export default async function MorePage() {
  const viewer = await readViewer();
  const links: [string, string, string][] = [
    ["/emploi-du-temps", "Emploi du temps", "Mardi–samedi, et e-mail en 3 clics."],
    ["/impact", "Impact et rapport", "Chiffres, récit et export PDF."],
    ["/integrations", "Intégrations", "WhatsApp, Notion, Slack et les autres canaux."],
    ["/compte", "Compte", "Rôle de la session et déconnexion."],
    ["/confidentialite", "Confidentialité", "Ce qui est gardé, et ce qui ne l'est pas."],
    ["/hors-ligne", "Copie hors ligne", "Agenda et annuaire déjà ouverts sur cet appareil."],
    ["/connexion", "Connexion", "Les trois comptes de démonstration."],
  ];
  if (viewer?.role === "admin") {
    links.unshift(
      ["/conventions", "Conventions", "Échéances et pièces, réservées à l'Institut."],
      ["/journal", "Journal", "Actions sensibles, sans recopier les coordonnées."],
    );
  }
  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">Navigation</p>
        <h1>Plus</h1>
        <p className="lead">Les sections qui ne tiennent pas dans la barre du bas.</p>
      </header>
      <nav className="stack" aria-label="Autres sections">
        {links.map(([href, label, hint]) => (
          <a key={href} className="card pad link-card" href={href}>
            <strong>{label}</strong>
            <span className="muted">{hint}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
