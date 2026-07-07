import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { HistoryClient } from "./history-client";

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/api/auth/signin");

  const userId = (session.user as { id: string }).id;

  const challenges = await db.challenge.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const favoriteIds = (
    await db.favorite.findMany({ where: { userId }, select: { challengeId: true } })
  ).map((f) => f.challengeId);

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">History</h1>
          <p className="text-muted-foreground">Every challenge you&apos;ve generated, in one place.</p>
        </div>
        <HistoryClient initialChallenges={challenges} favoriteIds={favoriteIds} />
      </main>
    </div>
  );
}
