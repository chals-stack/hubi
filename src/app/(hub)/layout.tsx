import { Shell } from "@/components/chrome";
import { readViewer } from "@/lib/session";

export default async function HubLayout({ children }: { children: React.ReactNode }) {
  const viewer = await readViewer();
  return (
    <Shell viewer={viewer}>
      <main id="contenu">{children}</main>
    </Shell>
  );
}
