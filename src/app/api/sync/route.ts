import { finish } from "@/lib/http";
import { applyOffline } from "@/lib/mutate";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export async function POST(request: Request) {
  const viewer = await readViewer();
  if (!viewer) return finish(request, { error: "auth", status: 401 });
  const body = (await request.json().catch(() => null)) as { items?: unknown } | null;
  const items = Array.isArray(body?.items) ? body.items.slice(0, 20) : [];
  const { db } = await ensureReady();
  const results = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const fields: Record<string, string> = {};
    for (const [key, value] of Object.entries(record)) {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") fields[key] = String(value);
    }
    const payload = record.payload;
    if (payload && typeof payload === "object") {
      for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") fields[key] = String(value);
      }
    }
    if (typeof record.op === "string") fields.op = record.op;
    results.push(await applyOffline(db, viewer, fields));
  }
  const failed = results.some((result) => result.error);
  return finish(request, { error: failed ? "sync" : undefined, data: { results }, redirectTo: "/agenda" });
}
