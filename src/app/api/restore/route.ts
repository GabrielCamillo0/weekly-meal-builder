import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setAccessCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    const purchase = await prisma.purchase.findFirst({
      where: { email },
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });

    if (!purchase) {
      return NextResponse.json(
        { error: "No purchase found for this email" },
        { status: 404 }
      );
    }

    await setAccessCookie({
      userId: purchase.userId,
      email: purchase.email,
    });

    return NextResponse.json({
      ok: true,
      onboardingDone: purchase.user.onboardingDone,
    });
  } catch (error) {
    console.error("Restore error:", error);
    return NextResponse.json({ error: "Unable to restore access" }, { status: 500 });
  }
}
