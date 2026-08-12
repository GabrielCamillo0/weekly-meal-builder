import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { makeItCheaper } from "@/lib/engine";
import {
  buildInputFromUser,
  getActivePlan,
  getUserPantryNames,
  saveWeekPlan,
  unauthorized,
  weekPlanToResult,
} from "@/lib/week-helpers";

export async function POST() {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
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
    const result = makeItCheaper(current, input);
    const next = await saveWeekPlan({
      userId: user.id,
      result,
      input: { ...input, mode: "budget_first", weekType: "budget", leftoverNight: true },
      store: user.preferredStore || "Walmart",
      label: "Make it cheaper",
    });

    return NextResponse.json({ ok: true, planId: next.id, result });
  } catch (error) {
    console.error("Cheaper error:", error);
    return NextResponse.json({ error: "Failed to rebuild" }, { status: 500 });
  }
}
