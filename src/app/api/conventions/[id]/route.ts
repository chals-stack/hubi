import { finish, readFields } from "@/lib/http";
import { updateConvention } from "@/lib/mutate";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await readViewer();
  const { id } = await context.params;
  if (!viewer) return finish(request, { error: "auth", status: 401, redirectTo: "/connexion" });
  const { db } = await ensureReady();
  return finish(request, await updateConvention(db, viewer, id, await readFields(request)));
}
