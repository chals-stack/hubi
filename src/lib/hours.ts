export type SpaceId =
  | "accueil"
  | "mediatheque"
  | "auditorium"
  | "scene"
  | "magic"
  | "cinema"
  | "conference"
  | "jardins"
  | "medialab"
  | "institut";

export type IftSpace = {
  id: SpaceId;
  name: string;
  location: string;
  detail: string;
};

export const IFT_ADDRESS = "Avenue du Général de Gaulle, Lomé";
export const IFT_ACCUEIL_EMAIL = "accueil@institutfrancais-togo.com";
export const IFT_MEDIATHEQUE_EMAIL = "mediatheque@institutfrancais-togo.com";

export const IFT_SPACES: IftSpace[] = [
  {
    id: "accueil",
    name: "Accueil",
    location: "Accueil, Institut français du Togo",
    detail: "Mardi au samedi, 8h–13h et 14h30–17h. Fermé le lundi. Le dimanche ne figure pas dans les programmes 2026.",
  },
  {
    id: "mediatheque",
    name: "Médiathèque / Fablab",
    location: "Médiathèque / Fablab, Institut français du Togo",
    detail: "Mardi, mercredi, vendredi et samedi 9h–18h. Jeudi 10h30–18h. Fermée le lundi. Fablab, espace VR et jeux vidéo.",
  },
  {
    id: "auditorium",
    name: "Auditorium / Micro-Folie",
    location: "Auditorium / Micro-Folie, Institut français du Togo",
    detail: "Horaires de salle non publiés. La Micro-Folie est installée dans l'auditorium. Des séances ont lieu à 19h.",
  },
  {
    id: "scene",
    name: "Scène Jimi Hope",
    location: "Scène Jimi Hope, Institut français du Togo",
    detail: "Grande scène ouverte. Horaires propres non publiés. Des spectacles du festival ont lieu à 19h ou 20h.",
  },
  {
    id: "magic",
    name: "Magic Mirrors",
    location: "Magic Mirrors, Institut français du Togo",
    detail: "Chapiteau de spectacles. Horaires propres non publiés. Des séances d'Instant Togo ont lieu à 20h.",
  },
  {
    id: "cinema",
    name: "Salle de cinéma",
    location: "Salle de cinéma, Institut français du Togo",
    detail: "Salle numérique de 120 places. Horaires propres non publiés.",
  },
  {
    id: "conference",
    name: "Salle de conférence",
    location: "Salle de conférence, Institut français du Togo",
    detail: "90 places, 69 m², 1er étage du bâtiment Accueil. Horaires propres non publiés.",
  },
  {
    id: "jardins",
    name: "Jardins",
    location: "Jardins, Institut français du Togo",
    detail: "Jardins Médiathèque et Administration, 1 200 m² à l'entrée. Horaires propres non publiés.",
  },
  {
    id: "medialab",
    name: "MediaLab",
    location: "MediaLab, Institut français du Togo",
    detail: "Laboratoire polyvalent médias et numérique. Horaires propres non publiés.",
  },
  {
    id: "institut",
    name: "Institut (lieu non précisé)",
    location: "Institut français du Togo",
    detail: "Quand la salle n'est pas publiée. Journée calée sur la plage publique mardi–samedi, 8h–18h.",
  },
];

const DAY = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

export function spaceById(id: string | undefined) {
  return IFT_SPACES.find((space) => space.id === id) ?? null;
}

export function spaceFromLocation(location: string): SpaceId {
  const text = location.toLowerCase();
  if (text.includes("fablab") || text.includes("médiath") || text.includes("mediathe")) return "mediatheque";
  if (text.includes("accueil")) return "accueil";
  if (text.includes("auditorium") || text.includes("micro-folie") || text.includes("micro folie")) return "auditorium";
  if (text.includes("jimi")) return "scene";
  if (text.includes("magic")) return "magic";
  if (text.includes("cinéma") || text.includes("cinema")) return "cinema";
  if (text.includes("conférence") || text.includes("conference")) return "conference";
  if (text.includes("jardin")) return "jardins";
  if (text.includes("medialab") || text.includes("média lab") || text.includes("media lab")) return "medialab";
  return "institut";
}

export function weekdayIndex(value: Date) {
  return value.getUTCDay();
}

export function dateKeyFromDate(value: Date) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function weekdayOfKey(dateKey: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12)).getUTCDay();
}

export function dayName(index: number) {
  return DAY[index] ?? "";
}

type Window = { start: number; end: number };

