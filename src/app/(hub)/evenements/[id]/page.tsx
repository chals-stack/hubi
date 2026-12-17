import { Badge, Notice } from "@/components/chrome";
import { formatDateTime, sourceLabel, toDateTimeLocal } from "@/lib/format";
import { getEvent, listRegistrations, registrationCount } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { canManageCommunity, readViewer } from "@/lib/session";
import { aiConfigured } from "@/lib/ai";
import { googleCalendarUrl } from "@/lib/calendar";
import { shareLink } from "@/lib/whatsapp";

export default async function EventPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const row = await getEvent(db, id);
  if (!row || (!row.event.isPublic && !canManageCommunity(viewer, row.event.communityId))) {
    return (
      <section className="card pad">
        <h1>Événement introuvable</h1>
      </section>
    );
  }
  const manage = canManageCommunity(viewer, row.event.communityId);
  const names = manage ? await listRegistrations(db, id) : [];
  const count = await registrationCount(db, id);
  const share = shareLink(`Bonjour Hubi, je veux des nouvelles de : ${row.event.title}`);
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header className="page-head">
        <p className="kicker">{row.communityName}</p>
        <div className="title-row">
          <h1>{row.event.title}</h1>
          <Badge value={row.event.status} />
        </div>
        <p className="lead">{row.event.summary}</p>
      </header>
      <EventPhoto title={row.event.title} location={row.event.location} />
      <p>
        {formatDateTime(row.event.startsAt)} – {formatDateTime(row.event.endsAt)}
      </p>
      <p>{row.event.location}</p>
      <p>{row.event.description}</p>
      <p>
        <strong>{row.event.status === "done" ? row.event.attendanceCount : count}</strong>{" "}
        {row.event.status === "done" ? "personnes présentes" : "inscriptions"}
        {row.event.status === "done" ? `, dont ${row.event.youthCount} jeunes.` : "."}
      </p>
      <p className="muted">Le total est un chiffre. Seuls les prénoms des personnes qui ont consenti sont listés.</p>
      <div className="row">
        <a className="btn soft" href={share}>
          Partager sur WhatsApp
        </a>
        <a className="btn ghost" href="/integrations">
          Ouvrir le canal Hubi
        </a>
      </div>
      {viewer && row.event.status === "planned" ? (
        <form className="card pad stack" method="post" action="/api/inscriptions">
          <h2>S'inscrire</h2>
          <input type="hidden" name="eventId" value={row.event.id} />
          <label>
            Prénom
            <input name="displayName" required maxLength={40} autoComplete="given-name" />
          </label>
          <label className="checks">
            <input type="checkbox" name="consent" value="true" required />
            <span>J'accepte que mon prénom soit enregistré pour cette inscription (loi n° 2019-014).</span>
          </label>
          <button className="primary" type="submit">
            Confirmer l'inscription
          </button>
        </form>
      ) : null}
      {manage && names.length ? (
        <section className="card pad">
          <h2>Prénoms inscrits</h2>
          <ul>
            {names.map((person) => (
              <li key={person.id}>
                {person.displayName}
                <span className={person.source === "whatsapp" ? "tag ok" : "tag"}>{sourceLabel(person.source)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {manage ? (
        <form className="card pad stack" method="post" action={`/api/evenements/${row.event.id}`}>
          <h2>Suivi</h2>
          <label>
            Titre
            <input name="title" defaultValue={row.event.title} required />
          </label>
          <label>
            Résumé
            <input name="summary" defaultValue={row.event.summary} required />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={row.event.description} />
          </label>
          <label>
            Début
            <input name="startsAt" type="datetime-local" defaultValue={toDateTimeLocal(row.event.startsAt)} required />
          </label>
          <label>
            Fin
            <input name="endsAt" type="datetime-local" defaultValue={toDateTimeLocal(row.event.endsAt)} required />
          </label>
          <label>
            Lieu
            <input name="location" defaultValue={row.event.location} required />
          </label>
          <label>
            Statut
            <select name="status" defaultValue={row.event.status}>
              <option value="planned">À venir</option>
              <option value="done">Tenu</option>
              <option value="cancelled">Annulé</option>
            </select>
          </label>
          <label>
            Personnes présentes
            <input name="attendanceCount" type="number" min={0} defaultValue={row.event.attendanceCount} />
          </label>
          <label>
            Dont jeunes
            <input name="youthCount" type="number" min={0} defaultValue={row.event.youthCount} />
          </label>
          <label>
            Notes brutes
            <textarea name="notes" defaultValue={row.event.notes} maxLength={4000} />
          </label>
          <label>
            Agenda public
            <select name="isPublic" defaultValue={row.event.isPublic ? "true" : "false"}>
              <option value="true">Oui</option>
              <option value="false">Non</option>
            </select>
          </label>
          <button className="primary" type="submit">
            Enregistrer le suivi
          </button>
        </form>
      ) : null}
      <section className="card pad stack">
        <h2>Compte rendu</h2>
        {row.event.report ? <p className="pre">{row.event.report}</p> : <p>Pas encore de compte rendu.</p>}
        {row.event.reportSource ? (
          <p className="muted">{row.event.reportSource === "ia" ? "Préparé avec l'IA." : "Préparé en mode démo, à partir des notes et des chiffres."}</p>
        ) : null}
        {manage ? (
          <form method="post" action="/api/ai/compte-rendu" className="stack">
            <input type="hidden" name="eventId" value={row.event.id} />
            <label>
              Notes à structurer
              <textarea name="notes" defaultValue={row.event.notes} maxLength={4000} required />
            </label>
            <button className="primary" type="submit">
              {aiConfigured() ? "Préparer avec l'IA" : "Préparer en mode démo"}
            </button>
          </form>
        ) : null}
      </section>
      <p>
        <a
          href={googleCalendarUrl({
            title: row.event.title,
            starts: row.event.startsAt,
            ends: row.event.endsAt,
            location: row.event.location,
            details: row.event.summary,
          })}
        >
          Ajouter à Google Agenda
        </a>
      </p>
      {manage ? (
        <a className="btn primary" href={`/emploi-du-temps?seance=${row.event.id}&courriel=1#courriel`}>
          Envoyer un e-mail
        </a>
      ) : null}
      {viewer?.role === "admin" ? (
        <form method="post" action="/api/integrations/canaux">
          <input type="hidden" name="eventId" value={row.event.id} />
          <button className="soft btn" type="submit">
            Publier sur les canaux
          </button>
        </form>
      ) : null}
    </div>
  );
}

function EventPhoto({ title, location }: { title: string; location: string }) {
  const text = `${title} ${location}`.toLowerCase();
  const photo = text.includes("minecraft")
    ? {
        src: "/images/ift/novembre-numerique-minecraft.jpg",
        width: 1280,
        height: 824,
        alt: "Visuel de la compétition Minecraft Education, Novembre Numérique et Instant Togo",
        caption: "Compétition Minecraft Education. © Institut français du Togo",
      }
    : text.includes("médiath") || text.includes("mediathe") || text.includes("fablab")
      ? {
          src: "/images/ift/mediatheque.jpg",
          width: 1280,
          height: 854,
          alt: "Intérieur de la médiathèque de l'Institut français du Togo",
          caption: "Médiathèque, lieu des ateliers numériques. © Institut français du Togo",
        }
      : text.includes("jimi") || text.includes("magic") || text.includes("scène") || text.includes("scene")
        ? {
            src: "/images/ift/scene-exterieure.jpg",
            width: 1280,
            height: 854,
            alt: "Scène extérieure couverte de l'Institut français du Togo",
            caption: "Scène extérieure. © Institut français du Togo",
          }
        : null;
  if (!photo) return null;
  return (
    <figure className="hero-photo">
      <img src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} />
      <figcaption className="muted">{photo.caption}</figcaption>
    </figure>
  );
}
