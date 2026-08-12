import { NextResponse } from "next/server";
import { getAccessFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { unauthorized } from "@/lib/week-helpers";

export async function POST(request: Request) {
  const access = await getAccessFromCookies();
  if (!access) return unauthorized();

  try {
    const body = await request.json();
    const items = Array.isArray(body.items)
      ? (body.items as { name: string; category: string }[])
      : [];

    await prisma.pantryItem.deleteMany({ where: { userId: access.userId } });

    if (items.length) {
      const unique = new Map<string, { name: string; category: string }>();
      for (const item of items) {
        const name = item.name?.trim();
        if (!name) continue;
        unique.set(name.toLowerCase(), {
          name,
          category: item.category || "Other",
        });
      }
      await prisma.pantryItem.createMany({
        data: [...unique.values()].map((i) => ({
          userId: access.userId,
          name: i.name,
          category: i.category,
        })),
      });
    }

    const saved = await prisma.pantryItem.findMany({
      where: { userId: access.userId },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({ ok: true, items: saved });
  } catch (error) {
    console.error("Pantry error:", error);
    return NextResponse.json({ error: "Failed to save pantry" }, { status: 500 });
  }
}
