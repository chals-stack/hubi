import { buildIcs } from "@/lib/calendar";
import { listEvents } from "@/lib/queries";
import { ensureReady } from "@/lib/ready";

export async function GET() {
  const { db } = await ensureReady();
  const rows = await listEvents(db, { publicOnly: true });
  const body = buildIcs(
    rows.map((row) => ({
      id: row.event.id,
      title: row.event.title,
      startsAt: row.event.startsAt,
      endsAt: row.event.endsAt,
      location: row.event.location,
      summary: `${row.communityName}. ${row.event.summary}`,
    })),
  );
  return new Response(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'inline; filename="hubi.ics"',
      "cache-control": "public, max-age=300",
    },
  });
}
