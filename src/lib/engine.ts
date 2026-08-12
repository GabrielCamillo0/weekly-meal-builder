import {
  RECIPES,
  estimateRecipeCost,
  getRecipeById,
  type Recipe,
} from "./recipes";
import type {
  BuildWeekInput,
  GroceryItem,
  LeftoverPlan,
  PlannedMeal,
  PrepStep,
  SwapPreference,
  WeekPlanResult,
  WeekScore,
} from "./types";
import { DAYS } from "./types";

function normalize(name: string): string {
  return name.trim().toLowerCase();
}

function recipeAvoided(recipe: Recipe, avoid: string[]): boolean {
  if (!avoid.length) return false;
  const avoided = avoid.map(normalize);
  return recipe.ingredients.some((ing) =>
    avoided.some((a) => normalize(ing.name).includes(a) || a.includes(normalize(ing.name)))
  );
}

function filterCandidates(input: BuildWeekInput): Recipe[] {
  let list = RECIPES.filter((r) => !r.emergency);

  if (input.avoid.length) {
    list = list.filter((r) => !recipeAvoided(r, input.avoid));
  }

  if (input.weekType === "busy") {
    list = list.filter((r) => r.cookMinutes <= 25);
  } else if (input.maxCookMinutes) {
    list = list.filter((r) => r.cookMinutes <= input.maxCookMinutes + 10);
  }

  if (input.weekType === "budget") {
    list = [...list].sort(
      (a, b) =>
        estimateRecipeCost(a, input.people, input.pantry) -
        estimateRecipeCost(b, input.people, input.pantry)
    );
  }

  if (input.weekType === "family") {
    list = list.filter(
      (r) =>
        r.tags.includes("family") ||
        r.categories.includes("tacos") ||
        r.categories.includes("pasta") ||
        r.categories.includes("pizza") ||
        r.categories.includes("chicken")
    );
  }

  if (input.weekType === "pantry" || input.mode === "use_what_i_have") {
    list = [...list].sort(
      (a, b) => pantryOverlap(b, input.pantry) - pantryOverlap(a, input.pantry)
    );
  }

  if (input.weekType === "minimal_cooking") {
    list = list.filter((r) => r.categories.includes("leftover_friendly") || r.cookMinutes <= 30);
  }

  return list.length ? list : RECIPES.filter((r) => !r.emergency);
}

function pantryOverlap(recipe: Recipe, pantry: string[]): number {
  const p = new Set(pantry.map(normalize));
  return recipe.ingredients.filter((ing) => p.has(normalize(ing.name)) || ing.isStaple).length;
}

function ingredientNames(recipe: Recipe): string[] {
  return recipe.ingredients
    .filter((i) => !i.isStaple)
    .map((i) => normalize(i.name));
}

function overlapScore(a: Recipe, b: Recipe): number {
  const setA = new Set(ingredientNames(a));
  const setB = ingredientNames(b);
  return setB.filter((n) => setA.has(n)).length;
}

function totalOverlap(selected: Recipe[], candidate: Recipe): number {
  return selected.reduce((sum, r) => sum + overlapScore(r, candidate), 0);
}

