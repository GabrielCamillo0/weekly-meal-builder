import Stripe from "stripe";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key || key.includes("REPLACE_ME")) {
      throw new Error(
        "STRIPE_SECRET_KEY is not configured. Add your Stripe secret key to .env"
      );
    }
    stripe = new Stripe(key, {
      typescript: true,
    });
  }
  return stripe;
}

export const LIFETIME_PRICE_CENTS = 999;
export const PRODUCT_NAME = "Weekly Meal Builder — Lifetime Access";
