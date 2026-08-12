import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getStripe, LIFETIME_PRICE_CENTS } from "@/lib/stripe";
import Stripe from "stripe";

export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret || webhookSecret.includes("REPLACE_ME")) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET not configured" },
      { status: 500 }
    );
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const email =
      session.customer_details?.email ||
      session.customer_email ||
      undefined;

    if (!email) {
      console.error("No email on checkout session", session.id);
      return NextResponse.json({ received: true });
    }

    const existing = await prisma.purchase.findUnique({
      where: { stripeSessionId: session.id },
    });

    if (!existing) {
      const user = await prisma.user.upsert({
        where: { email: email.toLowerCase() },
        update: {},
        create: { email: email.toLowerCase() },
      });

      await prisma.purchase.create({
        data: {
          userId: user.id,
          stripeSessionId: session.id,
          stripePaymentIntentId:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id || null,
          amountCents: session.amount_total ?? LIFETIME_PRICE_CENTS,
          currency: session.currency || "usd",
          email: email.toLowerCase(),
        },
      });
    }
  }

  return NextResponse.json({ received: true });
}
