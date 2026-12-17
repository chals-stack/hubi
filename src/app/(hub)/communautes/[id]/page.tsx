import { Badge, Notice } from "@/components/chrome";
import { formatDateTime } from "@/lib/format";
import { getCommunity, listEvents, listReferents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { canManageCommunity, canSeeReferents, readViewer } from "@/lib/session";

export default async function CommunityPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const community = await getCommunity(db, id);
  if (!community || (!community.isPublic && !canManageCommunity(viewer, id) && viewer?.role !== "admin")) {
    return (
      <section className="card pad">
        <h1>Communauté introuvable</h1>
        <p>Cette fiche n'est pas dans l'annuaire public.</p>
      </section>
    );
  }
  const manage = canManageCommunity(viewer, id);
  const history = await listEvents(db, { communityId: id, publicOnly: !manage && viewer?.role !== "admin" });
  const people = canSeeReferents(viewer, id) ? await listReferents(db, id) : [];
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header className="page-head">
        <p className="kicker">{community.neighborhood}</p>
        <div className="title-row">
          <h1>{community.name}</h1>
          <Badge value={community.status} />
        </div>
        <p className="lead">{community.summary}</p>
      </header>
      <p>{community.description}</p>
      <p className="muted">Public visé : {community.audience}</p>
      <div className="chips">
        {community.domains.map((domain) => (
          <span className="chip" key={domain}>
            {domain}
          </span>
        ))}
      </div>
      {community.links ? (
        <ul>
          {community.links
            .split(/\s+/)
            .filter((link) => link.startsWith("https://"))
            .map((link) => (
              <li key={link}>
                <a href={link}>{link.replace(/^https?:\/\//, "")}</a>
              </li>
            ))}
        </ul>
      ) : null}
      {manage ? (
        <form className="card pad stack" method="post" action={`/api/communautes/${community.id}`}>
          <h2>Mettre à jour la fiche</h2>
          <label>
            Nom
            <input name="name" defaultValue={community.name} required />
          </label>
          <label>
            Résumé
            <input name="summary" defaultValue={community.summary} required />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={community.description} required />
          </label>
          <label>
            Domaines
            <input name="domains" defaultValue={community.domains.join(", ")} />
          </label>
          <label>
            Quartier
            <input name="neighborhood" defaultValue={community.neighborhood} />
          </label>
          <label>
            Public visé
            <input name="audience" defaultValue={community.audience} />
          </label>
          {viewer?.role === "admin" ? (
            <>
              <label>
                Statut
                <select name="status" defaultValue={community.status}>
                  <option value="active">Active</option>
                  <option value="pause">En pause</option>
                  <option value="archive">Archivée</option>
                </select>
              </label>
              <label>
                Annuaire public
                <select name="isPublic" defaultValue={community.isPublic ? "true" : "false"}>
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              </label>
            </>
          ) : null}
          <button className="primary" type="submit">
            Enregistrer
          </button>
        </form>
      ) : null}
      <section className="card pad stack">
        <h2>Référents</h2>
        {canSeeReferents(viewer, id) ? (
          <>
            <p className="muted">Nom, fonction et un seul contact. La case de consentement est obligatoire. Aucun référent n'est préchargé : les sources publiques ne donnent pas ces contacts.</p>
            {people.map((person) => (
              <p key={person.id}>
                <strong>{person.fullName}</strong> · {person.roleTitle}
                <br />
                <span className="muted">{[person.phone, person.email].filter(Boolean).join(" · ")}</span>
              </p>
            ))}
            <form className="stack" method="post" action="/api/referents">
              <input type="hidden" name="communityId" value={community.id} />
              <label>
                Nom
                <input name="fullName" required maxLength={80} />
              </label>
              <label>
                Fonction
                <input name="roleTitle" required maxLength={80} />
              </label>
              <label>
                Téléphone
                <input name="phone" maxLength={24} autoComplete="off" />
              </label>
              <label>
                Adresse
                <input name="email" type="email" maxLength={120} autoComplete="off" />
              </label>
              <label className="checks">
                <input type="checkbox" name="consent" value="true" required />
                <span>La personne accepte que son nom, sa fonction et un contact soient enregistrés (loi n° 2019-014).</span>
              </label>
              <button className="primary" type="submit">
                Ajouter le référent
              </button>
            </form>
          </>
        ) : (
          <p>Les coordonnées restent visibles uniquement par l'administration et par le responsable de cette communauté.</p>
        )}
      </section>
      <section className="stack">
        <h2>Historique</h2>
        {history.map((row) => (
          <article key={row.event.id} className="card pad">
            <h3>
              <a href={`/evenements/${row.event.id}`}>{row.event.title}</a>
            </h3>
            <p className="muted">
              {formatDateTime(row.event.startsAt)} · {row.event.attendanceCount} personnes
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
