import { Check } from "lucide-react";
import { CheckoutButton } from "@/components/checkout-button";

const features = [
  "Unlimited weekly meal plans",
  "Grocery lists with estimated quantities",
  "Budget-aware planning",
  "Leftover & prep scheduling",
  "Ingredient overlap & Smart Swaps",
  "Favorites, templates & emergency dinners",
  "Lifetime access — no subscription",
];

export function Pricing() {
  return (
    <section id="pricing" className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
            Simple pricing
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Pay once. Plan every week. No monthly fees to keep access.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-md">
          <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-emerald-500/10 to-zinc-900/80 p-8 shadow-xl shadow-emerald-500/5">
            <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
              Lifetime access
            </p>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-5xl font-semibold tracking-tight text-zinc-50">$9.99</span>
              <span className="text-zinc-500">one time</span>
            </div>
            <p className="mt-3 text-sm text-zinc-400">
              Everything you need to build weekly dinners around your household, budget, and
              schedule.
            </p>

            <ul className="mt-8 space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-zinc-300">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex w-full justify-center [&_>div]:w-full">
              <CheckoutButton className="w-full">Build My Week — $9.99</CheckoutButton>
            </div>

            <p className="mt-5 text-center text-sm text-zinc-500">
              One payment. Lifetime access. No subscription.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