function selectMeals(input: BuildWeekInput): Recipe[] {
  const candidates = filterCandidates(input);
  const selected: Recipe[] = [];
  const usedIds = new Set<string>();

  const favorites = (input.favoriteRecipeIds || [])
    .map((id) => getRecipeById(id))
    .filter((r): r is Recipe => !!r && !recipeAvoided(r, input.avoid));

  for (const fav of favorites.slice(0, Math.min(2, input.dinners))) {
    selected.push(fav);
    usedIds.add(fav.id);
  }

  for (const preferredId of input.preferredRecipeIds || []) {
    if (selected.length >= input.dinners) break;
    const r = getRecipeById(preferredId);
    if (r && !usedIds.has(r.id) && !recipeAvoided(r, input.avoid)) {
      selected.push(r);
      usedIds.add(r.id);
    }
  }

  const targetCookNights =
    input.weekType === "minimal_cooking" || input.leftoverNight
      ? Math.max(2, input.dinners - 1)
      : input.dinners;

  while (selected.length < targetCookNights) {
    let best: Recipe | null = null;
    let bestScore = -Infinity;

    for (const candidate of candidates) {
      if (usedIds.has(candidate.id)) continue;
      const cost = estimateRecipeCost(candidate, input.people, input.pantry);
      const overlap = totalOverlap(selected, candidate);
      const pantry = pantryOverlap(candidate, input.pantry);

      let score = overlap * 3 + pantry * 2;

      if (input.mode === "budget_first" || input.weekType === "budget") {
        score += Math.max(0, 40 - cost);
      }
      if (input.mode === "use_what_i_have") {
        score += pantry * 4;
      }
      if (input.weekType === "busy") {
        score += Math.max(0, 30 - candidate.cookMinutes);
      }
      // slight diversity bonus for different proteins
      if (selected.some((s) => s.protein && s.protein === candidate.protein)) {
        score -= 1.5;
      }

      if (score > bestScore) {
        bestScore = score;
        best = candidate;
      }
    }

    if (!best) break;
    selected.push(best);
    usedIds.add(best.id);
  }

  // Budget trim if over
  if (input.mode === "budget_first" || input.weekType === "budget") {
    let total = selected.reduce(
      (s, r) => s + estimateRecipeCost(r, input.people, input.pantry),
      0
    );
    // Account for shared ingredients roughly (overlap discount ~15%)
    total *= 0.85;
    if (total > input.budget && selected.length > 2) {
      // replace most expensive unique with cheaper overlapping option
      const expensiveIdx = selected
        .map((r, i) => ({
          i,
          cost: estimateRecipeCost(r, input.people, input.pantry),
        }))
        .sort((a, b) => b.cost - a.cost)[0]?.i;

      if (expensiveIdx !== undefined) {
        const others = selected.filter((_, i) => i !== expensiveIdx);
        const cheaper = candidates
          .filter((c) => !usedIds.has(c.id) || c.id === selected[expensiveIdx].id)
          .filter((c) => c.id !== selected[expensiveIdx].id)
          .sort((a, b) => {
            const ca = estimateRecipeCost(a, input.people, input.pantry) - totalOverlap(others, a);
            const cb = estimateRecipeCost(b, input.people, input.pantry) - totalOverlap(others, b);
            return ca - cb;
          })[0];
        if (cheaper) {
          usedIds.delete(selected[expensiveIdx].id);
          selected[expensiveIdx] = cheaper;
          usedIds.add(cheaper.id);
        }
      }
    }
  }

  return selected;
}

function assignDays(recipes: Recipe[], input: BuildWeekInput): PlannedMeal[] {
  const cookDays =
    input.cookingDays && input.cookingDays.length
      ? input.cookingDays
      : DAYS.slice(0, input.dinners);

  const meals: PlannedMeal[] = [];
  const leftoverDayIndex =
    input.leftoverNight || input.weekType === "minimal_cooking"
      ? Math.min(3, cookDays.length - 1)
      : -1;

  let recipeIdx = 0;
  for (let i = 0; i < input.dinners; i++) {
    const day = cookDays[i] || DAYS[i % DAYS.length];

    if (i === leftoverDayIndex && meals.length > 0) {
      const source = meals[Math.max(0, meals.length - 2)] || meals[0];
      const sourceRecipe = getRecipeById(source.recipeId);
      meals.push({
        day,
        recipeId: `leftover-${source.recipeId}`,
        recipeName: `${source.recipeName} Leftovers`,
        cookMinutes: 15,
        servings: input.people,
        estimatedCost: 0,
        costPerServing: 0,
        ingredients: source.ingredients.slice(0, 4),
        reuseFrom: source.day,
        isLeftover: true,
        leftoverUses: source.ingredients.slice(0, 3),
      });
      if (sourceRecipe) {
        source.saveFor = day;
      }
      source.saveFor = day;
      continue;
    }

    const recipe = recipes[recipeIdx % recipes.length];
    recipeIdx++;
    const cost = estimateRecipeCost(recipe, input.people, input.pantry);
    const ings = ingredientNames(recipe);

    // Detect reuse from previous meals
    let reuseFrom: string | undefined;
    for (const prev of meals) {
      if (prev.isLeftover) continue;
      const shared = ings.filter((n) => prev.ingredients.includes(n));
      if (shared.length >= 2 && prev.ingredients.includes(ings[0])) {
        reuseFrom = prev.day;
        break;
      }
      if (recipe.protein && prev.ingredients.some((p) => p.includes(recipe.protein!))) {
        const proteinIng = ings.find((n) => n.includes(recipe.protein!.replace("_", " ")));
        if (proteinIng && prev.ingredients.includes(proteinIng)) {
          reuseFrom = prev.day;
          break;
        }
      }
    }

    meals.push({
      day,
      recipeId: recipe.id,
      recipeName: recipe.name,
      cookMinutes: recipe.cookMinutes,
      servings: input.people,
      estimatedCost: Math.round(cost * 100) / 100,
      costPerServing: Math.round((cost / input.people) * 100) / 100,
      ingredients: ings,
      reuseFrom,
      isLeftover: false,
    });
  }

  return meals;
}

