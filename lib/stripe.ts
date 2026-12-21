import "server-only";
import Stripe from "stripe";

/** Returns a Stripe client, or null when no TEST key is configured. Live keys are refused. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !key.startsWith("sk_test_")) return null;
  return new Stripe(key);
}
