import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { swapMeal } from "@/lib/engine";
import type { SwapPreference } from "@/lib/types";
import {
  buildInputFromUser,
  getActivePlan,
  getUserPantryNames,
  saveWeekPlan,
  unauthorized,
  weekPlanToResult,
} from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const day = typeof body.day === "string" ? body.day : "";
    const preference = (body.preference as SwapPreference) || "surprise";

    if (!day) {
      return NextResponse.json({ error: "day required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: access.userId } });
    if (!user) return unauthorized();

    const plan = await getActivePlan(user.id);
    if (!plan) {
      return NextResponse.json({ error: "No active plan" }, { status: 404 });
    }

    const pantry = await getUserPantryNames(user.id);
    const input = buildInputFromUser(user, {
      pantry,
      people: plan.people,
      dinners: plan.dinners,
      budget: plan.budget,
      maxCookMinutes: plan.maxCookMinutes,
      weekType: plan.weekType as never,
      mode: plan.mode as never,
    });

    const current = weekPlanToResult(plan);
    const result = swapMeal(current, input, day, preference);
    const next = await saveWeekPlan({
      userId: user.id,
      result,
      input,
      store: user.preferredStore || "Walmart",
      label: `Swap ${day}`,
    });

    return NextResponse.json({ ok: true, planId: next.id, result });
  } catch (error) {
    console.error("Swap error:", error);
    return NextResponse.json({ error: "Failed to swap meal" }, { status: 500 });
  }
}
