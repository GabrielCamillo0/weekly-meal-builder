import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { buildWeek } from "@/lib/engine";
import type { BuildWeekInput } from "@/lib/types";
import {
  getUserPantryNames,
  saveWeekPlan,
  unauthorized,
  type HistorySnapshot,
} from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const historyId = typeof body.historyId === "string" ? body.historyId : "";
    if (!historyId) {
      return NextResponse.json({ error: "historyId required" }, { status: 400 });
    }

    const entry = await prisma.history.findFirst({
      where: { id: historyId, userId: access.userId },
    });
    if (!entry) {
      return NextResponse.json({ error: "History not found" }, { status: 404 });
    }

    const user = await prisma.user.findUnique({ where: { id: access.userId } });
    if (!user) return unauthorized();

    let snapshot: HistorySnapshot | null = null;
    try {
      snapshot = JSON.parse(entry.snapshotJson) as HistorySnapshot;
    } catch {
      snapshot = null;
    }

    const pantry = await getUserPantryNames(user.id);
    const input: BuildWeekInput = snapshot?.input
      ? { ...snapshot.input, pantry: pantry.length ? pantry : snapshot.input.pantry }
      : {
          people: user.householdSize,
          dinners: user.dinnersPerWeek,
          budget: user.weeklyBudget,
          maxCookMinutes: user.maxCookMinutes,
          weekType: user.weekType as BuildWeekInput["weekType"],
          mode: "budget_first",
          pantry,
          avoid: [],
          leftoverNight: true,
        };

    const result = buildWeek(input);
    const plan = await saveWeekPlan({
      userId: user.id,
      result,
      input,
      store: snapshot?.store || user.preferredStore || "Walmart",
      label: `Repeat: ${entry.label}`,
    });

    return NextResponse.json({ ok: true, planId: plan.id, result });
  } catch (error) {
    console.error("Repeat week error:", error);
    return NextResponse.json({ error: "Failed to repeat week" }, { status: 500 });
  }
}
