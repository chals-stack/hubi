# Guide rapide — administration de l'Institut

Hubi sert à tenir le registre des communautés, l'historique des séances et les conventions. Ce guide suit l'ordre d'une prise en main, pas l'ordre des menus.

## 1. Entrer

Ouvrez `/connexion`. Trois comptes sont affichés, avec leur mot de passe. Choisissez **Ama Mensah**, Admin Institut, puis « Se connecter ».

Le mot de passe est créé au premier démarrage et n'existe que dans la base. S'il a été régénéré, la page de connexion montre toujours la valeur en cours.

## 2. Lire le tableau

L'accueil donne quatre chiffres : séances tenues, participations, jeunes rejoints, communautés actives. En dessous, les conventions dont l'échéance est proche ou dépassée. Ce bloc n'existe que pour l'admin.

## 3. Tenir une communauté

Dans **Communautés**, ouvrez une fiche.

- Le statut peut être Active, En pause ou Archivée. Seul l'admin le change.
- Les domaines se saisissent séparés par des virgules.
- Un référent n'est enregistré que si la case de consentement est cochée. On garde le nom, la fonction, et un téléphone ou une adresse, pas les deux obligatoirement.
- L'historique liste les séances de cette communauté.

Pour une nouvelle communauté : **Ajouter**, sur la liste. Réservé à l'admin.

## 4. Préparer une séance

Dans **Agenda**, **Planifier**.

Renseignez le titre, un résumé court, le lieu, le début et la fin. L'heure est celle de Lomé.

Après la séance, ouvrez la fiche :

1. Passez le statut à **Tenu**.
2. Indiquez le nombre de personnes et, parmi elles, le nombre de jeunes. Ce sont ces totaux qui alimentent le rapport. On ne demande pas la liste nominative complète.
3. Les prénoms affichés sont seulement ceux des inscriptions consenties.
4. Collez vos notes brutes, puis **Préparer**. Sans clé d'IA, Hubi structure un compte rendu local. Avec `AI_GATEWAY_API_KEY`, le même bouton appelle le modèle. Relisez toujours le texte avant de le considérer comme le compte rendu officiel : enregistrez le suivi si vous corrigez les chiffres.

## 5. Conventions

Le menu **Conventions** n'apparaît que pour l'admin. Un responsable de communauté qui tape l'adresse voit un écran fermé, sans liste ni document.

Chaque fiche a une date d'échéance et un délai d'alerte (45 jours par défaut). Le badge indique Échéance proche ou Échue. Le texte du document est conservé dans la fiche : c'est la pièce de référence du démonstrateur, pas un scan.

## 6. Rapport

Dans **Impact**, vérifiez les barres, puis **Rédiger**. Le récit reprend les chiffres déjà saisis, il n'en crée pas.

**Télécharger le PDF** produit le fichier. **Version imprimable** sert si l'on préfère l'impression du navigateur.

## 7. Intégrations

La page **Intégrations** indique Connecté ou Mode démo. **Publier sur les canaux** envoie la même annonce à Slack, Discord, Reddit, X et Telegram. Sans les clés d'un canal, ce canal est seulement journalisé. Le détail de chaque clé, la page officielle et l'URL à enregistrer sont dans la section suivante.

- **WhatsApp** : le fil de démonstration répond au menu (1 événements, 2 inscription, 3 rappel, 4 compte rendu). Une inscription faite ici apparaît sur la fiche de l'événement, avec la source `whatsapp`. Le webhook réel est `/api/webhooks/whatsapp`.
- **Notion** : enregistrez l'identifiant de la base, puis exportez ou importez. En mode démo, l'import ajoute une fois la fiche « Cercle des makers de Lomé », marquée comme exemple.
- **Agenda** : `/agenda.ics` est public. Chaque séance a aussi un lien vers Google Agenda. Aucune clé.

## 7 bis. Où créer les clés

Domaine de production : `https://hubi-ift.vercel.app`. Les valeurs se posent dans les variables d'environnement, jamais dans le code.

### Notion

