import { createHmac, timingSafeEqual } from "node:crypto";
import { ensureReady } from "@/lib/ready";
import { handleWhatsAppText, sendWhatsApp } from "@/lib/whatsapp";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge") ?? "";
  const expected = process.env.WHATSAPP_VERIFY_TOKEN?.trim();
  if (!expected) {
    return Response.json({
      configured: false,
      message: "Webhook WhatsApp non configuré. Utilisez la simulation dans Intégrations.",
    });
  }
  if (mode === "subscribe" && token === expected && challenge) return new Response(challenge, { status: 200 });
  return new Response("Vérification refusée", { status: 403 });
}

export async function POST(request: Request) {
  const secret = process.env.WHATSAPP_APP_SECRET?.trim();
  const token = process.env.WHATSAPP_TOKEN?.trim();
  if (!secret || !token) return Response.json({ configured: false });
  const raw = await request.text();
  const signature = request.headers.get("x-hub-signature-256") ?? "";
  const digest = `sha256=${createHmac("sha256", secret).update(raw).digest("hex")}`;
  const left = Buffer.from(signature);
  const right = Buffer.from(digest);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return new Response("Signature refusée", { status: 401 });
  }
  let payload: {
    entry?: { changes?: { value?: { messages?: { from?: string; type?: string; text?: { body?: string } }[] } }[] }[];
  };
  try {
    payload = JSON.parse(raw) as {
      entry?: { changes?: { value?: { messages?: { from?: string; type?: string; text?: { body?: string } }[] } }[] }[];
    };
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const { db } = await ensureReady();
  let handled = 0;
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) {
        if (handled >= 5) break;
        if (message.type !== "text" || !message.from || !message.text?.body) continue;
        const reply = await handleWhatsAppText(db, message.from, message.text.body);
        await sendWhatsApp(message.from, reply);
        handled += 1;
      }
    }
  }
  return Response.json({ ok: true, handled });
}
