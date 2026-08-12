import { requireUser } from "@/lib/session";
import { getUserPantryNames } from "@/lib/week-helpers";
import { TemplatesClient } from "./templates-client";

export default async function TemplatesPage() {
  const user = await requireUser();
  const pantry = await getUserPantryNames(user.id);

  return (
    <TemplatesClient
      defaults={{
        people: user.householdSize,
        dinners: user.dinnersPerWeek,
        budget: user.weeklyBudget,
        maxCookMinutes: user.maxCookMinutes,
        pantry,
      }}
    />
  );
}
