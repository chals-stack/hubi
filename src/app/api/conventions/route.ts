import { finish, readFields } from "@/lib/http";
import { createConvention } from "@/lib/mutate";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export async function POST(request: Request) {
  const viewer = await readViewer();
  if (!viewer) return finish(request, { error: "auth", status: 401, redirectTo: "/connexion?suivant=/conventions" });
  const { db } = await ensureReady();
  return finish(request, await createConvention(db, viewer, await readFields(request)));
}
