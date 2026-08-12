import { endOfWeek, startOfWeek } from "date-fns";
import type { User, WeekPlan } from "@prisma/client";
import { prisma } from "./db";
import type {
  BuildWeekInput,
  GroceryItem,
  LeftoverPlan,
  PlannedMeal,
  PrepStep,
  WeekPlanResult,
  WeekScore,
  WeekType,
  BuildMode,
} from "./types";

export interface GroceryJson {
  items: GroceryItem[];
  checked: string[];
  store: string;
}

export interface HistorySnapshot {
  input: BuildWeekInput;
  result: WeekPlanResult;
  store?: string;
}

export function wrapGrocery(
  items: GroceryItem[],
  store: string,
  checked: string[] = []
): string {
  return JSON.stringify({ items, checked, store } satisfies GroceryJson);
}

export function parseGroceryJson(raw: string): GroceryJson {
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) {
      return { items: data as GroceryItem[], checked: [], store: "Walmart" };
    }
    return {
      items: (data.items ?? []) as GroceryItem[],
      checked: (data.checked ?? []) as string[],
      store: (data.store as string) || "Walmart",
    };
  } catch {
    return { items: [], checked: [], store: "Walmart" };
  }
}

export function parseMeals(raw: string): PlannedMeal[] {
  try {
    return JSON.parse(raw) as PlannedMeal[];
  } catch {
    return [];
  }
}

export function parsePrep(raw: string): PrepStep[] {
  try {
    return JSON.parse(raw) as PrepStep[];
  } catch {
    return [];
  }
}

export function parseLeftovers(raw: string): LeftoverPlan[] {
  try {
    return JSON.parse(raw) as LeftoverPlan[];
  } catch {
    return [];
  }
}

export function weekPlanToResult(plan: WeekPlan): WeekPlanResult {
  const grocery = parseGroceryJson(plan.groceryJson);
  const emptyScore: WeekScore = {
    budgetFit: 0,
    ingredientReuse: 0,
    cookingEfficiency: 0,
    leftoverEfficiency: 0,
    overall: plan.weekScore,
    tips: [],
  };

  return {
    meals: parseMeals(plan.planJson),
    grocery: grocery.items,
    prep: parsePrep(plan.prepJson),
    leftovers: parseLeftovers(plan.leftoversJson),
    estimatedCost: plan.estimatedCost,
    ingredientCount: plan.ingredientCount,
    cookingSessions: plan.cookingSessions,
    reusedIngredients: plan.reusedIngredients,
    pantryUsed: 0,
    pantrySavings: 0,
    ingredientEfficiency: 0,
    weekScore: emptyScore,
    avgCookMinutes: 0,
  };
}

export function buildInputFromUser(
  user: User,
  overrides: Partial<BuildWeekInput> = {}
): BuildWeekInput {
  let avoid: string[] = [];
  try {
    avoid = JSON.parse(user.avoidFoods) as string[];
  } catch {
    avoid = [];
  }

  return {
    people: overrides.people ?? user.householdSize,
    dinners: overrides.dinners ?? user.dinnersPerWeek,
    budget: overrides.budget ?? user.weeklyBudget,
    maxCookMinutes: overrides.maxCookMinutes ?? user.maxCookMinutes,
    weekType: (overrides.weekType ?? user.weekType) as WeekType,
    mode: (overrides.mode ?? "budget_first") as BuildMode,
    pantry: overrides.pantry ?? [],
    avoid: overrides.avoid ?? avoid,
    leftoverNight: overrides.leftoverNight ?? true,
    favoriteRecipeIds: overrides.favoriteRecipeIds,
    preferredRecipeIds: overrides.preferredRecipeIds,
    cookingDays: overrides.cookingDays,
  };
}

export async function getActivePlan(userId: string) {
  return prisma.weekPlan.findFirst({
    where: { userId, isActive: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserPantryNames(userId: string): Promise<string[]> {
  const items = await prisma.pantryItem.findMany({ where: { userId } });
  return items.map((i) => i.name);
}

export async function saveWeekPlan(opts: {
  userId: string;
  result: WeekPlanResult;
  input: BuildWeekInput;
  store?: string;
  label?: string;
}) {
  const { userId, result, input } = opts;
  const store = opts.store || "Walmart";

  await prisma.weekPlan.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false },
  });

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

  const plan = await prisma.weekPlan.create({
    data: {
      userId,
      weekStart,
      weekEnd,
      mode: input.mode,
      budget: input.budget,
      people: input.people,
      dinners: input.dinners,
      maxCookMinutes: input.maxCookMinutes,
      weekType: input.weekType,
      planJson: JSON.stringify(result.meals),
      groceryJson: wrapGrocery(result.grocery, store),
      prepJson: JSON.stringify(result.prep),
      leftoversJson: JSON.stringify(result.leftovers),
      estimatedCost: result.estimatedCost,
      ingredientCount: result.ingredientCount,
      cookingSessions: result.cookingSessions,
      reusedIngredients: result.reusedIngredients,
      weekScore: result.weekScore.overall,
      isActive: true,
    },
  });

  const snapshot: HistorySnapshot = { input, result, store };

  await prisma.history.create({
    data: {
      userId,
      weekPlanId: plan.id,
      label:
        opts.label ??
        `${input.weekType.replace(/_/g, " ")} · ${input.dinners} dinners`,
      estimatedCost: result.estimatedCost,
      dinners: input.dinners,
      snapshotJson: JSON.stringify(snapshot),
    },
  });

  return plan;
}

export function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}
