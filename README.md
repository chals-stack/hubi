# Hubi

Hubi est le portail des communautés tech accompagnées par l'Institut français du Togo. Il remplace les tableaux épars et les conventions papier par un registre unique : communautés, événements, présences, comptes rendus et échéances.

Le nom vient de l'idée d'un hub : ce qui est prévu dans Hubi se retrouve dans l'agenda, et le canal WhatsApp permet de consulter, s'inscrire ou envoyer un court compte rendu sans être à l'aise avec un nouvel outil.

Les communautés et les séances livrées avec l'application reprennent des informations publiques de l'Institut français du Togo et des communautés tech du Togo. Les comptes de connexion restent des comptes de démonstration. Les présences ne sont pas inventées.

## Fonctions

- Registre des communautés : fiche, domaines, statut, référents avec un minimum de données et une case de consentement.
- Agenda : calendrier, filtres, historique par communauté, inscriptions par prénom, présences et jeunes rejoints.
- Comptes rendus structurés à partir de notes, et récit du rapport d'activité à partir des chiffres. Avec une clé AI Gateway, la rédaction passe par le Vercel AI SDK. Sinon, un mode démo local produit un texte clair sans inventer de totaux.
- Registre des conventions, visible uniquement par le rôle Admin Institut : dates, échéances, alerte, document.
- Tableau d'impact et export PDF, plus une page imprimable.
- Intégrations : Notion, Slack, WhatsApp, Discord, Reddit, X et Telegram. Sans clé, chaque canal affiche « Mode démo » et l'annonce reste dans Hubi. L'agenda public se partage aussi en flux `.ics` et vers Google Agenda, sans clé.
- Rôles : Admin Institut, Responsable communauté (sa communauté seulement), Visiteur public (annuaire et agenda).
- Journal des actions sensibles pour l'admin.
- PWA : installation, service worker, agenda mis en cache, file d'attente hors ligne pour un événement préparé sans réseau.
- Interface en français, mobile d'abord, contrastes renforcés, cibles tactiles larges.

## Comptes d'essai

Les trois comptes sont créés au premier démarrage. Leurs mots de passe sont générés puis affichés sur la page `/connexion`. Ils ne sont pas écrits dans le code.

| Rôle | Adresse | Ce que la personne voit |
| --- | --- | --- |
| Admin Institut | admin@hubi.tg | Tout, y compris conventions et journal |
| Responsable communauté | responsable@hubi.tg | Les Pros De La Tech, pas les conventions |
| Visiteur public | visiteur@hubi.tg | Annuaire et agenda, sans coordonnées |

L'agenda et l'annuaire sont aussi consultables sans compte. Créer une séance ou s'inscrire demande une connexion.

## Architecture

Next.js (App Router), TypeScript, Drizzle, Better Auth. Les pages lisent Postgres. Les mutations passent par des routes `/api` contrôlées par le rôle.

Sans `DATABASE_URL`, l'application démarre sur PGlite (fichier `.pglite` en développement) pour une démo sans installation. Avec `DATABASE_URL`, elle utilise Postgres (Neon, ou la base fournie lors d'une publication). Les migrations SQL sont dans `migrations/`. Le script `scripts/migrate.mjs` les applique à la fin du build.

Le secret de session est créé au premier démarrage et rangé dans la table `app_secrets`, sauf si `BETTER_AUTH_SECRET` est défini.

## Variables d'environnement

Voir `.env.example`.

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Postgres. Absente : PGlite local. |
| `BETTER_AUTH_SECRET` | Facultatif. Sinon généré et stocké. |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway. Absente : rédaction locale. |
| `AI_GATEWAY_MODEL` | Modèle `fournisseur/modèle`. Défaut : `google/gemini-3.5-flash-lite`. |
| `RESEND_API_KEY` | Envoi d'e-mail via Resend. Absente, et sans SMTP : mode démo. |
| `EMAIL_FROM` | Expéditeur. Requis pour un envoi réel. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Alternative SMTP. Port 465 : TLS direct. |
| `NOTION_TOKEN` | Jeton d'intégration Notion. |
| `NOTION_DATABASE_ID` | Base Notion. Peut aussi être saisi dans Intégrations. |
| `SLACK_WEBHOOK_URL` | Webhook entrant Slack. |
| `DISCORD_WEBHOOK_URL` | Webhook d'un salon Discord. |
| `DISCORD_PUBLIC_KEY` | Clé publique de l'application, pour les interactions entrantes. |
| `REDDIT_CLIENT_ID` | Identifiant de l'application script Reddit. |
| `REDDIT_CLIENT_SECRET` | Secret de l'application Reddit. |
| `REDDIT_USERNAME` | Compte qui publie. |
| `REDDIT_PASSWORD` | Mot de passe de ce compte. |
| `REDDIT_SUBREDDIT` | Subreddit cible, sans `r/`. |
| `X_API_KEY` | Clé API X (consumer key). |
| `X_API_SECRET` | Secret de la clé API X. |
| `X_ACCESS_TOKEN` | Jeton d'accès du compte qui publie. |
| `X_ACCESS_TOKEN_SECRET` | Secret du jeton d'accès. |
| `TELEGRAM_BOT_TOKEN` | Jeton du bot Telegram. |
| `TELEGRAM_CHAT_ID` | Identifiant du salon ou du groupe qui reçoit les annonces. |
| `TELEGRAM_WEBHOOK_SECRET` | Secret que Telegram renvoie avec chaque message entrant. |
| `WHATSAPP_TOKEN` | Jeton WhatsApp Cloud API. |
| `WHATSAPP_PHONE_NUMBER_ID` | Identifiant du numéro WhatsApp. |
| `WHATSAPP_APP_SECRET` | Secret d'application, pour vérifier la signature du webhook. |
| `WHATSAPP_VERIFY_TOKEN` | Jeton que Meta renvoie lors de la vérification du webhook. |
| `WHATSAPP_DISPLAY_NUMBER` | Numéro public pour les liens `wa.me`, en chiffres. |
| `HUBI_PUBLIC_URL` | Adresse du site pour la miniature de partage. Défaut : `https://hubi-ift.vercel.app`. |

Aucune de ces clés n'est nécessaire pour faire la démonstration.

## Déploiement Vercel + Neon

1. Créer une base Neon et copier son `DATABASE_URL` (connexion directe de préférence pour les migrations, ou définir aussi `DATABASE_URL_UNPOOLED`).
2. Créer un projet Vercel à partir de ce dépôt. Framework : Next.js. La commande de build est déjà `next build && node scripts/migrate.mjs`.
3. Renseigner les variables utiles dans les réglages du projet. Ne pas commiter de fichier `.env`.
4. Déployer. Au premier lancement, les comptes de démonstration apparaissent sur `/connexion`.
5. Pour WhatsApp, l'URL du webhook est `https://<domaine>/api/webhooks/whatsapp`. Le jeton de vérification est la valeur de `WHATSAPP_VERIFY_TOKEN`.
6. Pour Notion, créer une intégration interne, la partager avec une base qui possède une propriété titre, puis coller l'identifiant de la base dans Intégrations.

## Développement local

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:3000`. Le premier affichage de la connexion crée la base locale et les comptes.

```bash
npm run build
npm run typecheck
```

## Documents

- Guide admin : `docs/guide-admin.md`
- Trame de démo (3 à 5 minutes) : `docs/demo.md`
