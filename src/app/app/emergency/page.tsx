import { getEmergencyRecipes } from "@/lib/recipes";
import { formatCurrency } from "@/lib/utils";
import { Badge, Card, PageHeader } from "@/components/app/ui";
import { LeftoverRescuePanel } from "@/components/app/leftover-rescue";
import { Clock, Siren } from "lucide-react";

export default function EmergencyPage() {
  const recipes = getEmergencyRecipes();

  return (
    <div>
      <PageHeader
        title="Emergency"
        description="Ultra-fast dinners and takeout-rescue ideas when plans fall apart."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
            <Siren className="h-4 w-4 text-amber-400" />
            Emergency dinners
          </h2>
          {recipes.map((recipe) => (
            <Card key={recipe.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-medium text-zinc-100">{recipe.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge className="inline-flex items-center gap-1 bg-amber-500/15 text-amber-300">
                      <Clock className="h-3 w-3" />
                      {recipe.cookMinutes}m
                    </Badge>
                    {recipe.tags.slice(0, 2).map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-xs text-zinc-400">
                {recipe.ingredients
                  .filter((i) => !i.isStaple)
                  .slice(0, 6)
                  .map((ing) => (
                    <li key={ing.name}>
                      {ing.name} · {formatCurrency(ing.estimatedCost)}
                    </li>
                  ))}
              </ul>
              {recipe.leftoverTip ? (
                <p className="mt-3 text-xs text-emerald-400/90">{recipe.leftoverTip}</p>
              ) : null}
            </Card>
          ))}
          {!recipes.length ? (
            <Card className="py-8 text-center text-sm text-zinc-400">
              No emergency recipes found.
            </Card>
          ) : null}
        </div>

        <LeftoverRescuePanel
          title="Takeout rescue"
          description="Already ordered? Stretch what you have into another meal instead."
        />
      </div>
    </div>
  );
}
