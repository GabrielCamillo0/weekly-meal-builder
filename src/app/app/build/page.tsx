import { requireUser } from "@/lib/session";
import { getActivePlan, parseMeals } from "@/lib/week-helpers";
import type { BuildMode, WeekType } from "@/lib/types";
import { BuildClient } from "./build-client";

export default async function BuildPage() {
  const user = await requireUser();
  const plan = await getActivePlan(user.id);
  const meals = plan ? parseMeals(plan.planJson) : [];

  return (
    <BuildClient
      initialPrefs={{
        people: plan?.people ?? user.householdSize,
        dinners: plan?.dinners ?? user.dinnersPerWeek,
        budget: plan?.budget ?? user.weeklyBudget,
        maxCookMinutes: plan?.maxCookMinutes ?? user.maxCookMinutes,
        weekType: (plan?.weekType ?? user.weekType) as WeekType,
        mode: (plan?.mode ?? "budget_first") as BuildMode,
        leftoverNight: true,
      }}
      initialMeals={meals}
    />
  );
}
