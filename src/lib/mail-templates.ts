import { IFT_ACCUEIL_EMAIL, IFT_MEDIATHEQUE_EMAIL, spaceFromLocation } from "./hours";

export const MAIL_TEMPLATES = [
  { id: "invitation", label: "Invitation communauté" },
  { id: "rappel", label: "Rappel J-1" },
  { id: "salle", label: "Confirmation de salle IFT" },
  { id: "compte-rendu", label: "Compte rendu" },
] as const;

export type MailTemplateId = (typeof MAIL_TEMPLATES)[number]["id"];

export type MailEvent = {
  title: string;
  when: string;
  location: string;
  community: string;
  summary: string;
};

export function isMailTemplate(value: string | undefined): value is MailTemplateId {
  return MAIL_TEMPLATES.some((item) => item.id === value);
}

export function defaultRecipient(location: string) {
  const space = spaceFromLocation(location);
  if (space === "mediatheque") return IFT_MEDIATHEQUE_EMAIL;
  return IFT_ACCUEIL_EMAIL;
}

export function mailDraft(template: MailTemplateId, event: MailEvent) {
  const to = defaultRecipient(event.location);
  const place = `${event.location}. Accueil : mardi–samedi 8h–13h et 14h30–17h. Médiathèque : mar., mer., ven., sam. 9h–18h, jeudi 10h30–18h.`;
  if (template === "rappel") {
    return {
      to,
      subject: `Rappel — ${event.title}`,
      body: `Bonjour,\n\nRappel pour demain : ${event.title} (${event.community}).\n${event.when}\n${place}\n\n${event.summary}\n\nHubi — Institut français du Togo`,
    };
  }
  if (template === "salle") {
    return {
      to,
      subject: `Confirmation de salle — ${event.title}`,
      body: `Bonjour,\n\nMerci de confirmer la salle pour : ${event.title}.\n${event.when}\nLieu demandé : ${event.location}.\nCommunauté : ${event.community}.\n\n${place}\n\nHubi — Institut français du Togo`,
    };
  }
  if (template === "compte-rendu") {
    return {
      to,
      subject: `Compte rendu — ${event.title}`,
      body: `Bonjour,\n\nCompte rendu court de : ${event.title} (${event.community}).\n${event.when}\n${event.location}\n\n${event.summary}\n\nLes présences chiffrées ne sont indiquées ici que si elles ont été saisies dans Hubi.\n\nHubi — Institut français du Togo`,
    };
  }
  return {
    to,
    subject: `Invitation — ${event.title}`,
    body: `Bonjour,\n\nVous êtes invité·e : ${event.title}, avec ${event.community}.\n${event.when}\n${place}\n\n${event.summary}\n\nHubi — Institut français du Togo`,
  };
}
