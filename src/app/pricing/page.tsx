import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { PricingClient } from "./pricing-client";
import { FREE_DAILY_GENERATION_LIMIT, hasActiveSubscription } from "@/lib/subscription";

export default async function PricingPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  let subscribed = false;
  let currentPlan: string | null = null;
  if (userId) {
    subscribed = await hasActiveSubscription(userId);
    const user = await db.user.findUnique({ where: { id: userId }, select: { subscriptionPlan: true } });
    currentPlan = user?.subscriptionPlan ?? null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-16 space-y-10">
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <h1 className="text-3xl font-bold">Pricing</h1>
          <p className="text-muted-foreground">
            Free accounts get {FREE_DAILY_GENERATION_LIMIT} challenge generations a day.
            Subscribe for unlimited generations.
          </p>
        </div>
        <PricingClient isSignedIn={!!userId} subscribed={subscribed} currentPlan={currentPlan} />
      </main>
    </div>
  );
}
