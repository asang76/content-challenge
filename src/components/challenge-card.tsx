"use client";

import { useState, useTransition } from "react";
import { z } from "zod";
import type { Challenge } from "@prisma/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toggleFavoriteAction } from "@/actions/favorite.actions";
import { regenerateChallengeAction, deleteChallengeAction } from "@/actions/challenge.actions";
import { ChallengeVariationSchema } from "@/lib/zod/challenge";
import { Copy, Heart, RefreshCw, Trash2, Loader2, Camera, ChevronDown, ChevronUp } from "lucide-react";

interface ChallengeCardProps {
  challenge: Challenge;
  isFavorited?: boolean;
  defaultExpanded?: boolean;
  onDeleted?: (id: string) => void;
  onRegenerated?: (challenge: Challenge) => void;
  onFavoriteChange?: (id: string, favorited: boolean) => void;
}

const VariationsArraySchema = z.array(ChallengeVariationSchema);

export function ChallengeCard({
  challenge,
  isFavorited = false,
  defaultExpanded = true,
  onDeleted,
  onRegenerated,
  onFavoriteChange,
}: ChallengeCardProps) {
  const [favorited, setFavorited] = useState(isFavorited);
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(defaultExpanded);

  const variations = VariationsArraySchema.safeParse(challenge.variations).data ?? [];

  function handleCopy() {
    const text = `${challenge.title}\n\n${challenge.description}\n\nObjective: ${challenge.objective}\nDifficulty: ${challenge.difficulty}\nDuration: ${challenge.duration}\n\nSteps:\n${challenge.challengeSteps
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n")}\n\nCompletion Criteria: ${challenge.completionCriteria}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleFavorite() {
    startTransition(async () => {
      const result = await toggleFavoriteAction(challenge.id);
      if (result.success) {
        setFavorited(result.favorited);
        onFavoriteChange?.(challenge.id, result.favorited);
      }
    });
  }

  function handleRegenerate() {
    startTransition(async () => {
      const result = await regenerateChallengeAction(challenge.id);
      if (result.success) onRegenerated?.(result.challenge);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteChallengeAction(challenge.id);
      if (result.success) onDeleted?.(challenge.id);
    });
  }

  return (
    <Card className="w-full">
      <CardHeader
        className="cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
        role="button"
        aria-expanded={expanded}
      >
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{challenge.title}</CardTitle>
          <div className="flex items-center gap-2 shrink-0">
            {challenge.isQuick && (
              <span className="text-xs font-medium rounded-full bg-primary/15 text-primary px-3 py-1">
                Quick
              </span>
            )}
            <span className="text-xs font-medium rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
              {challenge.category}
            </span>
            {expanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>
        <CardDescription>{challenge.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <InfoBlock label="Difficulty" value={challenge.difficulty} />
          <InfoBlock label="Duration" value={challenge.duration} />
          <InfoBlock label="Team Size" value={challenge.teamSize} />
          <InfoBlock label="Estimated Cost" value={challenge.estimatedCost} />
          <InfoBlock label="Age Group" value={challenge.ageGroup} />
          {challenge.areaType && <InfoBlock label="Area" value={challenge.areaType} />}
        </div>

        <div>
          <h4 className="font-semibold mb-1">Objective</h4>
          <p className="text-muted-foreground">{challenge.objective}</p>
        </div>

        {!expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            <ChevronDown className="h-3.5 w-3.5" /> Show full challenge
          </button>
        )}

        {expanded && (
          <>
            <div>
              <h4 className="font-semibold mb-1">Challenge Steps</h4>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                {challenge.challengeSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div>
              <h4 className="font-semibold mb-1">Completion Criteria</h4>
              <p className="text-muted-foreground">{challenge.completionCriteria}</p>
            </div>

            {challenge.proofRequirements.length > 0 && (
              <div>
                <h4 className="font-semibold mb-1">Proof Requirements</h4>
                <div className="flex flex-wrap gap-2">
                  {challenge.proofRequirements.map((p, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full bg-accent text-accent-foreground px-3 py-1 text-xs"
                    >
                      <Camera className="h-3 w-3" /> {p}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {challenge.recommendedLocations.length > 0 && (
              <div>
                <h4 className="font-semibold mb-1">Recommended Locations</h4>
                <ul className="list-disc list-inside text-muted-foreground">
                  {challenge.recommendedLocations.map((loc, i) => (
                    <li key={i}>{loc}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="font-semibold mb-1 text-destructive">Safety Notes</h4>
              <p className="text-muted-foreground">{challenge.safetyNotes}</p>
            </div>

            {variations.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {variations.map((v, i) => (
                  <VariationBlock key={i} label={v.title} value={v.description} />
                ))}
              </div>
            )}

            {challenge.scoring && (
              <div>
                <h4 className="font-semibold mb-1">Scoring</h4>
                <p className="text-muted-foreground">{challenge.scoring}</p>
              </div>
            )}
          </>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy} disabled={isPending}>
          <Copy className="h-4 w-4" /> {copied ? "Copied!" : "Copy"}
        </Button>
        <Button variant={favorited ? "default" : "outline"} size="sm" onClick={handleFavorite} disabled={isPending}>
          <Heart className="h-4 w-4" fill={favorited ? "currentColor" : "none"} />
          {favorited ? "Favorited" : "Favorite"}
        </Button>
        <Button variant="outline" size="sm" onClick={handleRegenerate} disabled={isPending}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Regenerate
        </Button>
        <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isPending}>
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </CardFooter>
    </Card>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border p-2">
      <div className="text-muted-foreground">{label}</div>
      <div className="font-medium capitalize">{value.replace(/_/g, " ")}</div>
    </div>
  );
}

function VariationBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border p-3">
      <div className="font-semibold text-xs mb-1">{label}</div>
      <p className="text-muted-foreground text-xs">{value}</p>
    </div>
  );
}
