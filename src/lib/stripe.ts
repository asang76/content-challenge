import Stripe from "stripe";

// Constructed lazily (not at module load time) so a missing STRIPE_SECRET_KEY can't crash
// `next build` — Next.js imports route handlers during build to collect page data, and
// `new Stripe(undefined)` throws immediately, which would fail the whole build otherwise.
let stripeClient: Stripe | null = null;

export function getStripeClient(): Stripe {
  if (!stripeClient) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

export type PlanKey = "WEEKLY" | "MONTHLY" | "YEARLY";

export const PLANS: Record<
  PlanKey,
  { label: string; interval: string; priceDisplay: string; priceEnvVar: string }
> = {
  WEEKLY: {
    label: "1 Week",
    interval: "week",
    priceDisplay: "$9.99",
    priceEnvVar: "STRIPE_PRICE_WEEKLY",
  },
  MONTHLY: {
    label: "1 Month",
    interval: "month",
    priceDisplay: "$25.00",
    priceEnvVar: "STRIPE_PRICE_MONTHLY",
  },
  YEARLY: {
    label: "1 Year",
    interval: "year",
    priceDisplay: "$225.00",
    priceEnvVar: "STRIPE_PRICE_YEARLY",
  },
};

export function getPriceId(plan: PlanKey): string {
  const envVar = PLANS[plan].priceEnvVar;
  const priceId = process.env[envVar];
  if (!priceId) throw new Error(`Missing env var ${envVar} for plan ${plan}`);
  return priceId;
}

export function getPlanFromPriceId(priceId: string): PlanKey | null {
  for (const key of Object.keys(PLANS) as PlanKey[]) {
    if (process.env[PLANS[key].priceEnvVar] === priceId) return key;
  }
  return null;
}
