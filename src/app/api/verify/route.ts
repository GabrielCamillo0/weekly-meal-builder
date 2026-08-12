import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { setAccessCookie } from "@/lib/auth";
import { getStripe, LIFETIME_PRICE_CENTS } from "@/lib/stripe";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
    }

    const email =
      session.customer_details?.email ||
      session.customer_email ||
      undefined;

    if (!email) {
      return NextResponse.json({ error: "No email on session" }, { status: 400 });
    }

    const normalized = email.toLowerCase();

    const user = await prisma.user.upsert({
      where: { email: normalized },
      update: {},
      create: { email: normalized },
    });

    await prisma.purchase.upsert({
      where: { stripeSessionId: session.id },
      update: {},
      create: {
        userId: user.id,
        stripeSessionId: session.id,
        stripePaymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : null,
        amountCents: session.amount_total ?? LIFETIME_PRICE_CENTS,
        currency: session.currency || "usd",
        email: normalized,
      },
    });

    await setAccessCookie({ userId: user.id, email: normalized });

    return NextResponse.json({
      ok: true,
      email: normalized,
      onboardingDone: user.onboardingDone,
    });
  } catch (error) {
    console.error("Verify error:", error);
    const message = error instanceof Error ? error.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
