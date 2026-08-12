export function BuiltAroundWeek() {
  return (
    <section id="how-it-works" className="border-b border-zinc-800/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
            Built around your week
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Tell the system your constraints. Get a plan that fits — not a generic meal calendar.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Your input
            </p>
            <ul className="mt-5 space-y-4">
              {[
                { label: "Household size", value: "4 people" },
                { label: "Weekly grocery budget", value: "$120" },
                { label: "Dinners this week", value: "5" },
                { label: "Max cooking time", value: "30 minutes" },
                { label: "Dietary notes", value: "No shellfish" },
              ].map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between border-b border-zinc-800/80 pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-sm text-zinc-400">{row.label}</span>
                  <span className="text-sm font-medium text-zinc-100">{row.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Your plan
            </p>
            <ul className="mt-5 space-y-4">
              {[
                { label: "Weekly dinner lineup", value: "5 meals ready" },
                { label: "Estimated grocery total", value: "$112–$121" },
                { label: "Cooking sessions", value: "4 nights" },
                { label: "Leftover nights", value: "1 built in" },
                { label: "Prep blocks", value: "Sunday + midweek" },
              ].map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between border-b border-emerald-500/10 pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-sm text-zinc-400">{row.label}</span>
                  <span className="text-sm font-medium text-emerald-300">{row.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
