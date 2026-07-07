"use client";

import { useState } from "react";
import type { Challenge } from "@prisma/client";
import { ChallengeForm } from "@/components/challenge-form";
import { ChallengeCard } from "@/components/challenge-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardClient({
  initialRecent,
  favoriteIds,
  initialCustomCategories = [],
}: {
  initialRecent: Challenge[];
  favoriteIds: string[];
  initialCustomCategories?: string[];
}) {
  const [latest, setLatest] = useState<Challenge | null>(null);
  const [recent, setRecent] = useState<Challenge[]>(initialRecent);
  const favSet = new Set(favoriteIds);

  function handleGenerated(challenge: Challenge) {
    setLatest(challenge);
    setRecent((prev) => [challenge, ...prev].slice(0, 5));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-8">
        <ChallengeForm onGenerated={handleGenerated} initialCustomCategories={initialCustomCategories} />

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Challenges</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No challenges yet — generate your first one to see it here.
              </p>
            ) : (
              recent.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setLatest(c)}
                  className="w-full text-left rounded-md border p-3 hover:bg-accent transition-colors"
                >
                  <div className="font-medium text-sm">{c.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {c.category} · {[c.city, c.country].filter(Boolean).join(", ")}
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        {latest ? (
          <ChallengeCard
            challenge={latest}
            isFavorited={favSet.has(latest.id)}
            onRegenerated={handleGenerated}
            onDeleted={() => setLatest(null)}
          />
        ) : (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              Your generated challenge will appear here.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