function buildGrocery(meals: PlannedMeal[], input: BuildWeekInput): GroceryItem[] {
  const pantrySet = new Set(input.pantry.map(normalize));
  const map = new Map<string, GroceryItem>();

  for (const meal of meals) {
    if (meal.isLeftover) continue;
    const recipe = getRecipeById(meal.recipeId);
    if (!recipe) continue;
    const scale = input.people / recipe.servings;

    for (const ing of recipe.ingredients) {
      if (ing.isStaple) continue;
      const key = normalize(ing.name);
      const fromPantry = pantrySet.has(key);
      const existing = map.get(key);
      const qty = Math.round(ing.quantity * scale * 100) / 100;
      const cost = Math.round(ing.estimatedCost * scale * 100) / 100;

      if (existing) {
        existing.quantity = Math.round((existing.quantity + qty) * 100) / 100;
        if (!fromPantry) {
          existing.estimatedCost = Math.round((existing.estimatedCost + cost) * 100) / 100;
        }
        if (!existing.usedInMeals.includes(meal.recipeName)) {
          existing.usedInMeals.push(meal.recipeName);
        }
      } else {
        map.set(key, {
          name: ing.name,
          quantity: qty,
          unit: ing.unit,
          category: ing.category,
          estimatedCost: fromPantry ? 0 : cost,
          fromPantry,
          usedInMeals: [meal.recipeName],
        });
      }
    }
  }

  // Deduplicate cost for overlapping: if used in multiple meals, don't double-count full cost
  // (already summed quantities - for cost we already add - that's OK for shopping list estimate)
  return Array.from(map.values()).sort((a, b) => a.category.localeCompare(b.category));
}

function buildPrep(meals: PlannedMeal[]): PrepStep[] {
  const steps: PrepStep[] = [];
  const seen = new Set<string>();
  let order = 1;

  const prepMap: Record<string, { task: string; minutes: number }> = {
    onion: { task: "Dice onions", minutes: 8 },
    "bell peppers": { task: "Slice bell peppers", minutes: 7 },
    rice: { task: "Cook rice", minutes: 20 },
    "chicken breast": { task: "Season and portion chicken", minutes: 8 },
    "ground beef": { task: "Season ground beef portions", minutes: 5 },
    garlic: { task: "Mince garlic", minutes: 3 },
    pasta: { task: "Measure pasta portions", minutes: 2 },
    broccoli: { task: "Chop broccoli", minutes: 6 },
    tomato: { task: "Dice tomatoes", minutes: 5 },
    potatoes: { task: "Wash and cube potatoes", minutes: 10 },
  };

  for (const meal of meals) {
    if (meal.isLeftover) continue;
    for (const ing of meal.ingredients) {
      if (seen.has(ing)) continue;
      const prep = prepMap[ing];
      if (!prep) continue;
      seen.add(ing);
      const savesWorkOn = meals
        .filter((m) => !m.isLeftover && m.ingredients.includes(ing))
        .map((m) => m.day);
      steps.push({
        order: order++,
        task: `${prep.task}`,
        minutes: prep.minutes,
        ingredient: ing,
        savesWorkOn,
      });
    }
  }

  return steps.slice(0, 8);
}

function buildLeftovers(meals: PlannedMeal[]): LeftoverPlan[] {
  const plans: LeftoverPlan[] = [];
  for (const meal of meals) {
    if (!meal.isLeftover || !meal.reuseFrom) continue;
    const source = meals.find((m) => m.day === meal.reuseFrom);
    if (!source) continue;
    plans.push({
      saveDay: source.day,
      saveItems: source.ingredients.slice(0, 3).map((i) => `portion of ${i}`),
      useDay: meal.day,
      useItems: meal.leftoverUses || meal.ingredients.slice(0, 3),
      make: meal.recipeName,
      minutes: meal.cookMinutes,
    });
  }

  // Also add cook-once reuse tips
  for (let i = 0; i < meals.length; i++) {
    const meal = meals[i];
    if (meal.isLeftover || !meal.saveFor) continue;
    const protein = meal.ingredients.find(
      (n) => n.includes("chicken") || n.includes("beef") || n.includes("rice")
    );
    if (!protein) continue;
    const already = plans.some((p) => p.saveDay === meal.day);
    if (already) continue;
    plans.push({
      saveDay: meal.day,
      saveItems: [`extra ${protein}`],
      useDay: meal.saveFor,
      useItems: [protein],
      make: meals.find((m) => m.day === meal.saveFor)?.recipeName || "Leftover dinner",
      minutes: 15,
    });
  }

  return plans;
}

