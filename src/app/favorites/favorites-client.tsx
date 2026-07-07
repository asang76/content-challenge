"use client";

import { useState } from "react";
import type { Challenge } from "@prisma/client";
import { ChallengeCard } from "@/components/challenge-card";
import { Card, CardContent } from "@/components/ui/card";

export function FavoritesClient({ initialFavorites }: { initialFavorites: Challenge[] }) {
  const [favorites, setFavorites] = useState(initialFavorites);

  if (favorites.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-muted-foreground">
          You haven&apos;t favorited any challenges yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {favorites.map((c) => (
        <ChallengeCard
          key={c.id}
          challenge={c}
          isFavorited
          onDeleted={(id) => setFavorites((prev) => prev.filter((ch) => ch.id !== id))}
          onFavoriteChange={(id, favorited) => {
            if (!favorited) setFavorites((prev) => prev.filter((ch) => ch.id !== id));
          }}
        />
      ))}
    </div>
  );
}
