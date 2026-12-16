import { finish, readFields } from "@/lib/http";
import { runNotion, saveNotionDatabase } from "@/lib/mutate";
import { ensureReady } from "@/lib/ready";
import { readViewer } from "@/lib/session";

export async function POST(request: Request) {
  const viewer = await readViewer();
  if (!viewer) return finish(request, { error: "auth", status: 401, redirectTo: "/connexion?suivant=/integrations" });
  const fields = await readFields(request);
  const { db } = await ensureReady();
  if (fields.action === "reglage") return finish(request, await saveNotionDatabase(db, viewer, fields));
  return finish(request, await runNotion(db, viewer, fields.action === "import" ? "import" : "export"));
}
