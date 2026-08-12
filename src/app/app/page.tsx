import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import {
  getActivePlan,
  parseLeftovers,
  parseMeals,
  weekPlanToResult,
} from "@/lib/week-helpers";
import { formatCurrency, formatDateRange } from "@/lib/utils";
import { DAYS } from "@/lib/types";
import { Badge, Button, Card, PageHeader } from "@/components/app/ui";
import { WeekActions } from "@/components/app/week-actions";
import {
  Clock,
  Coins,
  Flame,
  Leaf,
  ShoppingBasket,
  Sparkles,
  Zap,
} from "lucide-react";

function tonightDayIndex(): number {
  // JS: Sun=0 … Sat=6 → Mon=0 … Sun=6
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
}

export default async function DashboardPage() {
  const user = await requireUser();
  if (!user.onboardingDone) redirect("/app/onboarding");

  const plan = await getActivePlan(user.id);

  if (!plan) {
    return (
      <div>
        <PageHeader
          title="Dashboard"
          description="No active week plan yet."
        />
        <Card className="text-center py-12">
          <Sparkles className="mx-auto h-8 w-8 text-emerald-400" />
          <h2 className="mt-4 text-lg font-semibold">Ready to plan dinners?</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Build a week around your budget, pantry, and schedule.
          </p>
          <Link href="/app/build" className="mt-6 inline-block">
            <Button type="button">Build Your Week</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const meals = parseMeals(plan.planJson);
  const leftovers = parseLeftovers(plan.leftoversJson);
  const result = weekPlanToResult(plan);
  const under30 = meals.filter((m) => !m.isLeftover && m.cookMinutes <= 30).length;
  const tonightIdx = tonightDayIndex();
  const tonightDay = DAYS[tonightIdx];
  const tonight =
    meals.find((m) => m.day === tonightDay) ??
    meals[Math.min(tonightIdx, meals.length - 1)];

  return (
    <div>
      <PageHeader
        title="This Week"
        description={formatDateRange(plan.weekStart, plan.weekEnd)}
        actions={<WeekActions />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[
          {
            label: "Estimated cost",
            value: formatCurrency(plan.estimatedCost),
            icon: Coins,
          },
          {
            label: "Dinners",
            value: String(plan.dinners),
            icon: Flame,
          },
          {
            label: "Ingredients",
            value: String(plan.ingredientCount),
            icon: ShoppingBasket,
          },
          {
            label: "Cooking sessions",
            value: String(plan.cookingSessions),
            icon: Clock,
          },
          {
            label: "Under 30 min",
            value: String(under30),
            icon: Zap,
          },
          {
            label: "Budget",
            value: formatCurrency(plan.budget),
            icon: Leaf,
          },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center gap-2 text-zinc-500">
              <stat.icon className="h-3.5 w-3.5" />
              <span className="text-xs">{stat.label}</span>
            </div>
            <p className="mt-2 text-xl font-semibold text-zinc-50">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-semibold">Day by day</h2>
          <ul className="mt-4 space-y-2">
            {meals.map((meal) => (
              <li
                key={`${meal.day}-${meal.recipeId}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 shrink-0 text-xs font-medium text-emerald-400">
                    {meal.day}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-100">
                      {meal.recipeName}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {meal.isLeftover ? "Leftover night" : `${meal.cookMinutes} min`}
                      {" · "}
                      {formatCurrency(meal.estimatedCost)}
                    </p>
                  </div>
                </div>
                {meal.isLeftover ? (
                  <Badge className="bg-amber-500/15 text-amber-300">Leftover</Badge>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-semibold">What&apos;s for dinner</h2>
            <p className="mt-1 text-xs text-zinc-500">Tonight · {tonightDay}</p>
            {tonight ? (
              <>
                <p className="mt-4 text-xl font-semibold text-emerald-400">
                  {tonight.recipeName}
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  {tonight.isLeftover
                    ? "Leftover night — heat & eat"
                    : `${tonight.cookMinutes} minutes · ${formatCurrency(tonight.estimatedCost)}`}
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm text-zinc-400">No meal planned for tonight.</p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Week Score</h2>
            <p className="mt-3 text-4xl font-semibold text-emerald-400">
              {Math.round(plan.weekScore)}
              <span className="text-lg text-zinc-500">/100</span>
            </p>
            {result.weekScore.tips?.length ? (
              <ul className="mt-3 space-y-1">
                {result.weekScore.tips.slice(0, 3).map((tip) => (
                  <li key={tip} className="text-xs text-zinc-400">
                    · {tip}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-zinc-500">
                Budget fit, reuse, and leftover efficiency rolled into one score.
              </p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold">Smart savings</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex justify-between">
                <span className="text-zinc-400">Reused ingredients</span>
                <span className="font-medium">{plan.reusedIngredients}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-zinc-400">Leftover plans</span>
                <span className="font-medium">{leftovers.length}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-zinc-400">Cooking sessions</span>
                <span className="font-medium">{plan.cookingSessions}</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
