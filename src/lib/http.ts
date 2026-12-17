import "server-only";

import { errorText, safeNext } from "./format";

export async function readFields(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  const fields: Record<string, string> = {};
  if (type.includes("application/json")) {
    const json = (await request.json().catch(() => null)) as unknown;
    if (json && typeof json === "object") {
      for (const [key, value] of Object.entries(json)) {
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
          fields[key] = String(value);
        }
      }
    }
    return fields;
  }
  const form = await request.formData();
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") fields[key] = value;
  }
  return fields;
}

export function wantsJson(request: Request) {
  const accept = request.headers.get("accept") ?? "";
  const type = request.headers.get("content-type") ?? "";
  return accept.includes("application/json") || type.includes("application/json");
}

export function finish(
  request: Request,
  result: { error?: string; redirectTo?: string; status?: number; data?: unknown; ok?: string },
) {
  if (!wantsJson(request) && result.redirectTo) {
    const target = new URL(safeNext(result.redirectTo), "http://hubi.local");
    if (result.error) target.searchParams.set("erreur", result.error);
    else if (result.ok) target.searchParams.set("ok", result.ok);
    return new Response(null, {
      status: 303,
      headers: { location: `${target.pathname}${target.search}${target.hash}` },
    });
  }
  if (result.error) {
    return Response.json(
      { error: errorText(result.error) || "Action impossible." },
      { status: result.status ?? 400, headers: { "cache-control": "private, no-store" } },
    );
  }
  return Response.json(result.data ?? { ok: true }, { headers: { "cache-control": "private, no-store" } });
}

export function checked(value: string | undefined) {
  return value === "on" || value === "true" || value === "1" || value === "oui";
}

export function integerField(value: string | undefined, fallback = 0, max = 100000) {
  const number = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(number) || number < 0) return fallback;
  return Math.min(number, max);
}
