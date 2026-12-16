import "server-only";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { impactStats } from "./queries";

type Stats = Awaited<ReturnType<typeof impactStats>>;

export async function buildReportPdf(input: { title: string; narrative: string; stats: Stats; lines: string[] }) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([595, 842]);
  let y = 800;
  const margin = 48;
  const width = 595 - margin * 2;

  const write = (text: string, size: number, useBold = false) => {
    const face = useBold ? bold : font;
    const words = text.split(/\s+/);
    let line = "";
    const lines: string[] = [];
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (face.widthOfTextAtSize(next, size) > width) {
        if (line) lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    for (const row of lines) {
      if (y < 64) {
        page = pdf.addPage([595, 842]);
        y = 800;
      }
      page.drawText(row, { x: margin, y, size, font: face, color: rgb(0.11, 0.1, 0.09) });
      y -= size + 6;
    }
  };

  write(sanitize(input.title), 18, true);
  y -= 6;
  write("Institut français du Togo — données de démonstration", 10);
  y -= 10;
  write(`Événements tenus : ${input.stats.eventsDone}`, 12, true);
  write(`Participations : ${input.stats.participants}`, 12);
  write(`Jeunes rejoints : ${input.stats.youth}`, 12);
  write(`Communautés actives : ${input.stats.activeCommunities}`, 12);
  y -= 8;
  write("Récit", 14, true);
  write(sanitize(input.narrative || "Aucun récit enregistré."), 11);
  y -= 8;
  write("Séances", 14, true);
  for (const line of input.lines) write(sanitize(line), 10);
  y -= 12;
  write("Hubi. Document produit pour le rapport d'activité. Les personnes citées dans le registre sont fictives.", 9);
  return pdf.save();
}

function sanitize(value: string) {
  return value
    .replaceAll("œ", "oe")
    .replaceAll("Œ", "OE")
    .replaceAll("’", "'")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replace(/[^\n\r\t\x20-\xFF]/g, "");
}
