import { HubiMascot } from "./mascot";
import { Nav } from "./nav";
import { roleLabel, type Viewer } from "@/lib/types";
import { errorText } from "@/lib/format";

export function Shell({ viewer, children }: { viewer: Viewer | null; children: React.ReactNode }) {
  const base = [
    { href: "/accueil", label: "Accueil" },
    { href: "/agenda", label: "Agenda" },
    { href: "/communautes", label: "Communautés" },
  ];
  const side = [
    ...base,
    ...(viewer ? [{ href: "/impact", label: "Impact" }] : []),
    { href: "/integrations", label: "Intégrations" },
    ...(viewer?.role === "admin"
      ? [
          { href: "/conventions", label: "Conventions" },
          { href: "/journal", label: "Journal" },
        ]
      : []),
  ];
  const planifier = viewer && viewer.role !== "visiteur";
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/accueil">
          <HubiMascot size={40} />
          <span>hubi</span>
        </a>
        <Nav items={side} variant="top" />
        <div className="top-actions">
          <p className="who">{viewer ? `${viewer.name} · ${roleLabel(viewer.role)}` : "Consultation publique"}</p>
          {viewer ? (
            <a className="btn ghost" href="/compte">
              Compte
            </a>
          ) : (
            <a className="btn ghost" href="/connexion">
              Se connecter
            </a>
          )}
          <a className="btn primary" href={planifier ? "/evenements/nouveau" : "/agenda"}>
            {planifier ? "Planifier" : "Voir l'agenda"}
          </a>
        </div>
      </header>
      <div className="frame">
        <div className="content">{children}</div>
      </div>
      <Nav items={[...base, { href: "/plus", label: "Plus" }]} variant="bottom" />
    </div>
  );
}

export function Notice({ code }: { code?: string }) {
  const text = errorText(code);
  if (!text) return null;
  return (
    <p className="notice" role="alert">
      {text}
    </p>
  );
}

export function Badge({ value }: { value: string }) {
  const kind = value === "active" || value === "done" ? "ok" : value === "pause" || value === "expiring" || value === "planned" ? "warn" : value === "expired" || value === "cancelled" ? "bad" : "neutral";
  const label =
    value === "active"
      ? "Active"
      : value === "pause"
        ? "En pause"
        : value === "archive"
          ? "Archivée"
          : value === "planned"
            ? "À venir"
            : value === "done"
              ? "Tenu"
              : value === "cancelled"
                ? "Annulé"
                : value === "expired"
                  ? "Échue"
                  : value === "expiring"
                    ? "Échéance proche"
                    : value;
  return <span className={`badge ${kind}`}>{label}</span>;
}
