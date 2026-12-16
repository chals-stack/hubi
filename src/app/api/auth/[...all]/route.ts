import { toNextJsHandler } from "better-auth/next-js";
import { ensureReady } from "@/lib/ready";

async function handle(request: Request) {
  const { auth } = await ensureReady();
  const handlers = toNextJsHandler(auth);
  if (request.method === "GET" || request.method === "HEAD") return handlers.GET(request);
  return handlers.POST(request);
}

export const GET = handle;
export const POST = handle;
