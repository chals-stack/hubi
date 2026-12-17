import { Badge, Notice } from "@/components/chrome";
import { formatDateTime } from "@/lib/format";
import { impactStats, listConventions, upcomingPublic } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";
import { roleLabel } from "@/lib/types";

export default async function Home({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const scoped = viewer?.role === "responsable" ? viewer.communityId ?? undefined : undefined;
  const stats = await impactStats(db, scoped);
  const upcoming = await upcomingPublic(db, 3);
  const expiring = viewer?.role === "admin" ? (await listConventions(db)).filter((row) => row.state !== "active") : [];
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header className="hero">
        <p className="kicker">Institut français du Togo</p>
        <h1>{viewer ? `Bonjour ${viewer.name.split(" ")[0]}` : "Le hub des communautés"}</h1>
        <p className="lead">
          {viewer
            ? `Vous êtes ${roleLabel(viewer.role).toLowerCase()}. Les chiffres ci-dessous viennent du registre.`
            : "Agenda et annuaire sont ouverts. Connectez-vous pour inscrire quelqu'un ou tenir le registre."}
        </p>
      </header>
      <figure className="hero-photo">
        <img
          src="/images/ift/facade.jpg"
          width={474}
          height={316}
          alt="Bâtiment bleu de l'Institut français du Togo, fresque et bannière INSTITUT FRANÇAIS Togo"
        />
        <figcaption className="muted">Institut français du Togo, Lomé. Avenue du Général de Gaulle.</figcaption>
      </figure>
      <section className="card pad stack">
        <p className="kicker">Votre gestion en 3 clics</p>
        <h2>De l'emploi du temps à l'e-mail</h2>
        <ol className="steps">
          <li>Choisir un créneau du mardi au samedi.</li>
          <li>Ouvrir « Envoyer un e-mail » : invitation, rappel, salle ou compte rendu déjà remplis.</li>
          <li>Confirmer. Sans clé Resend ou SMTP, rien ne part et l'envoi est noté.</li>
        </ol>
        <a className="btn primary" href="/emploi-du-temps">
          Ouvrir l'emploi du temps
        </a>
      </section>
      <section className="stats" aria-label="Chiffres clés">
        <article className="card pad stat">
          <strong>{stats.eventsDone}</strong>
          <span className="stat-label">Séances tenues</span>
        </article>
        <article className="card pad stat">
          <strong>{stats.participants}</strong>
          <span className="stat-label">Participations</span>
        </article>
        <article className="card pad stat">
          <strong>{stats.youth}</strong>
          <span className="stat-label">Jeunes rejoints</span>
        </article>
        <article className="card pad stat">
          <strong>{stats.activeCommunities}</strong>
          <span className="stat-label">Communautés actives</span>
        </article>
      </section>
      <section className="card pad stack">
        <h2>Prochains rendez-vous</h2>
        {upcoming.length === 0 ? <p className="empty-state">Rien de prévu pour le moment.</p> : null}
        {upcoming.map((row) => (
          <a key={row.event.id} className="event-line" href={`/evenements/${row.event.id}`}>
            <strong>{row.event.title}</strong>
            <span className="muted">
              {formatDateTime(row.event.startsAt)} · {row.communityName}
            </span>
          </a>
        ))}
        <div className="row">
          <a className="btn soft" href="/agenda">
            Ouvrir l'agenda
          </a>
          <a className="btn ghost" href="/integrations">
            Canal WhatsApp
          </a>
        </div>
      </section>
      {viewer?.role === "admin" ? (
        <section className="card pad stack">
          <h2>Conventions à surveiller</h2>
          {expiring.length === 0 ? <p className="empty-state">Aucune échéance proche.</p> : null}
          {expiring.map((row) => (
            <p key={row.convention.id}>
              <Badge value={row.state} /> {row.convention.referenceCode} · {row.communityName} · échéance {row.convention.expiresOn}
            </p>
          ))}
          <a className="btn soft" href="/conventions">
            Ouvrir le registre
          </a>
        </section>
      ) : (
        <section className="card pad">
          <h2>Conventions</h2>
          <p>Le registre des conventions signées est réservé à l'administration de l'Institut.</p>
        </section>
      )}
      {!viewer ? (
        <a className="btn primary" href="/connexion">
          Se connecter
        </a>
      ) : null}
      <section className="photo-grid two">
        <figure>
          <img src="/images/ift/batiments-jardins.jpg" width={1280} height={854} alt="Bâtiments et jardins de l'Institut français du Togo, panneau bleu Institut Français" />
          <figcaption className="muted">Bâtiments et jardins. © Institut français du Togo</figcaption>
        </figure>
        <figure>
          <img src="/images/ift/novembre-numerique-minecraft.jpg" width={1280} height={824} alt="Visuel de la compétition Minecraft Education, Novembre Numérique et Instant Togo" />
          <figcaption className="muted">Compétition Minecraft Education, Novembre Numérique. © Institut français du Togo</figcaption>
        </figure>
      </section>
      <p className="muted">Communautés et séances : informations publiques. Les comptes de connexion restent des comptes de démonstration. Les présences ne sont chiffrées que si elles ont été saisies.</p>
    </div>
  );
}
