import { requireUser } from "@/lib/session";
import { getActivePlan, parseGroceryJson } from "@/lib/week-helpers";
import { GroceryClient } from "./grocery-client";

export default async function GroceryPage() {
  const user = await requireUser();
  const plan = await getActivePlan(user.id);
  const grocery = plan
    ? parseGroceryJson(plan.groceryJson)
    : { items: [], checked: [], store: user.preferredStore || "Walmart" };

  return (
    <GroceryClient
      items={grocery.items}
      checked={grocery.checked}
      store={grocery.store || user.preferredStore || "Walmart"}
      budget={plan?.budget ?? user.weeklyBudget}
    />
  );
}
