import { Badge, Notice } from "@/components/chrome";
import { googleSubscribeUrl } from "@/lib/calendar";
import { siteUrl } from "@/lib/site";
import { SnapshotCache } from "@/components/offline";
import { formatDateTime, lomeParts } from "@/lib/format";
import { listEvents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { canManageCommunity, readViewer } from "@/lib/session";

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ erreur?: string; mois?: string; jour?: string; filtre?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const rows = await listEvents(db, { publicOnly: viewer?.role !== "admin" });
  const visible = rows.filter((row) => row.event.isPublic || canManageCommunity(viewer, row.event.communityId));
  const now = new Date();
  const current = lomeParts(now);
  const monthKey = /^\d{4}-\d{2}$/.test(query.mois ?? "") ? query.mois! : current.monthKey;
  const [year, month] = monthKey.split("-").map(Number);
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const prev = new Date(Date.UTC(year, month - 2, 1));
  const next = new Date(Date.UTC(year, month, 1));
  const prevKey = `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, "0")}`;
  const nextKey = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
  const marked = new Set(visible.map((row) => lomeParts(row.event.startsAt).key));
  const filtre = query.filtre === "passes" || query.filtre === "tous" ? query.filtre : "avenir";
  const filtered = visible.filter((row) => {
    if (query.jour && lomeParts(row.event.startsAt).key !== query.jour) return false;
    if (filtre === "avenir") return row.event.status === "planned";
    if (filtre === "passes") return row.event.status !== "planned";
    return true;
  });
  const publicRows = rows.filter((row) => row.event.isPublic);
  const snapshot = {
    communities: [...new Map(publicRows.map((row) => [row.event.communityId, row.communityName])).entries()].map(([id, name]) => ({ id, name })),
    events: publicRows.map((row) => ({
      id: row.event.id,
      title: row.event.title,
      startsAt: row.event.startsAt.toISOString(),
      location: row.event.location,
      community: row.communityName,
      status: row.event.status,
    })),
  };
  const title = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));
  return (
    <div className="stack compact">
      <SnapshotCache storeKey="agenda" data={snapshot} />
      <Notice code={query.erreur} />
      <header className="page-head">
        <p className="kicker">Agenda</p>
        <h1>Les rendez-vous</h1>
      </header>
      <p>
        <a href="/agenda.ics">Flux de l'agenda</a>
        {" · "}
        <a href={googleSubscribeUrl(new URL("/agenda.ics", siteUrl()).toString())}>S'abonner dans Google Agenda</a>
      </p>
      <section className="card pad stack" aria-label="Calendrier">
        <div className="month-nav">
          <a href={`/agenda?mois=${prevKey}&filtre=${filtre}`}>Précédent</a>
          <strong>{title}</strong>
          <a href={`/agenda?mois=${nextKey}&filtre=${filtre}`}>Suivant</a>
        </div>
        <div className="month">
          {["lu", "ma", "me", "je", "ve", "sa", "di"].map((day) => (
            <span className="dow" key={day}>
              {day}
            </span>
          ))}
          {Array.from({ length: offset }, (_, index) => (
            <span className="empty" key={`e${index}`} />
          ))}
          {Array.from({ length: days }, (_, index) => {
            const day = index + 1;
            const key = `${monthKey}-${String(day).padStart(2, "0")}`;
            return (
              <a key={key} href={`/agenda?mois=${monthKey}&jour=${key}&filtre=tous`} className={marked.has(key) ? "has" : undefined} aria-current={query.jour === key ? "date" : undefined}>
                {day}
              </a>
            );
          })}
        </div>
      </section>
      <div className="chips">
        <a className="chip" href={`/agenda?mois=${monthKey}&filtre=avenir`} aria-current={filtre === "avenir" && !query.jour ? "page" : undefined}>
          À venir
        </a>
        <a className="chip" href={`/agenda?mois=${monthKey}&filtre=passes`} aria-current={filtre === "passes" && !query.jour ? "page" : undefined}>
          Déjà tenus
        </a>
        <a className="chip" href={`/agenda?mois=${monthKey}&filtre=tous`} aria-current={filtre === "tous" && !query.jour ? "page" : undefined}>
          Tous
        </a>
        {query.jour ? <a className="chip" href={`/agenda?mois=${monthKey}&filtre=${filtre}`}>Retirer le jour</a> : null}
      </div>
      <section className="stack">
        {filtered.length === 0 ? <p>Aucun rendez-vous pour ce filtre.</p> : null}
        {filtered.map((row) => (
          <article key={row.event.id} className="card pad stack">
            <div className="between">
              <h2>
                <a href={`/evenements/${row.event.id}`}>{row.event.title}</a>
              </h2>
              <Badge value={row.event.status} />
            </div>
            <p>
              {formatDateTime(row.event.startsAt)} · {row.event.location}
            </p>
            <p className="muted">
              {row.communityName} · {row.event.summary}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
