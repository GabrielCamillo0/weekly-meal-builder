export type WeekType =
  | "normal"
  | "busy"
  | "budget"
  | "minimal_cooking"
  | "family"
  | "pantry"
  | "freezer";

export type BuildMode = "budget_first" | "meals_first" | "use_what_i_have";

export type SwapPreference =
  | "similar_ingredients"
  | "similar_price"
  | "similar_time"
  | "surprise";

export interface BuildWeekInput {
  people: number;
  dinners: number;
  budget: number;
  maxCookMinutes: number;
  weekType: WeekType;
  mode: BuildMode;
  pantry: string[];
  avoid: string[];
  leftoverNight: boolean;
  cookingDays?: string[];
  favoriteRecipeIds?: string[];
  preferredRecipeIds?: string[];
}

export interface PlannedMeal {
  day: string;
  recipeId: string;
  recipeName: string;
  cookMinutes: number;
  servings: number;
  estimatedCost: number;
  costPerServing: number;
  ingredients: string[];
  reuseFrom?: string;
  saveFor?: string;
  isLeftover: boolean;
  leftoverUses?: string[];
}

export interface GroceryItem {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  estimatedCost: number;
  fromPantry: boolean;
  usedInMeals: string[];
}

export interface PrepStep {
  order: number;
  task: string;
  minutes: number;
  ingredient: string;
  savesWorkOn: string[];
}

export interface LeftoverPlan {
  saveDay: string;
  saveItems: string[];
  useDay: string;
  useItems: string[];
  make: string;
  minutes: number;
}

export interface WeekScore {
  budgetFit: number;
  ingredientReuse: number;
  cookingEfficiency: number;
  leftoverEfficiency: number;
  overall: number;
  tips: string[];
}

export interface WeekPlanResult {
  meals: PlannedMeal[];
  grocery: GroceryItem[];
  prep: PrepStep[];
  leftovers: LeftoverPlan[];
  estimatedCost: number;
  ingredientCount: number;
  cookingSessions: number;
  reusedIngredients: number;
  pantryUsed: number;
  pantrySavings: number;
  ingredientEfficiency: number;
  weekScore: WeekScore;
  avgCookMinutes: number;
}

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const WEEK_TYPES: { id: WeekType; label: string; description: string }[] = [
  { id: "normal", label: "Normal Week", description: "Balanced mix of meals" },
  { id: "busy", label: "Busy Week", description: "15–25 minute dinners" },
  { id: "budget", label: "Budget Week", description: "Lowest cost possible" },
  { id: "minimal_cooking", label: "Minimal Cooking", description: "More leftovers & batch cooking" },
  { id: "family", label: "Family Week", description: "Easy shareable dishes" },
  { id: "pantry", label: "Pantry Week", description: "Use what you already have" },
  { id: "freezer", label: "Freezer Week", description: "Meals that freeze well" },
];

export const STORES = ["Walmart", "Target", "Aldi", "Costco", "Trader Joe's", "Kroger", "Other"];

export const PANTRY_CATEGORIES = [
  "Protein",
  "Vegetables",
  "Grains",
  "Pasta",
  "Cans",
  "Sauces",
  "Spices",
  "Frozen",
  "Other",
] as const;
