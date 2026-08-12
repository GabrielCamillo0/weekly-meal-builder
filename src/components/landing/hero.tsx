import { CheckoutButton } from "@/components/checkout-button";

export function Hero() {
  return (
    <section className="gradient-glow relative overflow-hidden border-b border-zinc-800/60">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="animate-fade-up">
          <h1 className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl sm:leading-[1.1]">
            Turn Your Grocery Budget Into an Entire Week of Dinners
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-400">
            Choose your household size, budget and cooking time. Build your meals, grocery list,
            quantities, leftovers and prep plan in one place.
          </p>
          <div className="mt-8">
            <CheckoutButton>Build My Week — $9.99</CheckoutButton>
          </div>
          <p className="mt-4 text-sm text-zinc-500">
            One-time purchase · Lifetime access · Estimated costs only
          </p>
        </div>

        <div className="animate-fade-up delay-200">
          <HeroMockCard />
        </div>
      </div>
    </section>
  );
}

function HeroMockCard() {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-2xl shadow-emerald-500/5 sm:p-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Input</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            "4 people",
            "$120 budget",
            "5 dinners",
            "30 min max",
          ].map((chip) => (
            <span
              key={chip}
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      <div className="my-4 flex items-center justify-center gap-2 text-emerald-400">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-emerald-500/40" />
        <span className="text-xs font-semibold uppercase tracking-widest">Your week is ready</span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-emerald-500/40" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Estimated groceries", value: "$112–$121" },
          { label: "Meals planned", value: "5 meals" },
          { label: "Cooking sessions", value: "4 sessions" },
          { label: "Ingredients reused", value: "11 reused" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-3"
          >
            <p className="text-lg font-semibold text-emerald-400">{stat.value}</p>
            <p className="mt-0.5 text-xs text-zinc-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
