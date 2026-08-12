import {
  UtensilsCrossed,
  ShoppingCart,
  Wallet,
  Refrigerator,
  ChefHat,
} from "lucide-react";

const cards = [
  {
    icon: UtensilsCrossed,
    title: "Meals",
    description:
      "A full week of dinners matched to your household size, cooking time, and preferences — decided once, not every night.",
  },
  {
    icon: ShoppingCart,
    title: "Groceries",
    description:
      "One consolidated list with estimated quantities so you shop once and cook with confidence.",
  },
  {
    icon: Wallet,
    title: "Budget",
    description:
      "Plan around your grocery budget with estimated costs — stay oriented without hard promises.",
  },
  {
    icon: Refrigerator,
    title: "Leftovers",
    description:
      "See what carries into the next day so nothing sits forgotten at the back of the fridge.",
  },
  {
    icon: ChefHat,
    title: "Prep",
    description:
      "A simple prep plan that batches chopping, cooking, and reuse across the week.",
  },
];

export function StopDeciding() {
  return (
    <section id="features" className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          Stop deciding what&apos;s for dinner every night.
        </h2>
        <p className="mt-4 max-w-xl text-lg text-zinc-400">
          Weekly Meal Builder turns one planning session into meals, shopping, and prep for the
          whole week.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 transition hover:border-zinc-700"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <card.icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-50">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