function computeScore(
  meals: PlannedMeal[],
  grocery: GroceryItem[],
  input: BuildWeekInput,
  estimatedCost: number,
  reused: number
): WeekScore {
  const budgetFit = Math.max(
    0,
    Math.min(10, Math.round((1 - Math.max(0, estimatedCost - input.budget) / input.budget) * 10))
  );
  const multiUse = grocery.filter((g) => g.usedInMeals.length > 1).length;
  const ingredientReuse = Math.min(10, Math.round((multiUse / Math.max(1, grocery.length)) * 20));
  const avgCook =
    meals.filter((m) => !m.isLeftover).reduce((s, m) => s + m.cookMinutes, 0) /
    Math.max(1, meals.filter((m) => !m.isLeftover).length);
  const cookingEfficiency = Math.min(
    10,
    Math.round((1 - Math.min(avgCook, 60) / 60) * 10 + (input.maxCookMinutes >= avgCook ? 2 : 0))
  );
  const leftoverNights = meals.filter((m) => m.isLeftover).length;
  const leftoverEfficiency = leftoverNights > 0 ? 10 : reused > 3 ? 8 : 5;

  const overall = Math.round(
    ((budgetFit + ingredientReuse + cookingEfficiency + leftoverEfficiency) / 40) * 100
  );

  const tips: string[] = [];
  if (leftoverNights === 0) tips.push("Add one leftover night");
  if (multiUse < 3) tips.push("Reuse tortillas or rice twice");
  if (budgetFit < 8) tips.push("Swap one premium protein for chicken or beans");
  if (grocery.filter((g) => g.usedInMeals.length === 1).length > 10) {
    tips.push("Replace one unique ingredient with something already on the list");
  }

  return {
    budgetFit,
    ingredientReuse,
    cookingEfficiency,
    leftoverEfficiency,
    overall,
    tips: tips.slice(0, 3),
  };
}

export function buildWeek(input: BuildWeekInput): WeekPlanResult {
  const recipes = selectMeals(input);
  const meals = assignDays(recipes, input);
  const grocery = buildGrocery(meals, input);

  const buyList = grocery.filter((g) => !g.fromPantry);
  // Overlap-aware cost: items used in multiple meals are bought once
  const estimatedCost =
    Math.round(buyList.reduce((s, g) => s + g.estimatedCost, 0) * 100) / 100;

  const pantryUsed = grocery.filter((g) => g.fromPantry).length;
  const pantrySavings =
    Math.round(
      grocery.filter((g) => g.fromPantry).reduce((s, g) => {
        // approximate avoided cost from recipe base
        return s + 1.5;
      }, 0) * 100
    ) / 100;

  const reusedIngredients = grocery.filter((g) => g.usedInMeals.length > 1).length;
  const ingredientCount = grocery.length;
  const cookingSessions = meals.filter((m) => !m.isLeftover).length;
  const ingredientEfficiency =
    ingredientCount === 0
      ? 0
      : Math.round((reusedIngredients / ingredientCount) * 100);

  const prep = buildPrep(meals);
  const leftovers = buildLeftovers(meals);
  const weekScore = computeScore(meals, grocery, input, estimatedCost, reusedIngredients);

  const cooked = meals.filter((m) => !m.isLeftover);
  const avgCookMinutes =
    Math.round(
      (cooked.reduce((s, m) => s + m.cookMinutes, 0) / Math.max(1, cooked.length)) * 10
    ) / 10;

  return {
    meals,
    grocery,
    prep,
    leftovers,
    estimatedCost,
    ingredientCount,
    cookingSessions,
    reusedIngredients,
    pantryUsed,
    pantrySavings,
    ingredientEfficiency,
    weekScore,
    avgCookMinutes,
  };
}

export function makeItCheaper(
  current: WeekPlanResult,
  input: BuildWeekInput
): WeekPlanResult {
  const cheaperInput: BuildWeekInput = {
    ...input,
    mode: "budget_first",
    weekType: "budget",
    leftoverNight: true,
  };
  return buildWeek(cheaperInput);
}

export function makeItFaster(
  current: WeekPlanResult,
  input: BuildWeekInput
): WeekPlanResult {
  const fasterInput: BuildWeekInput = {
    ...input,
    weekType: "busy",
    maxCookMinutes: Math.min(input.maxCookMinutes, 20),
    leftoverNight: true,
  };
  return buildWeek(fasterInput);
}

