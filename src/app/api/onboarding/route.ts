import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildWeek } from "@/lib/engine";
import type { BuildMode, WeekType } from "@/lib/types";
import {
  saveWeekPlan,
  unauthorized,
} from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const householdSize = Number(body.householdSize) || 4;
    const weeklyBudget = Number(body.weeklyBudget) || 120;
    const dinnersPerWeek = Number(body.dinnersPerWeek) || 5;
    const maxCookMinutes = Number(body.maxCookMinutes) || 30;
    const weekType = (body.weekType as WeekType) || "normal";
    const preferredStore =
      typeof body.preferredStore === "string" ? body.preferredStore : "Walmart";
    const avoidFoods = Array.isArray(body.avoidFoods)
      ? (body.avoidFoods as string[])
      : [];
    const leftoverNight = Boolean(body.leftoverNight);
    const pantry = Array.isArray(body.pantry)
      ? (body.pantry as { name: string; category: string }[])
      : [];

    const user = await prisma.user.update({
      where: { id: access.userId },
      data: {
        householdSize,
        weeklyBudget,
        dinnersPerWeek,
        maxCookMinutes,
        weekType,
        preferredStore,
        avoidFoods: JSON.stringify(avoidFoods),
        onboardingDone: true,
      },
    });

    await prisma.pantryItem.deleteMany({ where: { userId: user.id } });
    if (pantry.length) {
      await prisma.pantryItem.createMany({
        data: pantry.map((p) => ({
          userId: user.id,
          name: p.name.trim(),
          category: p.category || "Other",
        })),
      });
    }

    const pantryNames = pantry.map((p) => p.name);
    const input = {
      people: householdSize,
      dinners: dinnersPerWeek,
      budget: weeklyBudget,
      maxCookMinutes,
      weekType,
      mode: "budget_first" as BuildMode,
      pantry: pantryNames,
      avoid: avoidFoods,
      leftoverNight,
    };

    const result = buildWeek(input);
    await saveWeekPlan({
      userId: user.id,
      result,
      input,
      store: preferredStore,
      label: "First week",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json({ error: "Onboarding failed" }, { status: 500 });
  }
}
