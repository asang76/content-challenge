"use client";

import { useRouter } from "next/navigation";
import type { Challenge } from "@prisma/client";
import { ChallengeCard } from "@/components/challenge-card";

export function ChallengeDetailClient({
  challenge,
  isFavorited,
}: {
  challenge: Challenge;
  isFavorited: boolean;
}) {
  const router = useRouter();

  return (
    <ChallengeCard
      challenge={challenge}
      isFavorited={isFavorited}
      onDeleted={() => router.push("/history")}
      onRegenerated={(c) => router.push(`/challenge/${c.id}`)}
    />
  );
}
