import "server-only";

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { impactStats } from "./queries";

type Stats = Awaited<ReturnType<typeof impactStats>>;

const DEEP = rgb(15 / 255, 109 / 255, 191 / 255);
const ACCENT = rgb(0 / 255, 147 / 255, 208 / 255);
const INK = rgb(0.07, 0.07, 0.07);
const MUTED = rgb(0.25, 0.25, 0.27);
const SOFT = rgb(0.906, 0.961, 0.988);
const WHITE = rgb(1, 1, 1);

export async function buildReportPdf(input: { title: string; narrative: string; stats: Stats; lines: string[]; includeConventions?: boolean }) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(sanitize(input.title) || "Rapport Hubi");
  pdf.setAuthor("Institut français du Togo");
  pdf.setCreator("Hubi");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const margin = 48;
  const width = 595 - margin * 2;
  let page = pdf.addPage([595, 842]);
  const pages: PDFPage[] = [page];
  let y = 748;

  const header = (target: PDFPage) => {
    target.drawRectangle({ x: 0, y: 790, width: 595, height: 52, color: DEEP });
    target.drawRectangle({ x: 0, y: 786, width: 595, height: 4, color: ACCENT });
    target.drawText("HUBI", { x: margin, y: 810, size: 12, font: bold, color: WHITE });
    target.drawText("Institut français du Togo", { x: margin + 54, y: 810, size: 11, font, color: WHITE });
  };

  const nextPage = () => {
    page = pdf.addPage([595, 842]);
    pages.push(page);
    header(page);
    y = 748;
  };

  const ensure = (need: number) => {
    if (y - need < 68) nextPage();
  };

  const write = (text: string, size: number, useBold = false, color = INK) => {
    const face: PDFFont = useBold ? bold : font;
    const words = sanitize(text).split(/\s+/).filter(Boolean);
    const rows: string[] = [];
    let line = "";
    const take = (word: string) => {
      let chunk = word;
      while (chunk.length > 1 && face.widthOfTextAtSize(chunk, size) > width) chunk = chunk.slice(0, -1);
      return chunk || word.slice(0, 1);
    };
    for (const word of words) {
      const piece = take(word);
      const next = line ? `${line} ${piece}` : piece;
      if (face.widthOfTextAtSize(next, size) > width) {
        if (line) rows.push(line);
        line = piece;
      } else line = next;
    }
    if (line) rows.push(line);
    if (!rows.length) return;
    for (const row of rows) {
      ensure(size + 8);
      page.drawText(row, { x: margin, y, size, font: face, color });
      y -= size + 5;
    }
  };

  header(page);
  write(input.title, 18, true);
  y -= 2;
  write("Les comptes de démonstration sont fictifs. Les communautés et les séances reprennent des informations publiques. Les présences ne sont chiffrées que si elles ont été saisies.", 10, false, MUTED);
  y -= 14;

  const kpis: [string, string, string][] = [
    [String(input.stats.eventsDone), "Séances", "tenues"],
    [String(input.stats.participants), "Participations", "comptées"],
    [String(input.stats.youth), "Jeunes", "rejoints"],
    [String(input.stats.activeCommunities), "Communautés", "actives"],
  ];
  ensure(86);
  const gap = 8;
  const boxW = (width - gap * 3) / 4;
  const boxTop = y;
  kpis.forEach((kpi, index) => {
    const x = margin + index * (boxW + gap);
    page.drawRectangle({ x, y: boxTop - 68, width: boxW, height: 68, color: SOFT });
    const value = sanitize(kpi[0]);
    page.drawText(value, { x: x + 10, y: boxTop - 30, size: 18, font: bold, color: DEEP });
    page.drawText(sanitize(kpi[1]), { x: x + 10, y: boxTop - 46, size: 8, font, color: MUTED });
    page.drawText(sanitize(kpi[2]), { x: x + 10, y: boxTop - 58, size: 8, font, color: MUTED });
  });
  y = boxTop - 86;

  if (input.includeConventions) {
    write(`Conventions à échéance proche : ${input.stats.expiring}. Déjà échues : ${input.stats.expired}.`, 11, true);
    y -= 8;
  }
  write("Récit", 14, true);
  y -= 2;
  write(input.narrative || "Aucun récit enregistré. Le bouton Rédiger de la page Impact le prépare à partir des chiffres du registre.", 11);
  y -= 10;
  write("Séances comptées", 14, true);
  y -= 2;
  if (!input.lines.length) write("Aucune séance marquée comme tenue.", 11, false, MUTED);
  for (const line of input.lines) write(line, 10);
  y -= 10;
  write("Hubi. Les totaux additionnent les séances marquées comme tenues. Ils servent au bilan, pas à comparer les communautés.", 9, false, MUTED);

  pages.forEach((item, index) => {
    item.drawLine({ start: { x: margin, y: 52 }, end: { x: margin + width, y: 52 }, thickness: 0.6, color: ACCENT });
    item.drawText(sanitize(`Page ${index + 1} / ${pages.length}`), { x: margin, y: 34, size: 9, font, color: MUTED });
  });

  return pdf.save();
}

function sanitize(value: string) {
  return value
    .replaceAll("œ", "oe")
    .replaceAll("Œ", "OE")
    .replaceAll("’", "'")
    .replaceAll("‘", "'")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replace(/[\u00A0\u202F\u2007\u2009]/g, " ")
    .replace(/[^\n\r\t\x20-\xFF]/g, "");
}
