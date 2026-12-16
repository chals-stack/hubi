import { rememberIncoming, telegramIncomingConfigured, telegramSecretOk } from "@/lib/channels";
import { ensureReady } from "@/lib/ready";

export async function POST(request: Request) {
  if (!telegramIncomingConfigured()) return Response.json({ configured: false });
  if (!telegramSecretOk(request.headers.get("x-telegram-bot-api-secret-token"))) {
    return new Response("Signature refusée", { status: 401 });
  }
  let payload: { message?: { text?: string }; channel_post?: { text?: string } };
  try {
    payload = (await request.json()) as { message?: { text?: string }; channel_post?: { text?: string } };
  } catch {
    return new Response("Corps illisible", { status: 400 });
  }
  const text = payload.message?.text || payload.channel_post?.text || "";
  if (text) {
    const { db } = await ensureReady();
    await rememberIncoming(db, "telegram", text);
  }
  return Response.json({ ok: true });
}
