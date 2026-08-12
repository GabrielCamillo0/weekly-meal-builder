import { requireUser } from "@/lib/session";
import { getActivePlan, parseLeftovers } from "@/lib/week-helpers";
import { Badge, Card, PageHeader } from "@/components/app/ui";
import { LeftoverRescuePanel } from "@/components/app/leftover-rescue";
import { ArrowRight } from "lucide-react";

export default async function LeftoversPage() {
  const user = await requireUser();
  const plan = await getActivePlan(user.id);
  const leftovers = plan ? parseLeftovers(plan.leftoversJson) : [];

  return (
    <div>
      <PageHeader
        title="Leftovers"
        description="Planned leftover nights plus on-demand rescue ideas."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            This week&apos;s leftover plans
          </h2>
          {!leftovers.length ? (
            <Card className="py-8 text-center text-sm text-zinc-400">
              No leftover plans in the active week.
            </Card>
          ) : (
            leftovers.map((lp, idx) => (
              <Card key={`${lp.saveDay}-${lp.useDay}-${idx}`}>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge className="bg-emerald-500/15 text-emerald-400">
                    Save {lp.saveDay}
                  </Badge>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-600" />
                  <Badge className="bg-amber-500/15 text-amber-300">
                    Use {lp.useDay}
                  </Badge>
                  <span className="text-xs text-zinc-500">{lp.minutes} min</span>
                </div>
                <p className="mt-3 font-medium text-zinc-100">{lp.make}</p>
                <p className="mt-2 text-xs text-zinc-400">
                  Save: {lp.saveItems.join(", ") || "—"}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Use: {lp.useItems.join(", ") || "—"}
                </p>
              </Card>
            ))
          )}
        </div>

        <LeftoverRescuePanel />
      </div>
    </div>
  );
}
