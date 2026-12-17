"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

const items = [
  {
    href: "/admin",
    label: "Ocorrências",
    isActive: (path: string) => path === "/admin" || /^\/admin\/ocorrencias\/\d+$/.test(path),
  },
  {
    href: "/admin/moradores",
    label: "Cadastro de Moradores",
    isActive: (path: string) => path.startsWith("/admin/moradores"),
  },
];

export function AdminNav() {
  const path = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-3 py-4">
      {items.map((item) => {
        const active = item.isActive(path);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-3 text-sm font-medium",
              active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
