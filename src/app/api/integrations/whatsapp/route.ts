import { finish, readFields } from "@/lib/http";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";
import { DEMO_WHATSAPP_PHONE, handleWhatsAppText } from "@/lib/whatsapp";

export async function POST(request: Request) {
  const viewer = await readViewer();
  if (!viewer) return finish(request, { error: "auth", status: 401, redirectTo: "/connexion?suivant=/integrations" });
  const fields = await readFields(request);
  const text = (fields.text ?? "").trim();
  if (!text) return finish(request, { error: "champs", redirectTo: "/integrations#whatsapp" });
  const { db } = await ensureReady();
  const reply = await handleWhatsAppText(db, DEMO_WHATSAPP_PHONE, text);
  return finish(request, { redirectTo: "/integrations#whatsapp", data: { reply } });
}
