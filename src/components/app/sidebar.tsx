"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarPlus,
  ShoppingCart,
  Refrigerator,
  UtensilsCrossed,
  ChefHat,
  BookOpen,
  Heart,
  LayoutTemplate,
  AlertTriangle,
  History,
  Home,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/build", label: "Build Week", icon: CalendarPlus },
  { href: "/app/grocery", label: "Grocery", icon: ShoppingCart },
  { href: "/app/pantry", label: "Pantry", icon: Refrigerator },
  { href: "/app/leftovers", label: "Leftovers", icon: UtensilsCrossed },
  { href: "/app/prep", label: "Prep", icon: ChefHat },
  { href: "/app/recipes", label: "Recipes", icon: BookOpen },
  { href: "/app/favorites", label: "Favorites", icon: Heart },
  { href: "/app/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/app/emergency", label: "Emergency", icon: AlertTriangle },
  { href: "/app/history", label: "History", icon: History },
];

export function AppSidebar({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-zinc-800 lg:bg-zinc-950 lg:fixed lg:inset-y-0">
        <div className="flex h-16 items-center gap-2 border-b border-zinc-800 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <UtensilsCrossed className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-100">Meal Builder</p>
            <p className="truncate text-xs text-zinc-500 max-w-[140px]">{email}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV.map((item) => {
            const active =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-zinc-800 p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>
      </aside>

      <div className="lg:hidden sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <UtensilsCrossed className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-semibold">Meal Builder</span>
          </div>
          <Link href="/" className="text-xs text-zinc-400 hover:text-zinc-200">
            Home
          </Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 scrollbar-none">
          {NAV.map((item) => {
            const active =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-zinc-900 text-zinc-400"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
