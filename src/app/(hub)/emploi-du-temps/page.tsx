import { MailDraft } from "@/components/mail-draft";
import { Notice } from "@/components/chrome";
import { formatDateTime, formatDay, lomeParts } from "@/lib/format";
import { addDays, dateKeyFromDate, dayName, hoursLabel, mondayKey, weekdayOfKey } from "@/lib/hours";
import { listEvents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { canManageCommunity, readViewer } from "@/lib/session";

function atNoon(dateKey: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return new Date();
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
}

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; ok?: string; semaine?: string; seance?: string; courriel?: string }>;
}) {
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const today = lomeParts(new Date()).key;
  const requested = /^\d{4}-\d{2}-\d{2}$/.test(query.semaine ?? "") ? query.semaine! : today;
  const monday = mondayKey(atNoon(requested));
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const rows = await listEvents(db, { publicOnly: viewer?.role !== "admin" });
  const visible = rows.filter((row) => row.event.isPublic || canManageCommunity(viewer, row.event.communityId));
  const inWeek = visible.filter((row) => {
    const key = lomeParts(row.event.startsAt).key;
    return key >= days[0] && key <= days[6];
  });
  const selected = visible.find((row) => row.event.id === query.seance) ?? null;
  const canMail = selected ? canManageCommunity(viewer, selected.event.communityId) : false;
  const prev = addDays(monday, -7);
  const next = addDays(monday, 7);
  const href = (semaine: string, extra?: { seance?: string; courriel?: string }) => {
    const params = new URLSearchParams({ semaine });
    if (extra?.seance) params.set("seance", extra.seance);
    if (extra?.courriel) params.set("courriel", extra.courriel);
    return `/emploi-du-temps?${params.toString()}`;
  };
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header className="page-head">
        <p className="kicker">Votre gestion en 3 clics</p>
        <h1>Emploi du temps</h1>
        <p className="lead">Les séances de l'Institut, du mardi au samedi. Le lundi est fermé. Le dimanche ne figure pas dans les programmes 2026.</p>
      </header>
      <ol className="steps">
        <li>Choisir un créneau.</li>
        <li>Ouvrir « Envoyer un e-mail ». Le modèle est déjà rempli.</li>
        <li>Confirmer. Sans clé, le message reste dans Hubi.</li>
      </ol>
      <section className="card pad stack">
        <div className="month-nav">
          <a href={href(prev)}>Semaine précédente</a>
          <strong>
            {formatDay(days[0])} – {formatDay(days[6])}
          </strong>
          <a href={href(next)}>Semaine suivante</a>
        </div>
        <div className="week">
          {days.map((key) => {
            const weekday = weekdayOfKey(key) ?? 0;
            const closed = weekday === 0 || weekday === 1;
            const items = inWeek.filter((row) => lomeParts(row.event.startsAt).key === key);
            return (
              <section key={key} className={closed ? "day-col is-closed" : key === today ? "day-col is-today" : "day-col"}>
                <h2>
                  {dayName(weekday)} {Number(key.slice(8))}
                </h2>
                {closed ? <p>{hoursLabel(weekday === 0 ? "institut" : "mediatheque", weekday)}</p> : null}
                {closed ? null : (
                  <p className="muted">
                    Accueil {hoursLabel("accueil", weekday)}
                    <br />
                    Médiathèque {hoursLabel("mediatheque", weekday)}
                  </p>
                )}
                {items.map((row) => {
                  const time = lomeParts(row.event.startsAt);
                  return (
                    <a key={row.event.id} className={row.event.id === query.seance ? "slot is-on" : "slot"} href={href(monday, { seance: row.event.id })}>
                      <strong>{row.event.title}</strong>
                      <span>
                        {time.hour}h{time.minute === "00" ? "" : time.minute} · {row.communityName}
                      </span>
                    </a>
                  );
                })}
              </section>
            );
          })}
        </div>
        <p className="muted">
          Club des p'tits geeks : animation régulière de la médiathèque (programmation, robotique, jeux vidéo). L'horaire de séance n'est pas publié, il n'est donc pas placé dans la grille.
        </p>
      </section>
      {selected ? (
        <section className="card pad stack" id="seance">
          <p className="kicker">Clic 1 · créneau choisi</p>
          <h2>{selected.event.title}</h2>
          <p>
            {formatDateTime(selected.event.startsAt)} – {formatDateTime(selected.event.endsAt)}
          </p>
          <p>{selected.event.location}</p>
          <p className="muted">
            {selected.communityName} · {selected.event.summary}
          </p>
          <div className="row">
            <a className="btn ghost" href={`/evenements/${selected.event.id}`}>
              Ouvrir la fiche
            </a>
            {canMail && query.courriel !== "1" ? (
              <a className="btn primary" href={`${href(monday, { seance: selected.event.id, courriel: "1" })}#courriel`}>
                Envoyer un e-mail
              </a>
            ) : null}
          </div>
          {canMail && query.courriel === "1" ? (
            <div className="stack" id="courriel">
              <p className="kicker">Clic 2 · message prêt</p>
              <MailDraft
                eventId={selected.event.id}
                semaine={monday}
                event={{
                  title: selected.event.title,
                  when: `${formatDateTime(selected.event.startsAt)} – ${formatDateTime(selected.event.endsAt)}`,
                  location: selected.event.location,
                  community: selected.communityName,
                  summary: selected.event.summary,
                }}
              />
              <p className="muted">Clic 3 : confirmer. Le destinataire proposé est la boîte publique de l'IFT. Vous pouvez le changer.</p>
            </div>
          ) : null}
          {!canMail ? <p>L'envoi est ouvert à l'administration et au responsable de cette communauté.</p> : null}
        </section>
      ) : (
        <p className="empty-state">Choisissez un créneau dans la semaine pour préparer un e-mail.</p>
      )}
      <section className="photo-grid two">
        <figure>
          <img src="/images/ift/mediatheque.jpg" width={1280} height={854} alt="Intérieur de la médiathèque de l'Institut français du Togo, rayonnages et espace de lecture" />
          <figcaption className="muted">Médiathèque. © Institut français du Togo</figcaption>
        </figure>
        <figure>
          <img src="/images/ift/scene-exterieure.jpg" width={1280} height={854} alt="Scène extérieure couverte et bâtiments de l'Institut français du Togo" />
          <figcaption className="muted">Scène extérieure, spectacles d'Instant Togo. © Institut français du Togo</figcaption>
        </figure>
      </section>
    </div>
  );
}
