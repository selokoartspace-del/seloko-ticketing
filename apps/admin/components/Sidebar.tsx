"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { classNames } from "@seloko/shared";

const NAV = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/events", label: "Event", icon: "🎫" },
  { href: "/orders", label: "Pesanan", icon: "🧾" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={classNames(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
              active
                ? "bg-seloko-purple text-white"
                : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
