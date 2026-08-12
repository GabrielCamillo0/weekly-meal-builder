import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { unauthorized } from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const recipeId = typeof body.recipeId === "string" ? body.recipeId : "";
    if (!recipeId) {
      return NextResponse.json({ error: "recipeId required" }, { status: 400 });
    }

    const existing = await prisma.favorite.findUnique({
      where: {
        userId_recipeId: { userId: access.userId, recipeId },
      },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ ok: true, favorited: false });
    }

    await prisma.favorite.create({
      data: { userId: access.userId, recipeId },
    });

    return NextResponse.json({ ok: true, favorited: true });
  } catch (error) {
    console.error("Favorite toggle error:", error);
    return NextResponse.json({ error: "Failed to toggle favorite" }, { status: 500 });
  }
}
