export function CookOnce() {
  return (
    <section className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <div className="space-y-4">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                      Sunday
                    </p>
                    <p className="mt-1 text-lg font-semibold text-zinc-50">
                      Roast chicken + grain base
                    </p>
                    <p className="mt-2 text-sm text-zinc-400">
                      One cook session sets up protein and sides for later in the week.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-400">
                    Cook
                  </span>
                </div>
              </div>

              <div className="ml-4 flex flex-col gap-3 border-l border-zinc-800 pl-6">
                {[
                  { day: "Monday", meal: "Chicken tacos with leftover roast", tag: "Reuse" },
                  { day: "Wednesday", meal: "Grain bowls with remaining chicken", tag: "Reuse" },
                ].map((item) => (
                  <div
                    key={item.day}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-zinc-500">{item.day}</p>
                        <p className="mt-0.5 text-sm font-medium text-zinc-200">{item.meal}</p>
                      </div>
                      <span className="rounded-md border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
                        {item.tag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
              Cook Once. Use It Twice.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-zinc-400">
              Your week is designed so intentional leftovers become tomorrow&apos;s dinner — not
              mystery containers. Cook once on a quieter night, then transform the same protein or
              base into a different meal later.
            </p>
            <p className="mt-4 text-base text-zinc-500">
              Fewer weeknight starts from scratch. More continuity between days. A plan that
              respects how real households actually cook.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
