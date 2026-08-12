import {
  CalendarDays,
  ShoppingBasket,
  CircleDollarSign,
  Scale,
  ListChecks,
  Package,
  Sandwich,
  Heart,
  LayoutTemplate,
  Flame,
  ArrowLeftRight,
  Gauge,
} from "lucide-react";

const items = [
  {
    icon: CalendarDays,
    title: "Weekly Plan",
    description: "Your dinners laid out across the week with cooking time and servings.",
  },
  {
    icon: ShoppingBasket,
    title: "Grocery List",
    description: "One list organized for the store — quantities estimated for your household.",
  },
  {
    icon: CircleDollarSign,
    title: "Budget",
    description: "Stay oriented with estimated grocery totals against your weekly target.",
  },
  {
    icon: Scale,
    title: "Quantities",
    description: "Portion guidance scaled to how many people you're feeding.",
  },
  {
    icon: ListChecks,
    title: "Prep",
    description: "What to chop, cook, or batch ahead so weeknights stay lighter.",
  },
  {
    icon: Package,
    title: "Pantry",
    description: "Track staples you already have so you buy less of what you don't need.",
  },
  {
    icon: Sandwich,
    title: "Leftovers",
    description: "See which meals intentionally feed into another night.",
  },
  {
    icon: Heart,
    title: "Favorites",
    description: "Save meals your household actually likes and reuse them next week.",
  },
  {
    icon: LayoutTemplate,
    title: "Templates",
    description: "Start from week templates tuned to common household patterns.",
  },
  {
    icon: Flame,
    title: "Emergency Dinners",
    description: "Backup options when plans shift and you need something fast.",
  },
  {
    icon: ArrowLeftRight,
    title: "Smart Swaps",
    description: "Swap a meal without blowing up the rest of the grocery list.",
  },
  {
    icon: Gauge,
    title: "Week Score",
    description: "A quick read on balance — budget fit, overlap, and prep load.",
  },
];

export function EverythingOrganized() {
  return (
    <section className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
            Everything organized
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Meals, shopping, prep, and leftovers — in one place instead of five apps and a sticky
            note.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-zinc-700"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <item.icon className="h-4 w-4" aria-hidden />
                </div>
                <h3 className="text-base font-semibold text-zinc-50">{item.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
