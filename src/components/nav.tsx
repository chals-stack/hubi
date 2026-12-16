"use client";

import { usePathname } from "next/navigation";

export function Nav({ items, variant }: { items: { href: string; label: string }[]; variant: "top" | "bottom" }) {
  const path = usePathname();
  return (
    <nav className={variant === "top" ? "top-nav" : "bottom"} aria-label={variant === "bottom" ? "Navigation principale" : "Sections"}>
      {items.map((item) => {
        const active = path === item.href || (item.href !== "/accueil" && path.startsWith(`${item.href}/`));
        return (
          <a key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
