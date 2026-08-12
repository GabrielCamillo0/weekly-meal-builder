"use client";

import { useMemo, useState } from "react";
import { RECIPES, type Recipe, type RecipeCategory } from "@/lib/recipes";
import { formatCurrency } from "@/lib/utils";
import { Badge, Button, Card, PageHeader } from "@/components/app/ui";
import { Clock, Heart, Search, X } from "lucide-react";

const CATEGORIES: { id: RecipeCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "15_minutes", label: "15 min" },
  { id: "30_minutes", label: "30 min" },
  { id: "one_pan", label: "One pan" },
  { id: "pasta", label: "Pasta" },
  { id: "tacos", label: "Tacos" },
  { id: "chicken", label: "Chicken" },
  { id: "pantry", label: "Pantry" },
  { id: "leftover_friendly", label: "Leftover-friendly" },
];

export function RecipesClient({ favoriteIds }: { favoriteIds: string[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<RecipeCategory | "all">("all");
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set(favoriteIds));
  const [toggling, setToggling] = useState<string | null>(null);

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return RECIPES.filter((r) => !r.emergency).filter((r) => {
      if (cat !== "all" && !r.categories.includes(cat)) return false;
      if (!query) return true;
      return (
        r.name.toLowerCase().includes(query) ||
        r.tags.some((t) => t.includes(query)) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(query))
      );
    });
  }, [q, cat]);

  async function toggleFavorite(recipeId: string) {
    setToggling(recipeId);
    try {
      const res = await fetch("/api/favorites/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setFavorites((prev) => {
        const next = new Set(prev);
        if (data.favorited) next.add(recipeId);
        else next.delete(recipeId);
        return next;
      });
    } finally {
      setToggling(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Recipes"
        description={`${list.length} dinners in the vault`}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search recipes, tags, ingredients…"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
              cat === c.id
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-zinc-900 text-zinc-400"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((recipe) => (
          <Card key={recipe.id} className="flex flex-col p-4">
            <button
              type="button"
              onClick={() => setSelected(recipe)}
              className="text-left"
            >
              <p className="font-medium text-zinc-100">{recipe.name}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {recipe.cookMinutes}m
                </Badge>
                {recipe.categories.slice(0, 2).map((c) => (
                  <Badge key={c}>{c.replace(/_/g, " ")}</Badge>
                ))}
              </div>
            </button>
            <div className="mt-auto flex justify-end pt-3">
              <button
                type="button"
                disabled={toggling === recipe.id}
                onClick={() => toggleFavorite(recipe.id)}
                className={`rounded-lg p-2 ${
                  favorites.has(recipe.id)
                    ? "text-emerald-400"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${
                    favorites.has(recipe.id) ? "fill-current" : ""
                  }`}
                />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-zinc-50">
                  {selected.name}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {selected.cookMinutes} min · {selected.servings} servings base
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="mt-5 text-sm font-semibold text-zinc-300">
              Ingredients
            </h3>
            <ul className="mt-2 space-y-1">
              {selected.ingredients.map((ing) => (
                <li
                  key={ing.name}
                  className="flex justify-between text-sm text-zinc-400"
                >
                  <span>
                    {ing.name}
                    {ing.isStaple ? " (staple)" : ""}
                  </span>
                  <span>
                    {ing.quantity} {ing.unit} · {formatCurrency(ing.estimatedCost)}
                  </span>
                </li>
              ))}
            </ul>

            <h3 className="mt-5 text-sm font-semibold text-zinc-300">Steps</h3>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-zinc-300">
              {selected.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>

            {selected.leftoverTip ? (
              <p className="mt-5 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-300">
                Leftover tip: {selected.leftoverTip}
              </p>
            ) : null}

            <div className="mt-5 flex gap-2">
              <Button
                type="button"
                variant="secondary"
                className="flex-1"
                onClick={() => toggleFavorite(selected.id)}
              >
                <Heart
                  className={`h-4 w-4 ${
                    favorites.has(selected.id) ? "fill-current text-emerald-400" : ""
                  }`}
                />
                {favorites.has(selected.id) ? "Favorited" : "Favorite"}
              </Button>
              <Button type="button" className="flex-1" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
