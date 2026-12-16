import { readViewer } from "@/lib/session";

export default async function MorePage() {
  const viewer = await readViewer();
  const links = [
    ["/impact", "Impact et rapport"],
    ["/integrations", "Notion, Slack, WhatsApp"],
    ["/compte", "Compte"],
    ["/confidentialite", "Confidentialité"],
    ["/connexion", "Connexion"],
  ];
  if (viewer?.role === "admin") {
    links.unshift(["/conventions", "Conventions"], ["/journal", "Journal"]);
  }
  return (
    <div className="stack">
      <h1>Plus</h1>
      <nav className="stack" aria-label="Autres sections">
        {links.map(([href, label]) => (
          <a key={href} className="card pad" href={href}>
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
