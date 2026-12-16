import { Notice } from "@/components/chrome";
import { ChatThread } from "@/components/offline";
import { aiConfigured } from "@/lib/ai";
import { calendarConfigured, discordConfigured, redditConfigured, telegramConfigured, xConfigured } from "@/lib/channels";
import { notionConfigured, setting, slackConfigured } from "@/lib/integrations";
import { listIntegrationEvents, listWhatsappMessages, upcomingPublic } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";
import { DEMO_WHATSAPP_PHONE, shareLink, whatsappConfigured } from "@/lib/whatsapp";

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const query = await searchParams;
  const viewer = await readViewer();
  const { db } = await ensureReady();
  const messages = (await listWhatsappMessages(db, DEMO_WHATSAPP_PHONE)).slice(-12);
  const logs = viewer?.role === "admin" ? await listIntegrationEvents(db) : [];
  const databaseId = await setting(db, "notion_database_id");
  const nextEvent = (await upcomingPublic(db, 1))[0];
  const share = nextEvent ? shareLink(`Bonjour Hubi, je regarde : ${nextEvent.event.title}`) : shareLink("Bonjour Hubi");
  return (
    <div className="stack">
      <Notice code={query.erreur} />
      <header>
        <p className="kicker">Intégrations</p>
        <h1>Un hub, pas un outil de plus</h1>
        <p className="lead">Notion, Slack, WhatsApp, Discord, Reddit, X et Telegram se branchent ici. Sans clé, chaque canal reste en mode démo : l'annonce est notée, rien n'est publié.</p>
      </header>
      <section className="grid-cards two">
        <Status name="Notion" ready={notionConfigured()} missing="NOTION_TOKEN" />
        <Status name="Slack" ready={slackConfigured()} missing="SLACK_WEBHOOK_URL" />
        <Status name="WhatsApp" ready={whatsappConfigured()} missing="WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID et WHATSAPP_APP_SECRET" />
        <Status name="Discord" ready={discordConfigured()} missing="DISCORD_WEBHOOK_URL" />
        <Status name="Reddit" ready={redditConfigured()} missing="REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, REDDIT_USERNAME, REDDIT_PASSWORD et REDDIT_SUBREDDIT" />
        <Status name="X" ready={xConfigured()} missing="X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN et X_ACCESS_TOKEN_SECRET" />
        <Status name="Telegram" ready={telegramConfigured()} missing="TELEGRAM_BOT_TOKEN et TELEGRAM_CHAT_ID" />
        <Status name="Agenda" ready={calendarConfigured()} missing="" note="Flux public /agenda.ics, sans clé." />
        <Status name="Rédaction" ready={aiConfigured()} missing="AI_GATEWAY_API_KEY" />
      </section>
      <section className="card pad stack">
        <h2>WhatsApp</h2>
        <p>Le menu conversationnel est le même que celui du webhook Cloud API. Ici, il tourne avec le numéro de démonstration {DEMO_WHATSAPP_PHONE}, sans envoyer de message réel.</p>
        <ChatThread>
          {messages.length === 0 ? <p className="muted">Envoyez 1, 2, 3 ou 4, ou « bonjour ».</p> : null}
          {messages.map((message) => (
            <p key={message.id} className={`bubble ${message.direction}`}>
              {message.body}
            </p>
          ))}
        </ChatThread>
        {viewer ? (
          <>
            <div className="row">
              {["bonjour", "1", "2", "3", "4", "0"].map((choice) => (
                <form key={choice} method="post" action="/api/integrations/whatsapp">
                  <input type="hidden" name="text" value={choice} />
                  <button className="soft btn" type="submit">
                    {choice}
                  </button>
                </form>
              ))}
            </div>
            <form className="row" method="post" action="/api/integrations/whatsapp">
              <label className="grow">
                Message
                <input name="text" maxLength={1000} required />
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

function Status({ name, ready, missing, note }: { name: string; ready: boolean; missing: string; note?: string }) {
  return (
    <article className="card pad">
      <h2>{name}</h2>
      <p className={`badge ${ready ? "ok" : "warn"}`}>{ready ? "Connecté" : "Mode démo"}</p>
      {ready || !missing ? null : <p className="muted">Non configuré : {missing}.</p>}
      {note ? <p className="muted">{note}</p> : null}
    </article>
  );
}
