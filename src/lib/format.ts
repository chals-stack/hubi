const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Lome",
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Lome",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const monthFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Lome",
  month: "long",
  year: "numeric",
});

export function formatDateTime(value: Date) {
  return dateTime.format(value);
}

export function formatDay(value: Date | string) {
  const date = typeof value === "string" ? new Date(`${value}T12:00:00Z`) : value;
  return dayFormat.format(date);
}

export function formatMonth(value: Date) {
  return monthFormat.format(value);
}

export function lomeParts(value: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: Number(pick("year")),
    month: Number(pick("month")),
    day: Number(pick("day")),
    hour: pick("hour"),
    minute: pick("minute"),
    key: `${pick("year")}-${pick("month")}-${pick("day")}`,
    monthKey: `${pick("year")}-${pick("month")}`,
  };
}

export function toDateTimeLocal(value: Date) {
  const parts = lomeParts(value);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}T${parts.hour}:${parts.minute}`;
}

export function parseLomeDateTime(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5])));
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function todayKey() {
  return lomeParts(new Date()).key;
}

export function conventionState(expiresOn: string, alertDays: number, now = new Date()) {
  const end = new Date(`${expiresOn}T23:59:59Z`).getTime();
  if (Number.isNaN(end)) return "active" as const;
  if (end < now.getTime()) return "expired" as const;
  if (end <= now.getTime() + alertDays * 86_400_000) return "expiring" as const;
  return "active" as const;
}

export function statusLabel(status: string) {
  if (status === "active") return "Active";
  if (status === "pause") return "En pause";
  if (status === "archive") return "Archivée";
  if (status === "planned") return "À venir";
  if (status === "done") return "Tenu";
  if (status === "cancelled") return "Annulé";
  if (status === "expired") return "Échue";
  if (status === "expiring") return "Échéance proche";
  return status;
}

export function clampText(value: string | undefined, max: number) {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function keepLines(value: string | undefined, max: number) {
  return (value ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function domainsFromInput(value: string | undefined) {
  const items = (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((item) => item.slice(0, 32));
  return items.length ? items : ["Général"];
}

export function slugify(value: string) {
  const base = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return base || "communaute";
}

export function safeNext(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/accueil";
  return value;
}

export function errorText(code: string | undefined) {
  switch (code) {
    case "auth":
      return "Connectez-vous pour continuer.";
    case "interdit":
      return "Cette action est réservée à un autre rôle.";
    case "champs":
      return "Vérifiez les champs. Un texte obligatoire est vide ou trop long.";
    case "complet":
      return "Cet événement a déjà 300 inscriptions.";
    case "consent":
      return "Le consentement explicite est nécessaire pour enregistrer ces données.";
    case "dates":
      return "La date de fin doit être après la date de début.";
    case "introuvable":
      return "Cette fiche n'existe pas, ou vous n'y avez pas accès.";
    case "ia":
      return "Le texte n'a pas pu être préparé. Réessayez dans un instant.";
    case "sync":
      return "Une partie des éléments hors ligne n'a pas pu être envoyée.";
    case "service":
      return "Le service n'a pas répondu. Le journal des échanges garde le détail.";
    case "horaires":
      return "Ce créneau est hors des horaires publiés pour cet espace. L'accueil et la médiathèque sont ouverts du mardi au samedi. Le lundi est fermé, et le dimanche ne figure pas dans les programmes 2026.";
    default:
      return "";
  }
}

export function okText(code: string | undefined) {
  switch (code) {
    case "communaute":
      return "La communauté est enregistrée.";
    case "fiche":
      return "La fiche est à jour.";
    case "referent":
      return "Le référent est ajouté, avec son consentement.";
    case "evenement":
      return "L'événement est dans l'agenda.";
    case "suivi":
      return "Le suivi est enregistré.";
    case "inscrit":
      return "Inscription confirmée. Le prénom est dans la liste.";
    case "compte-rendu":
      return "Le compte rendu est prêt.";
    case "convention":
      return "La convention est dans le registre.";
    case "convention-maj":
      return "La convention est à jour.";
    case "recit":
      return "Le récit du rapport est prêt.";
    case "notion-import-demo":
      return "Mode démo : la fiche d'exemple est dans l'annuaire. Aucun appel Notion.";
    case "notion-import":
      return "L'import Notion est terminé.";
    case "notion-export-demo":
      return "Mode démo : les fiches sont préparées dans Hubi. Rien n'est parti vers Notion.";
    case "notion-export":
      return "L'export Notion est terminé.";
    case "notion-reglage":
      return "L'identifiant de la base Notion est enregistré.";
    case "annonce":
      return "L'annonce est notée. En mode démo, aucun message n'est publié hors de Hubi.";
    case "courriel":
      return "L'e-mail est parti. L'envoi est noté dans le journal.";
    case "courriel-demo":
      return "Mode démo : le message est enregistré dans Hubi. Aucun e-mail n'est parti.";
    default:
      return "";
  }
}

export function sourceLabel(source: string) {
  if (source === "whatsapp") return "WhatsApp";
  if (source === "hubi") return "Portail";
  return source;
}
