import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildWeek } from "@/lib/engine";
import type { BuildMode, BuildWeekInput, WeekType } from "@/lib/types";
import {
  getUserPantryNames,
  saveWeekPlan,
  unauthorized,
} from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const user = await prisma.user.findUnique({ where: { id: access.userId } });
    if (!user) return unauthorized();

    let pantry = Array.isArray(body.pantry)
      ? (body.pantry as string[])
      : await getUserPantryNames(user.id);

    let avoid: string[] = [];
    if (Array.isArray(body.avoid)) {
      avoid = body.avoid as string[];
    } else {
      try {
        avoid = JSON.parse(user.avoidFoods) as string[];
      } catch {
        avoid = [];
      }
    }

    const input: BuildWeekInput = {
      people: Number(body.people) || user.householdSize,
      dinners: Number(body.dinners) || user.dinnersPerWeek,
      budget: Number(body.budget) || user.weeklyBudget,
      maxCookMinutes: Number(body.maxCookMinutes) || user.maxCookMinutes,
      weekType: (body.weekType as WeekType) || (user.weekType as WeekType),
      mode: (body.mode as BuildMode) || "budget_first",
      pantry,
      avoid,
      leftoverNight: body.leftoverNight !== undefined ? Boolean(body.leftoverNight) : true,
      favoriteRecipeIds: Array.isArray(body.favoriteRecipeIds)
        ? (body.favoriteRecipeIds as string[])
        : undefined,
      preferredRecipeIds: Array.isArray(body.preferredRecipeIds)
        ? (body.preferredRecipeIds as string[])
        : undefined,
    };

    const result = buildWeek(input);
    const plan = await saveWeekPlan({
      userId: user.id,
      result,
      input,
      store: user.preferredStore || "Walmart",
    });

    return NextResponse.json({
      ok: true,
      planId: plan.id,
      result,
    });
  } catch (error) {
    console.error("Build week error:", error);
    return NextResponse.json({ error: "Failed to build week" }, { status: 500 });
  }
}