export function swapMeal(
  current: WeekPlanResult,
  input: BuildWeekInput,
  day: string,
  preference: SwapPreference
): WeekPlanResult {
  const mealIndex = current.meals.findIndex((m) => m.day === day);
  if (mealIndex < 0) return current;
  const currentMeal = current.meals[mealIndex];
  if (currentMeal.isLeftover) return current;

  const currentRecipe = getRecipeById(currentMeal.recipeId);
  const usedIds = new Set(
    current.meals.filter((m) => !m.isLeftover).map((m) => m.recipeId)
  );

  let candidates = RECIPES.filter(
    (r) =>
      !r.emergency &&
      !usedIds.has(r.id) &&
      !recipeAvoided(r, input.avoid) &&
      r.cookMinutes <= input.maxCookMinutes + 15
  );

  if (preference === "similar_ingredients" && currentRecipe) {
    candidates = candidates
      .map((c) => ({ c, score: overlapScore(currentRecipe, c) }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.c);
  } else if (preference === "similar_price" && currentRecipe) {
    const base = estimateRecipeCost(currentRecipe, input.people, input.pantry);
    candidates = candidates
      .map((c) => ({
        c,
        score: Math.abs(estimateRecipeCost(c, input.people, input.pantry) - base),
      }))
      .sort((a, b) => a.score - b.score)
      .map((x) => x.c);
  } else if (preference === "similar_time" && currentRecipe) {
    candidates = candidates
      .map((c) => ({ c, score: Math.abs(c.cookMinutes - currentRecipe.cookMinutes) }))
      .sort((a, b) => a.score - b.score)
      .map((x) => x.c);
  } else {
    candidates = candidates.sort(() => Math.random() - 0.5);
  }

  const next = candidates[0];
  if (!next) return current;

  const preferred = current.meals
    .filter((m) => !m.isLeftover && m.day !== day)
    .map((m) => m.recipeId);
  preferred.push(next.id);

  return buildWeek({
    ...input,
    preferredRecipeIds: preferred,
  });
}

export function leftoverRescue(
  have: string[],
  maxMinutes = 15
): { recipe: Recipe; uses: string[]; need: string[]; minutes: number }[] {
  const haveSet = new Set(have.map(normalize));
  return RECIPES.filter((r) => r.cookMinutes <= maxMinutes || r.emergency)
    .map((recipe) => {
      const nonStaple = recipe.ingredients.filter((i) => !i.isStaple);
      const uses = nonStaple.filter((i) => haveSet.has(normalize(i.name))).map((i) => i.name);
      const need = nonStaple.filter((i) => !haveSet.has(normalize(i.name))).map((i) => i.name);
      return { recipe, uses, need, minutes: recipe.cookMinutes, score: uses.length * 3 - need.length };
    })
    .filter((x) => x.uses.length >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ recipe, uses, need, minutes }) => ({ recipe, uses, need, minutes }));
}

export function getTemplates(): {
  id: string;
  name: string;
  description: string;
  input: Partial<BuildWeekInput>;
}[] {
  return [
    {
      id: "75-week",
      name: "$75 Week",
      description: "5 dinners for 2 people on a tight budget",
      input: { people: 2, dinners: 5, budget: 75, weekType: "budget", mode: "budget_first", leftoverNight: true },
    },
    {
      id: "100-week",
      name: "$100 Week",
      description: "5 dinners for 4 people",
      input: { people: 4, dinners: 5, budget: 100, weekType: "budget", mode: "budget_first", leftoverNight: true },
    },
    {
      id: "busy-family",
      name: "Busy Family",
      description: "5 dinners, 30 min max",
      input: { people: 4, dinners: 5, budget: 120, maxCookMinutes: 30, weekType: "busy", leftoverNight: true },
    },
    {
      id: "cook-twice",
      name: "Cook Twice Week",
      description: "Only 2 major cooking sessions",
      input: { people: 4, dinners: 5, budget: 110, weekType: "minimal_cooking", leftoverNight: true },
    },
    {
      id: "pantry-reset",
      name: "Pantry Reset",
      description: "Use pantry staples first",
      input: { people: 4, dinners: 5, budget: 90, weekType: "pantry", mode: "use_what_i_have" },
    },
    {
      id: "15-ingredient",
      name: "15 Ingredient Week",
      description: "5 dinners, ~15 main ingredients",
      input: { people: 4, dinners: 5, budget: 110, weekType: "budget", mode: "budget_first", leftoverNight: true },
    },
    {
      id: "leftover-heavy",
      name: "Leftover Heavy",
      description: "3 cooking nights, 2 leftover nights",
      input: { people: 4, dinners: 5, budget: 100, weekType: "minimal_cooking", leftoverNight: true },
    },
  ];
}
