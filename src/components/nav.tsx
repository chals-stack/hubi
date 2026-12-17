"use client";

import { usePathname } from "next/navigation";

export function Nav({ items, variant }: { items: { href: string; label: string }[]; variant: "top" | "bottom" }) {
  const path = usePathname();
  return (
    <nav className={variant === "top" ? "top-nav" : "bottom"} aria-label={variant === "bottom" ? "Navigation principale" : "Sections"}>
      {items.map((item) => {
        const inMore = ["/impact", "/integrations", "/conventions", "/journal", "/compte", "/confidentialite", "/hors-ligne", "/connexion", "/emploi-du-temps"].some(
          (href) => path === href || path.startsWith(`${href}/`),
        );
        const active =
          item.href === "/plus"
            ? inMore
            : item.href === "/agenda"
              ? path === "/agenda" || path.startsWith("/agenda/") || path.startsWith("/evenements")
              : path === item.href || (item.href !== "/accueil" && path.startsWith(`${item.href}/`));
        return (
          <a key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
