import { db } from "@/lib/db";
import { SUBSCRIPTIONS_ENABLED } from "@/lib/constants";

export { SUBSCRIPTIONS_ENABLED };

export const FREE_DAILY_GENERATION_LIMIT = 3;

export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { subscriptionStatus: true, currentPeriodEnd: true },
  });
  if (!user?.subscriptionStatus || !user.currentPeriodEnd) return false;
  return user.subscriptionStatus === "active" && user.currentPeriodEnd > new Date();
}

export async function getRemainingFreeGenerationsToday(userId: string): Promise<number> {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const usedToday = await db.challenge.count({
    where: { userId, createdAt: { gte: startOfToday } },
  });

  return Math.max(0, FREE_DAILY_GENERATION_LIMIT - usedToday);
}
