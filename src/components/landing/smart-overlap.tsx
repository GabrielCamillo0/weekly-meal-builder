export function SmartOverlap() {
  return (
    <section className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-emerald-400">
              Ingredient Efficiency
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
              One ingredient. More than one meal.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-zinc-400">
              Smart Overlap designs your week so core ingredients show up across multiple dinners.
              Buy chicken once — use it in tacos, bowls, and wraps. Less waste, fewer forgotten
              items, and a grocery list that actually works together.
            </p>
            <p className="mt-4 text-base text-zinc-500">
              The plan surfaces Ingredient Efficiency so you can see how much of your list is
              intentionally reused across the week — estimated, practical, and built for real
              kitchens.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
            <div className="flex flex-col items-center gap-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-3 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-400/80">
                  Core ingredient
                </p>
                <p className="mt-1 text-xl font-semibold text-emerald-300">Chicken</p>
              </div>

              <div className="flex flex-col items-center gap-1 text-zinc-600" aria-hidden>
                <span className="h-6 w-px bg-zinc-700" />
                <span className="text-xs text-zinc-500">shows up in</span>
                <span className="h-6 w-px bg-zinc-700" />
              </div>

              <div className="grid w-full gap-3 sm:grid-cols-3">
                {["Tacos", "Bowls", "Wraps"].map((meal, i) => (
                  <div
                    key={meal}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-4 py-4 text-center"
                    style={{ animationDelay: `${(i + 1) * 0.1}s` }}
                  >
                    <p className="text-sm font-medium text-zinc-200">{meal}</p>
                    <p className="mt-1 text-xs text-zinc-500">Dinner {i + 1}</p>
                  </div>
                ))}
              </div>

              <p className="mt-2 text-center text-sm text-zinc-500">
                One buy → three meals → higher Ingredient Efficiency
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