function windowsFor(space: SpaceId, weekday: number): Window[] | null {
  if (weekday === 0 || weekday === 1) return null;
  if (space === "accueil") return [
    { start: 8 * 60, end: 13 * 60 },
    { start: 14 * 60 + 30, end: 17 * 60 },
  ];
  if (space === "mediatheque") {
    if (weekday === 4) return [{ start: 10 * 60 + 30, end: 18 * 60 }];
    return [{ start: 9 * 60, end: 18 * 60 }];
  }
  if (space === "institut") return [{ start: 8 * 60, end: 18 * 60 }];
  return [{ start: 8 * 60, end: 22 * 60 }];
}

export function hoursLabel(space: SpaceId, weekday: number) {
  if (weekday === 0) return "Fermé — les programmes 2026 vont du mardi au samedi.";
  if (weekday === 1) return space === "mediatheque" ? "Fermée le lundi." : "Fermé le lundi.";
  if (space === "accueil") return "8h–13h et 14h30–17h";
  if (space === "mediatheque") return weekday === 4 ? "10h30–18h" : "9h–18h";
  if (space === "institut") return "8h–18h, salle non précisée";
  return "Horaires de salle non publiés. Le soir (19h, 20h) est hors accueil.";
}

function minutes(value: Date) {
  return value.getUTCHours() * 60 + value.getUTCMinutes();
}

export function assessSlot(space: SpaceId, start: Date, end: Date): { ok: true; evening: boolean } | { ok: false } {
  if (dateKeyFromDate(start) !== dateKeyFromDate(end)) return { ok: false };
  const windows = windowsFor(space, weekdayIndex(start));
  if (!windows) return { ok: false };
  const from = minutes(start);
  const to = minutes(end);
  if (to <= from) return { ok: false };
  const fits = windows.some((window) => from >= window.start && to <= window.end);
  if (!fits) return { ok: false };
  const evening = space !== "accueil" && space !== "mediatheque" && space !== "institut" && from >= 18 * 60;
  return { ok: true, evening };
}

export type SlotChoice = { start: string; end: string; label: string };

function stamp(dateKey: string, hour: number, minute: number) {
  return `${dateKey}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function suggestedSlots(space: SpaceId, dateKey: string): SlotChoice[] {
  const weekday = weekdayOfKey(dateKey);
  if (weekday === null || windowsFor(space, weekday) === null) return [];
  if (space === "accueil") {
    return [
      { start: stamp(dateKey, 8, 0), end: stamp(dateKey, 13, 0), label: "Matin 8h–13h" },
      { start: stamp(dateKey, 14, 30), end: stamp(dateKey, 17, 0), label: "Après-midi 14h30–17h" },
    ];
  }
  if (space === "mediatheque") {
    const open = weekday === 4 ? { h: 10, m: 30, label: "10h30" } : { h: 9, m: 0, label: "9h" };
    return [
      { start: stamp(dateKey, open.h, open.m), end: stamp(dateKey, 13, 0), label: `Matin ${open.label}–13h` },
      { start: stamp(dateKey, 14, 30), end: stamp(dateKey, 17, 30), label: "Après-midi 14h30–17h30" },
    ];
  }
  if (space === "institut") {
    return [
      { start: stamp(dateKey, 8, 0), end: stamp(dateKey, 13, 0), label: "Matin 8h–13h" },
      { start: stamp(dateKey, 14, 30), end: stamp(dateKey, 17, 0), label: "Après-midi 14h30–17h" },
      { start: stamp(dateKey, 8, 0), end: stamp(dateKey, 17, 0), label: "Journée 8h–17h" },
    ];
  }
  const evening = space === "auditorium" || space === "scene" || space === "magic" || space === "cinema";
  const slots: SlotChoice[] = [
    { start: stamp(dateKey, 9, 0), end: stamp(dateKey, 12, 0), label: "Matin 9h–12h" },
    { start: stamp(dateKey, 14, 30), end: stamp(dateKey, 17, 0), label: "Après-midi 14h30–17h" },
  ];
  if (evening) slots.push({ start: stamp(dateKey, 19, 0), end: stamp(dateKey, 20, 30), label: "Soir 19h–20h30, hors accueil" });
  return slots;
}

export function mondayKey(from: Date) {
  const weekday = weekdayIndex(from);
  const delta = weekday === 0 ? -6 : 1 - weekday;
  const monday = new Date(from.getTime());
  monday.setUTCDate(from.getUTCDate() + delta);
  return dateKeyFromDate(monday);
}

export function addDays(dateKey: string, days: number) {
  const weekday = weekdayOfKey(dateKey);
  if (weekday === null) return dateKey;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey)!;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days, 12));
  return dateKeyFromDate(date);
}
