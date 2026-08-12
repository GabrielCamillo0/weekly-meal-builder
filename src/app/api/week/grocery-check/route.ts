import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  getActivePlan,
  parseGroceryJson,
  unauthorized,
  wrapGrocery,
} from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name : "";
    const checked = Boolean(body.checked);
    const store =
      typeof body.store === "string" ? body.store : undefined;

    const plan = await getActivePlan(access.userId);
    if (!plan) {
      return NextResponse.json({ error: "No active plan" }, { status: 404 });
    }

    const grocery = parseGroceryJson(plan.groceryJson);
    const set = new Set(grocery.checked);

    if (name) {
      if (checked) set.add(name);
      else set.delete(name);
    }

    if (store) grocery.store = store;

    const groceryJson = wrapGrocery(grocery.items, grocery.store, [...set]);

    await prisma.weekPlan.update({
      where: { id: plan.id },
      data: { groceryJson },
    });

    if (store) {
      await prisma.user.update({
        where: { id: access.userId },
        data: { preferredStore: store },
      });
    }

    return NextResponse.json({
      ok: true,
      checked: [...set],
      store: grocery.store,
    });
  } catch (error) {
    console.error("Grocery check error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
