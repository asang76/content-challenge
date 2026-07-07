"use client";

import { useMemo, useState, useTransition } from "react";
import type { Challenge } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { ChallengeCard } from "@/components/challenge-card";
import { getChallengeHistoryAction } from "@/actions/challenge.actions";
import { Search } from "lucide-react";

export function HistoryClient({
  initialChallenges,
  favoriteIds,
}: {
  initialChallenges: Challenge[];
  favoriteIds: string[];
}) {
  const [challenges, setChallenges] = useState(initialChallenges);
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  function handleSearch(value: string) {
    setQuery(value);
    startTransition(async () => {
      const results = await getChallengeHistoryAction(value);
      setChallenges(results);
    });
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by title, category, or location..."
          className="pl-9"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {isPending && <p className="text-sm text-muted-foreground">Searching...</p>}

      {challenges.length === 0 ? (
        <p className="text-muted-foreground">No challenges found.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {challenges.map((c) => (
            <ChallengeCard
              key={c.id}
              challenge={c}
              isFavorited={favSet.has(c.id)}
              defaultExpanded={false}
              onDeleted={(id) => setChallenges((prev) => prev.filter((ch) => ch.id !== id))}
              onRegenerated={(nc) => setChallenges((prev) => [nc, ...prev])}
            />
          ))}
        </div>
      )}
    </div>
  );
}
