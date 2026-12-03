"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Device Resolution Checker" },
  { href: "/age-calculator", label: "Age Calculator" },
] as const;

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-white/[0.06] bg-[#0f1115]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight text-neutral-100 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 rounded-md px-1 py-0.5"
        >
          Hardware &amp; Utility Lab
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 sm:text-sm ${
                  isActive
                    ? "bg-blue-500/15 text-blue-300"
                    : "text-neutral-400 hover:bg-white/5 hover:text-neutral-200"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
