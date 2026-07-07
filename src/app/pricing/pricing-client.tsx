"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PRICING_PLANS } from "@/lib/constants";
import { Loader2, CheckCircle2 } from "lucide-react";

export function PricingClient({
  isSignedIn,
  subscribed,
  currentPlan,
}: {
  isSignedIn: boolean;
  subscribed: boolean;
  currentPlan: string | null;
}) {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubscribe(plan: string) {
    if (!isSignedIn) {
      signIn("google", { callbackUrl: "/pricing" });
      return;
    }
    setLoadingPlan(plan);
    startTransition(async () => {
      try {
        const res = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        if (res.status === 401) {
          signIn("google", { callbackUrl: "/pricing" });
          return;
        }
        const data = await res.json();
        if (data.url) window.location.href = data.url;
      } finally {
        setLoadingPlan(null);
      }
    });
  }

  function handleManageBilling() {
    startTransition(async () => {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    });
  }

  return (
    <div className="space-y-8">
      {subscribed && (
        <div className="max-w-md mx-auto">
          <Button className="w-full" variant="outline" onClick={handleManageBilling} disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Manage Billing
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {PRICING_PLANS.map((plan) => {
          const isCurrent = subscribed && currentPlan === plan.value;
          return (
            <Card key={plan.value} className={isCurrent ? "border-primary shadow-glow" : ""}>
              <CardHeader className="text-center space-y-2">
                <CardTitle>{plan.label}</CardTitle>
                <CardDescription className="text-3xl font-bold text-foreground">
                  {plan.priceDisplay}
                  <span className="text-sm font-normal text-muted-foreground"> / {plan.interval}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground text-center">
                Unlimited challenge generations for the whole {plan.interval}.
              </CardContent>
              <CardFooter>
                {isCurrent ? (
                  <Button className="w-full" variant="secondary" disabled>
                    <CheckCircle2 className="h-4 w-4" /> Current Plan
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => handleSubscribe(plan.value)}
                    disabled={isPending && loadingPlan === plan.value}
                  >
                    {isPending && loadingPlan === plan.value ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    Subscribe
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
