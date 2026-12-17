"use client";

import { useState } from "react";
import { MAIL_TEMPLATES, mailDraft, type MailEvent, type MailTemplateId } from "@/lib/mail-templates";

export function MailDraft({
  eventId,
  semaine,
  event,
}: {
  eventId: string;
  semaine: string;
  event: MailEvent;
}) {
  const [kind, setKind] = useState<MailTemplateId>("invitation");
  const initial = mailDraft("invitation", event);
  const [to, setTo] = useState(initial.to);
  const [subject, setSubject] = useState(initial.subject);
  const [body, setBody] = useState(initial.body);

  function pick(next: MailTemplateId) {
    const draft = mailDraft(next, event);
    setKind(next);
    setTo(draft.to);
    setSubject(draft.subject);
    setBody(draft.body);
  }

  return (
    <form className="stack" method="post" action="/api/integrations/email">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="template" value={kind} />
      <input type="hidden" name="semaine" value={semaine} />
      <div className="chips" aria-label="Modèles">
        {MAIL_TEMPLATES.map((item) => (
          <button key={item.id} type="button" className={kind === item.id ? "chip is-on" : "chip"} aria-pressed={kind === item.id} onClick={() => pick(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <label>
        Destinataire
        <input name="to" type="email" required maxLength={120} value={to} onChange={(event) => setTo(event.target.value)} />
      </label>
      <label>
        Objet
        <input name="subject" required maxLength={140} value={subject} onChange={(event) => setSubject(event.target.value)} />
      </label>
      <label>
        Message
        <textarea name="body" required maxLength={4000} value={body} onChange={(event) => setBody(event.target.value)} />
      </label>
      <button className="primary" type="submit">
        Confirmer l'envoi
      </button>
    </form>
  );
}
