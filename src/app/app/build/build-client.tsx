"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  BuildMode,
  PlannedMeal,
  SwapPreference,
  WeekPlanResult,
  WeekType,
} from "@/lib/types";
import { WEEK_TYPES } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { Badge, Button, Card, PageHeader } from "@/components/app/ui";
import { SwapModal } from "@/components/app/swap-modal";
import { RefreshCw } from "lucide-react";

const fieldClass =
  "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-emerald-500/50";

type Prefs = {
  people: number;
  dinners: number;
  budget: number;
  maxCookMinutes: number;
  weekType: WeekType;
  mode: BuildMode;
  leftoverNight: boolean;
};

export function BuildClient({
  initialPrefs,
  initialMeals,
}: {
  initialPrefs: Prefs;
  initialMeals: PlannedMeal[];
}) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(initialPrefs);
  const [meals, setMeals] = useState(initialMeals);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [swapDay, setSwapDay] = useState<PlannedMeal | null>(null);

  async function build() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/week/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Build failed");
      setMeals((data.result as WeekPlanResult).meals);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Build failed");
    } finally {
      setLoading(false);
    }
  }

  async function onSwap(preference: SwapPreference) {
    if (!swapDay) return;
    const res = await fetch("/api/week/swap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day: swapDay.day, preference }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Swap failed");
    setMeals((data.result as WeekPlanResult).meals);
    router.refresh();
  }

  return (
    <div>
      <PageHeader
        title="Build Week"
        description="Tune preferences and generate a new dinner plan."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 lg:col-span-1">
          <label className="block text-sm text-zinc-400">
            <span className="mb-1.5 block">People</span>
            <input
              type="number"
              min={1}
              max={12}
              value={prefs.people}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, people: Number(e.target.value) || 1 }))
              }
              className={fieldClass}
            />
          </label>
          <label className="block text-sm text-zinc-400">
            <span className="mb-1.5 block">Dinners</span>
            <input
              type="number"
              min={2}
              max={7}
              value={prefs.dinners}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, dinners: Number(e.target.value) || 3 }))
              }
              className={fieldClass}
            />
          </label>
          <label className="block text-sm text-zinc-400">
            <span className="mb-1.5 block">Budget ($)</span>
            <input
              type="number"
              min={40}
              value={prefs.budget}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, budget: Number(e.target.value) || 0 }))
              }
              className={fieldClass}
            />
          </label>
          <label className="block text-sm text-zinc-400">
            <span className="mb-1.5 block">Max cook minutes</span>
            <input
              type="number"
              min={10}
              max={90}
              value={prefs.maxCookMinutes}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  maxCookMinutes: Number(e.target.value) || 30,
                }))
              }
              className={fieldClass}
            />
          </label>
          <label className="block text-sm text-zinc-400">
            <span className="mb-1.5 block">Mode</span>
            <select
              value={prefs.mode}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, mode: e.target.value as BuildMode }))
              }
              className={fieldClass}
            >
              <option value="budget_first">Budget first</option>
              <option value="meals_first">Meals first</option>
              <option value="use_what_i_have">Use what I have</option>
            </select>
          </label>
          <label className="block text-sm text-zinc-400">
            <span className="mb-1.5 block">Week type</span>
            <select
              value={prefs.weekType}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, weekType: e.target.value as WeekType }))
              }
              className={fieldClass}
            >
              {WEEK_TYPES.map((wt) => (
                <option key={wt.id} value={wt.id}>
                  {wt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={prefs.leftoverNight}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, leftoverNight: e.target.checked }))
              }
              className="rounded border-zinc-600"
            />
            Include leftover night
          </label>
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <Button type="button" className="w-full" disabled={loading} onClick={build}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Building…" : "Build Week"}
          </Button>
        </Card>

        <div className="space-y-3 lg:col-span-2">
          {!meals.length ? (
            <Card className="py-10 text-center text-sm text-zinc-400">
              No meals yet — hit Build Week to generate a plan.
            </Card>
          ) : (
            meals.map((meal) => (
              <Card
                key={`${meal.day}-${meal.recipeId}`}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-emerald-400">
                      {meal.day}
                    </span>
                    {meal.isLeftover ? (
                      <Badge className="bg-amber-500/15 text-amber-300">
                        Leftover
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate font-medium text-zinc-100">
                    {meal.recipeName}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {meal.cookMinutes} min · {formatCurrency(meal.estimatedCost)} ·{" "}
                    {meal.ingredients.length} ingredients
                  </p>
                </div>
                {!meal.isLeftover ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setSwapDay(meal)}
                  >
                    Swap
                  </Button>
                ) : null}
              </Card>
            ))
          )}
        </div>
      </div>

      <SwapModal
        open={!!swapDay}
        day={swapDay?.day ?? ""}
        mealName={swapDay?.recipeName ?? ""}
        onClose={() => setSwapDay(null)}
        onSwap={onSwap}
      />
    </div>
  );
}
