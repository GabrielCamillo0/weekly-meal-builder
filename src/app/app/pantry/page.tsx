import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { getActivePlan, weekPlanToResult } from "@/lib/week-helpers";
import { PantryClient } from "./pantry-client";

export default async function PantryPage() {
  const user = await requireUser();
  const items = await prisma.pantryItem.findMany({
    where: { userId: user.id },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  const plan = await getActivePlan(user.id);
  const savings = plan ? weekPlanToResult(plan).pantrySavings : 0;

  return (
    <PantryClient
      initialItems={items.map((i) => ({
        id: i.id,
        name: i.name,
        category: i.category,
      }))}
      pantrySavingsEstimate={savings || items.length * 1.5}
    />
  );
}
