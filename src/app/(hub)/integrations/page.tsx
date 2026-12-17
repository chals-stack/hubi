import { Notice } from "@/components/chrome";
import { ChatThread } from "@/components/offline";
import { aiConfigured } from "@/lib/ai";
import { emailConfigured } from "@/lib/email";
import { calendarConfigured, discordConfigured, redditConfigured, telegramConfigured, xConfigured } from "@/lib/channels";
import { notionConfigured, setting, slackConfigured } from "@/lib/integrations";
import { listIntegrationEvents, listWhatsappMessages, listWhatsappSignups, upcomingPublic } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";
import { DEMO_WHATSAPP_PHONE, shareLink, whatsappConfigured } from "@/lib/whatsapp";

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const [messageRows, signups, logs, databaseId, upcoming] = await Promise.all([
    listWhatsappMessages(db, DEMO_WHATSAPP_PHONE),
    viewer?.role === "admin"
      ? listWhatsappSignups(db)
      : viewer?.role === "responsable" && viewer.communityId
        ? listWhatsappSignups(db, viewer.communityId)
        : Promise.resolve([]),
    viewer?.role === "admin" ? listIntegrationEvents(db) : Promise.resolve([]),
    setting(db, "notion_database_id"),
    upcomingPublic(db, 1),
  ]);
  const messages = messageRows.slice(-12);
  const nextEvent = upcoming[0];
  const share = nextEvent ? shareLink(`Bonjour Hubi, je regarde : ${nextEvent.event.title}`) : shareLink("Bonjour Hubi");
  return (
    <div className="stack">
      <Notice code={query.erreur} ok={query.ok} />
      <header>
        <p className="kicker">Intégrations</p>
        <h1>Un hub, pas un outil de plus</h1>
        <p className="lead">Notion, Slack, WhatsApp, Discord, Reddit, X, Telegram et l'e-mail se branchent ici. Sans clé, chaque canal reste en mode démo : l'annonce est notée, rien n'est publié.</p>
      </header>
      <section className="grid-cards two">
        <Status name="Notion" blurb="Fiches et événements." ready={notionConfigured()} missing="NOTION_TOKEN" />
        <Status name="Slack" blurb="Annonces vers l'équipe." ready={slackConfigured()} missing="SLACK_WEBHOOK_URL" />
        <Status name="WhatsApp" blurb="Agenda, inscriptions, comptes rendus." ready={whatsappConfigured()} missing="WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID et WHATSAPP_APP_SECRET" />
        <Status name="Discord" blurb="Annonces de salon." ready={discordConfigured()} missing="DISCORD_WEBHOOK_URL" />
        <Status name="Reddit" blurb="Publication sur un subreddit." ready={redditConfigured()} missing="REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, REDDIT_USERNAME, REDDIT_PASSWORD et REDDIT_SUBREDDIT" />
        <Status name="X" blurb="Message court, 280 caractères." ready={xConfigured()} missing="X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN et X_ACCESS_TOKEN_SECRET" />
        <Status name="Telegram" blurb="Annonces de groupe." ready={telegramConfigured()} missing="TELEGRAM_BOT_TOKEN et TELEGRAM_CHAT_ID" />
        <Status name="Agenda" blurb="Partage public, sans clé." ready={calendarConfigured()} missing="" note="Flux /agenda.ics et lien Google Agenda." />
        <Status name="E-mail" blurb="Invitation, rappel, salle ou compte rendu, depuis l'emploi du temps." ready={emailConfigured()} missing="RESEND_API_KEY, ou SMTP_HOST, SMTP_PORT et EMAIL_FROM" />
        <Status name="Rédaction" blurb="Comptes rendus et récit du bilan." ready={aiConfigured()} missing="AI_GATEWAY_API_KEY" />
      </section>
      <p>
        <a className="btn primary" href="/emploi-du-temps">
          Écrire un e-mail depuis l'emploi du temps
        </a>
      </p>
      <section className="card pad stack" id="whatsapp">
        <h2>WhatsApp</h2>
        <p>Le menu est le même que celui du webhook Cloud API. Ici, le numéro de démonstration est {DEMO_WHATSAPP_PHONE}. Aucun message réel n'est envoyé.</p>
        <div className="phone">
          <div className="phone-top">
            <strong>Hubi</strong>
            <span className={`badge ${whatsappConfigured() ? "ok" : "warn"}`}>{whatsappConfigured() ? "Connecté" : "Mode démo"}</span>
          </div>
          <ChatThread>
            {messages.length === 0 ? <p className="muted">Envoyez « bonjour », ou choisissez Agenda, Inscription, Rappel ou Compte rendu.</p> : null}
            {messages.map((message) => (
              <p key={message.id} className={`bubble ${message.direction}`}>
                {message.body}
              </p>
            ))}
          </ChatThread>
          {viewer ? (
            <>
              <div className="quick">
                {[
                  ["bonjour", "Menu"],
                  ["1", "Agenda"],
                  ["2", "Inscription"],
                  ["3", "Rappel"],
                  ["4", "Compte rendu"],
                  ["0", "Retour"],
                ].map(([choice, label]) => (
                  <form key={choice} method="post" action="/api/integrations/whatsapp">
                    <input type="hidden" name="text" value={choice} />
                    <button className="soft btn" type="submit">
                      {label}
                    </button>
                  </form>
                ))}
              </div>
              <form className="row" method="post" action="/api/integrations/whatsapp">
                <label className="grow">
                  Message libre
                  <input name="text" maxLength={1000} required placeholder="Un prénom, ou 1, 2, 3, 4" />
                </label>
                <button className="primary" type="submit">
                  Envoyer
                </button>
              </form>
            </>
          ) : (
            <a className="btn primary" href="/connexion?suivant=/integrations">
              Se connecter pour essayer
            </a>
          )}
        </div>
        <div className="stack">
          <h3>Synchronisé avec le portail</h3>
          {viewer && viewer.role !== "visiteur" ? (
            <>
              <p className="muted">Une inscription faite ici est écrite dans le même registre que le formulaire de l'événement, avec la source WhatsApp.</p>
              {signups.length === 0 ? <p className="empty-state">Aucune inscription WhatsApp pour le moment. Envoyez 2, puis un numéro, puis un prénom.</p> : null}
              <ul className="sync-list">
                {signups.map((signup) => (
                  <li key={signup.id} className="card pad">
                    <a href={`/evenements/${signup.eventId}`}>
                      <strong>{signup.displayName}</strong>
                      <span className="tag ok">WhatsApp</span>
                      <br />
                      <span className="muted">{signup.eventTitle}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="muted">Les prénoms inscrits par WhatsApp restent sur la fiche de l'événement, visibles par l'équipe autorisée.</p>
          )}
        </div>
        <p>
          Lien cliquable : <a href={share}>ouvrir WhatsApp avec un message prérempli</a>
        </p>
      </section>
      <section className="card pad stack">
        <h2>Notion</h2>
        <p>{notionConfigured() ? "Le jeton est présent. L'export crée des pages dans la base indiquée." : "Mode démo : l'import ajoute une communauté d'exemple, clairement marquée, sans appel réseau."}</p>
        {viewer?.role === "admin" ? (
          <>
            <form className="row" method="post" action="/api/integrations/notion">
              <input type="hidden" name="action" value="reglage" />
              <label className="grow">
                Identifiant de la base Notion
                <input name="notionDatabaseId" defaultValue={databaseId} placeholder="32 caractères" />
              </label>
              <button className="soft btn" type="submit">
                Enregistrer
              </button>
            </form>
            <div className="row">
              <form method="post" action="/api/integrations/notion">
                <input type="hidden" name="action" value="export" />
                <button className="primary" type="submit">
                  Exporter communautés et événements
                </button>
              </form>
              <form method="post" action="/api/integrations/notion">
                <input type="hidden" name="action" value="import" />
                <button className="soft btn" type="submit">
                  Importer
                </button>
              </form>
            </div>
          </>
        ) : (
          <p>L'export et l'import sont réservés à l'administration.</p>
        )}
      </section>
      <section className="card pad stack">
        <h2>Annonce sur les canaux</h2>
        <p>
          Le même texte part vers Slack{slackConfigured() ? "" : " (démo)"}, Discord{discordConfigured() ? "" : " (démo)"}, Reddit
          {redditConfigured() ? "" : " (démo)"}, X{xConfigured() ? "" : " (démo)"} et Telegram{telegramConfigured() ? "" : " (démo)"}. X reçoit une version raccourcie à 280 caractères.
        </p>
        {viewer?.role === "admin" ? (
          <form className="stack" method="post" action="/api/integrations/canaux">
            <label>
              Annonce
              <textarea name="text" defaultValue={"Hubi — Institut français du Togo\nAtelier à venir. Le détail est dans l'agenda."} />
            </label>
            <button className="primary" type="submit">
              Publier sur les canaux
            </button>
          </form>
        ) : (
          <p>La publication est réservée à l'administration. Le bouton existe aussi sur chaque événement.</p>
        )}
        <p className="muted">Agenda Google : aucune clé. Le flux public est /agenda.ics, et chaque séance a un lien « Ajouter à Google Agenda ».</p>
      </section>
      {viewer?.role === "admin" && logs.length ? (
        <section className="card pad stack">
          <h2>Journal des échanges</h2>
          {logs.map((log) => (
            <p key={log.id}>
              <strong>{log.provider}</strong> · {log.action} · {log.status}
              <br />
              <span className="muted">{log.summary}</span>
            </p>
          ))}
        </section>
      ) : null}
    </div>
  );
}

function Status({ name, blurb, ready, missing, note }: { name: string; blurb: string; ready: boolean; missing: string; note?: string }) {
  return (
    <article className="card pad status-card">
      <div className="between">
        <h3>{name}</h3>
        <span className={`badge ${ready ? "ok" : "warn"}`}>{ready ? "Connecté" : "Mode démo"}</span>
      </div>
      <p>{blurb}</p>
      {ready && missing ? <p className="muted">Clé présente. Les envois utilisent le service configuré.</p> : null}
      {!ready && missing ? <p className="muted">Clé absente : {missing}.</p> : null}
      {note ? <p className="muted">{note}</p> : null}
    </article>
  );
}
