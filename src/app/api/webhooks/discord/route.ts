import { rememberIncoming, verifyDiscordRequest, discordIncomingConfigured } from "@/lib/channels";
import { ensureReady } from "@/lib/ready";

export async function POST(request: Request) {
  if (!discordIncomingConfigured()) return Response.json({ configured: false });
  const raw = await request.text();
  const signature = request.headers.get("x-signature-ed25519") ?? "";
  const timestamp = request.headers.get("x-signature-timestamp") ?? "";
  if (!verifyDiscordRequest(raw, signature, timestamp)) return new Response("Signature refusée", { status: 401 });
  let payload: { type?: number; data?: { name?: string } };
  try {
    payload = JSON.parse(raw) as { type?: number; data?: { name?: string } };
  } catch {
    return new Response("Corps illisible", { status: 400 });
  }
  if (payload.type === 1) return Response.json({ type: 1 });
  const { db } = await ensureReady();
  await rememberIncoming(db, "discord", payload.data?.name ? `Commande ${payload.data.name}` : "Interaction reçue.");
  return Response.json({ type: 4, data: { content: "Message reçu par Hubi. L'équipe de l'Institut le verra dans le journal des échanges." } });
}
