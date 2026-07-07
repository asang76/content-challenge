import { redirect, notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { ChallengeDetailClient } from "./challenge-detail-client";

export default async function ChallengeDetailsPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/api/auth/signin");

  const userId = (session.user as { id: string }).id;

  const challenge = await db.challenge.findFirst({
    where: { id: params.id, userId },
  });

  if (!challenge) notFound();

  const favorite = await db.favorite.findUnique({
    where: { userId_challengeId: { userId, challengeId: challenge.id } },
  });

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 max-w-2xl mx-auto">
        <ChallengeDetailClient challenge={challenge} isFavorited={!!favorite} />
      </main>
    </div>
  );
}
