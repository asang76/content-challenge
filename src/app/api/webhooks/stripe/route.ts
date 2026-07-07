import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripeClient, getPlanFromPriceId } from "@/lib/stripe";
import { db } from "@/lib/db";

async function syncSubscription(subscription: Stripe.Subscription) {
  const item = subscription.items.data[0];
  if (!item) return;

  const priceId = item.price.id;
  const plan = getPlanFromPriceId(priceId);
  const currentPeriodEnd = new Date(item.current_period_end * 1000);

  const customerId =
    typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;

  await db.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: {
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      subscriptionPlan: plan,
      subscriptionStatus: subscription.status,
      currentPeriodEnd,
    },
  });
}

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Missing webhook signature/secret" }, { status: 400 });
  }

  const rawBody = await req.text();
  const stripe = getStripeClient();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription) {
          const subscriptionId =
            typeof session.subscription === "string" ? session.subscription : session.subscription.id;
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          await syncSubscription(subscription);
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.created": {
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
        await db.user.updateMany({
          where: { stripeCustomerId: customerId },
          data: { subscriptionStatus: "canceled" },
        });
        break;
      }
    }
  } catch (err) {
    console.error("Stripe webhook handler failed:", err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
