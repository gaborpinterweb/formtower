"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/projects", label: "Projects" },
  { href: "/email-provider", label: "Email Provider" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full border-r border-zinc-200 bg-white md:w-64">
      <div className="border-b border-zinc-200 px-6 py-5">
        <div className="text-lg font-semibold tracking-tight">FormTower</div>
        <p className="text-xs text-zinc-500">One deployment. Unlimited forms.</p>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900",
                active && "bg-zinc-900 text-white hover:bg-zinc-900 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
