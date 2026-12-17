import { Badge, Notice } from "@/components/chrome";
import { googleSubscribeUrl } from "@/lib/calendar";
import { siteUrl } from "@/lib/site";
import { SnapshotCache } from "@/components/offline";
import { formatDateTime, formatDay, lomeParts, todayKey } from "@/lib/format";
import { listEvents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { canManageCommunity, readViewer } from "@/lib/session";

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; ok?: string; mois?: string; jour?: string; filtre?: string; q?: string; communaute?: string }>;
}) {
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
  const filtre = query.filtre === "passes" || query.filtre === "tous" ? query.filtre : "avenir";
  const term = (query.q ?? "").trim().toLowerCase();
  const communityId = visible.some((row) => row.event.communityId === query.communaute) ? query.communaute! : "";
  const communities = [...new Map(visible.map((row) => [row.event.communityId, row.communityName])).entries()];
  const matched = visible.filter((row) => {
    if (communityId && row.event.communityId !== communityId) return false;
    if (term) {
      const hay = `${row.event.title} ${row.communityName} ${row.event.location} ${row.event.summary}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    if (filtre === "avenir") return row.event.status === "planned";
    if (filtre === "passes") return row.event.status !== "planned";
    return true;
  });
  const filtered = query.jour ? matched.filter((row) => lomeParts(row.event.startsAt).key === query.jour) : matched;
  const marked = new Set(visible.map((row) => lomeParts(row.event.startsAt).key));
  const today = todayKey();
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
  const link = (extra: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      mois: monthKey,
      filtre,
      q: term || undefined,
      communaute: communityId || undefined,
      ...extra,
    };
    for (const [key, value] of Object.entries(merged)) {
      if (value) params.set(key, value);
    }
    const search = params.toString();
    return search ? `/agenda?${search}` : "/agenda";
  };
  return (
    <div className="stack compact">
      <SnapshotCache storeKey="agenda" data={snapshot} />
      <Notice code={query.erreur} ok={query.ok} />
      <header className="page-head">
        <p className="kicker">Agenda</p>
        <h1>Les rendez-vous</h1>
        <p className="lead">Votre gestion en 3 clics : un créneau, un e-mail déjà écrit, une confirmation.</p>
      </header>
      <a className="btn primary" href="/emploi-du-temps">
        Emploi du temps, mardi–samedi
      </a>
      <p>
        <a href="/agenda.ics">Flux de l'agenda</a>
        {" · "}
        <a href={googleSubscribeUrl(new URL("/agenda.ics", siteUrl()).toString())}>S'abonner dans Google Agenda</a>
      </p>
      <form className="row" method="get" action="/agenda">
        <input type="hidden" name="mois" value={monthKey} />
        <input type="hidden" name="filtre" value={filtre} />
        <label className="grow">
          Rechercher
          <input name="q" defaultValue={query.q ?? ""} placeholder="Titre, lieu ou communauté" />
        </label>
        <label className="grow">
          Communauté
          <select name="communaute" defaultValue={communityId}>
            <option value="">Toutes</option>
            {communities.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button className="primary" type="submit">
          Filtrer
        </button>
      </form>
      <section className="card pad stack" aria-label="Calendrier">
        <div className="month-nav">
          <a href={link({ mois: prevKey, jour: undefined })}>Précédent</a>
          <strong>{title}</strong>
          <a href={link({ mois: nextKey, jour: undefined })}>Suivant</a>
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
            const className = [marked.has(key) ? "has" : "", key === today ? "today" : ""].filter(Boolean).join(" ");
            return (
              <a key={key} href={link({ jour: key, filtre: "tous" })} className={className || undefined} aria-current={query.jour === key ? "date" : undefined}>
                {day}
              </a>
            );
          })}
        </div>
      </section>
      <div className="chips">
        <a className="chip" href={link({ filtre: "avenir", jour: undefined })} aria-current={filtre === "avenir" && !query.jour ? "page" : undefined}>
          À venir
        </a>
        <a className="chip" href={link({ filtre: "passes", jour: undefined })} aria-current={filtre === "passes" && !query.jour ? "page" : undefined}>
          Déjà tenus
        </a>
        <a className="chip" href={link({ filtre: "tous", jour: undefined })} aria-current={filtre === "tous" && !query.jour ? "page" : undefined}>
          Tous
        </a>
        {query.jour ? (
          <a className="chip" href={link({ jour: undefined })}>
            Retirer le jour
          </a>
        ) : null}
        {term || communityId ? (
          <a className="chip" href={`/agenda?mois=${monthKey}&filtre=${filtre}`}>
            Effacer la recherche
          </a>
        ) : null}
      </div>
      <section className="stack">
        <p className="muted">
          {filtered.length} rendez-vous
          {query.jour ? ` · ${formatDay(query.jour)}` : ""}
        </p>
        {filtered.length === 0 ? <p className="empty-state">Aucun rendez-vous pour cette recherche. Élargissez le filtre ou changez de mois.</p> : null}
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
