import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { QuickClient } from "./quick-client";

export default async function QuickChallengesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/api/auth/signin");

  const userId = (session.user as { id: string }).id;

  const recentChallenges = await db.challenge.findMany({
    where: { userId, isQuick: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const favoriteIds = new Set(
    (await db.favorite.findMany({ where: { userId }, select: { challengeId: true } })).map(
      (f) => f.challengeId
    )
  );

  const customCategories = (
    await db.customCategory.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { name: true } })
  ).map((c) => c.name);

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 space-y-10">
        <div>
          <h1 className="text-3xl font-bold">Quick Challenges</h1>
          <p className="text-muted-foreground">
            Fast, location-free challenge ideas built for Shorts and Reels.
          </p>
        </div>
        <QuickClient
          initialRecent={recentChallenges}
          favoriteIds={Array.from(favoriteIds)}
          initialCustomCategories={customCategories}
        />
      </main>
    </div>
  );
}
