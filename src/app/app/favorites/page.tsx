import Link from "next/link";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { getRecipeById } from "@/lib/recipes";
import { Badge, Button, Card, PageHeader } from "@/components/app/ui";
import { Clock, Heart } from "lucide-react";
import { FavoriteToggle } from "./favorite-toggle";

export default async function FavoritesPage() {
  const user = await requireUser();
  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const recipes = favorites
    .map((f) => getRecipeById(f.recipeId))
    .filter(Boolean);

  return (
    <div>
      <PageHeader
        title="Favorites"
        description="Recipes you want to reuse in future weeks."
        actions={
          <Link href="/app/build">
            <Button type="button" variant="secondary">
              Use in Build Week
            </Button>
          </Link>
        }
      />

      {!recipes.length ? (
        <Card className="py-10 text-center text-sm text-zinc-400">
          <Heart className="mx-auto mb-3 h-6 w-6 text-zinc-600" />
          No favorites yet. Heart recipes from the vault.
          <div className="mt-4">
            <Link href="/app/recipes">
              <Button type="button">Browse recipes</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) =>
            recipe ? (
              <Card key={recipe.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-zinc-100">{recipe.name}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {recipe.cookMinutes}m
                      </Badge>
                      {recipe.protein ? <Badge>{recipe.protein}</Badge> : null}
                    </div>
                  </div>
                  <FavoriteToggle recipeId={recipe.id} />
                </div>
              </Card>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