- `NOTION_TOKEN` — [Mes intégrations Notion](https://www.notion.so/my-integrations). Nouvelle intégration interne, copier le secret. Pas d'URL de redirection : Hubi utilise ce jeton directement.
- `NOTION_DATABASE_ID` — ouvrir la base, l'identifiant est dans l'adresse (`notion.so/…/<id>?v=…`). Partager la base avec l'intégration. On peut aussi le coller dans Intégrations.

### Slack

- `SLACK_WEBHOOK_URL` — [Créer une application Slack](https://api.slack.com/apps), puis Incoming Webhooks, activer, « Add New Webhook to Workspace ». Pas de callback.

### WhatsApp

- Créer l'application sur [Meta for Developers](https://developers.facebook.com/apps), ajouter le produit WhatsApp.
- `WHATSAPP_TOKEN` et `WHATSAPP_PHONE_NUMBER_ID` — WhatsApp, API Setup.
- `WHATSAPP_APP_SECRET` — Settings, Basic, App secret.
- `WHATSAPP_VERIFY_TOKEN` — une chaîne choisie ici, la même des deux côtés.
- `WHATSAPP_DISPLAY_NUMBER` — le numéro public, en chiffres, pour les liens `wa.me`.
- Webhook à enregistrer dans WhatsApp, Configuration : `https://hubi-ift.vercel.app/api/webhooks/whatsapp`. Champ verify token = `WHATSAPP_VERIFY_TOKEN`. S'abonner au champ `messages`.

### Discord

- `DISCORD_WEBHOOK_URL` — dans le salon, Paramètres du salon, Intégrations, Webhooks, Nouveau webhook, copier l'URL. Elle doit commencer par `https://discord.com/api/webhooks/`.
- `DISCORD_PUBLIC_KEY` — [Applications Discord](https://discord.com/developers/applications), General Information, Public Key.
- Interactions Endpoint URL : `https://hubi-ift.vercel.app/api/webhooks/discord`. Discord envoie une vérification ; Hubi répond seulement si la clé publique est posée.

### Reddit

- [Applications Reddit](https://www.reddit.com/prefs/apps), « create another app », type **script**. L'URL de redirection demandée par Reddit peut être `http://localhost:8080` : Hubi ne s'en sert pas, le jeton est demandé avec le mot de passe du compte.
- `REDDIT_CLIENT_ID` — la chaîne sous le nom de l'application.
- `REDDIT_CLIENT_SECRET` — le secret.
- `REDDIT_USERNAME` et `REDDIT_PASSWORD` — le compte qui publie.
- `REDDIT_SUBREDDIT` — le nom, sans `r/`. Ce compte doit avoir le droit d'y poster. Pas de webhook entrant : Reddit n'en propose pas pour ce type d'application.

### X

- [Portail développeur X](https://developer.x.com/en/portal/dashboard). Créer un projet et une app, permissions Read and Write, puis Keys and tokens.
- `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_TOKEN_SECRET`.
- Générer le jeton d'accès dans le portail. Hubi ne fait pas la danse OAuth dans le navigateur. Si le portail demande une callback, `https://hubi-ift.vercel.app/` suffit. Pas de flux entrant sur l'offre courante.

### Telegram

- `TELEGRAM_BOT_TOKEN` — ouvrir [BotFather](https://t.me/BotFather), commande `/newbot`, copier le jeton.
- `TELEGRAM_CHAT_ID` — écrire au bot, puis ouvrir `https://api.telegram.org/bot<jeton>/getUpdates` et relever `chat.id`. Pour un groupe, ajouter le bot au groupe d'abord.
- `TELEGRAM_WEBHOOK_SECRET` — une longue chaîne choisie ici.
- Enregistrer le webhook (une fois les variables posées) :
  `https://api.telegram.org/bot<jeton>/setWebhook?url=https://hubi-ift.vercel.app/api/webhooks/telegram&secret_token=<TELEGRAM_WEBHOOK_SECRET>`

### Agenda et rédaction

- Google Agenda et `/agenda.ics` : aucune variable.
- `AI_GATEWAY_API_KEY` — [Vercel AI Gateway](https://vercel.com/docs/ai-gateway). Sans elle, les textes restent en mode démo.
- `HUBI_PUBLIC_URL` — `https://hubi-ift.vercel.app`, pour les liens absolus de la miniature et de l'agenda.

## 8. Journal

**Journal** liste les connexions, les consultations de conventions, les exports et les échanges d'intégration. Il ne recopie pas les numéros de téléphone.

## 9. Hors ligne

Ouvrez l'agenda une fois avec le réseau. Ensuite, sans réseau, la copie publique de l'agenda et de l'annuaire reste lisible. Les pages de compte ne sont pas mises en cache. Sur **Planifier**, un événement saisi hors ligne est gardé sur l'appareil et part au retour de la connexion, si la session est encore ouverte.

## 10. Ce qu'il ne faut pas faire

- Ne pas décocher le consentement pour « aller plus vite » : le formulaire refuse l'enregistrement.
- Ne pas mettre une vraie liste de présences nominative dans les notes. Le total suffit.
- Ne pas partager le compte admin comme un compte commun de lecture. Le visiteur suffit pour montrer l'annuaire.
