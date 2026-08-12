import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { RecipesClient } from "./recipes-client";

export default async function RecipesPage() {
  const user = await requireUser();
  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    select: { recipeId: true },
  });

  return (
    <RecipesClient favoriteIds={favorites.map((f) => f.recipeId)} />
  );
}
