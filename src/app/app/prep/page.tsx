import { requireUser } from "@/lib/session";
import { getActivePlan, parsePrep } from "@/lib/week-helpers";
import { Card, PageHeader, Badge } from "@/components/app/ui";
import { Clock } from "lucide-react";

export default async function PrepPage() {
  const user = await requireUser();
  const plan = await getActivePlan(user.id);
  const prep = plan ? parsePrep(plan.prepJson) : [];

  const prepMap = new Map<string, string[]>();
  for (const step of prep) {
    const days = prepMap.get(step.ingredient) ?? [];
    for (const d of step.savesWorkOn) {
      if (!days.includes(d)) days.push(d);
    }
    prepMap.set(step.ingredient, days);
  }

  return (
    <div>
      <PageHeader
        title="Prep"
        description="Batch steps that unlock easier weeknights."
      />

      {!prep.length ? (
        <Card className="py-10 text-center text-sm text-zinc-400">
          No prep schedule yet. Build a week to generate prep steps.
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-lg font-semibold">Prep schedule</h2>
            <ol className="mt-4 space-y-3">
              {prep
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((step) => (
                  <li
                    key={`${step.order}-${step.task}`}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-emerald-400">
                          Step {step.order}
                        </p>
                        <p className="mt-1 font-medium text-zinc-100">
                          {step.task}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Ingredient: {step.ingredient}
                        </p>
                      </div>
                      <Badge className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {step.minutes}m
                      </Badge>
                    </div>
                    {step.savesWorkOn.length ? (
                      <p className="mt-2 text-xs text-zinc-400">
                        Helps: {step.savesWorkOn.join(", ")}
                      </p>
                    ) : null}
                  </li>
                ))}
            </ol>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Prep map</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Ingredient → days it unlocks
            </p>
            <ul className="mt-4 space-y-2">
              {[...prepMap.entries()].map(([ingredient, days]) => (
                <li
                  key={ingredient}
                  className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3"
                >
                  <span className="text-sm font-medium text-zinc-100">
                    {ingredient}
                  </span>
                  <span className="text-xs text-zinc-400">{days.join(" · ")}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
