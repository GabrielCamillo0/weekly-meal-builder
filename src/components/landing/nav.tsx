import { CheckoutButton } from "@/components/checkout-button";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="#" className="text-sm font-semibold tracking-tight text-zinc-50 sm:text-base">
          Weekly Meal Builder
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-zinc-400 transition hover:text-zinc-100"
            >
              {link.label}
            </a>
          ))}
        </div>

        <CheckoutButton className="rounded-lg px-3 py-1.5 text-sm shadow-md shadow-emerald-500/20">
          Get Access
        </CheckoutButton>
      </nav>
    </header>
  );
}
