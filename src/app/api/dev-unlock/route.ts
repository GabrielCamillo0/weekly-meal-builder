import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setAccessCookie } from "@/lib/auth";

/**
 * Local/demo unlock when Stripe keys are not configured yet.
 * Disabled automatically once a real STRIPE_SECRET_KEY is set.
 */
export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY || "";
  if (!key.includes("REPLACE_ME") && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const email =
      typeof body.email === "string" && body.email.includes("@")
        ? body.email.trim().toLowerCase()
        : "demo@weeklymealbuilder.com";

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email },
    });

    await prisma.purchase.upsert({
      where: { stripeSessionId: `demo_${user.id}` },
      update: {},
      create: {
        userId: user.id,
        stripeSessionId: `demo_${user.id}`,
        amountCents: 999,
        currency: "usd",
        email,
      },
    });

    await setAccessCookie({ userId: user.id, email });
    return NextResponse.json({ ok: true, email, onboardingDone: user.onboardingDone });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unlock failed" }, { status: 500 });
  }
}
