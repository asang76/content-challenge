"use client";

import { useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { QuickChallengeInputSchema, type QuickChallengeInput } from "@/lib/zod/challenge";
import { PARTICIPANT_TYPES, AGE_GROUPS } from "@/lib/constants";
import { createQuickChallengeAction } from "@/actions/challenge.actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CategoryPicker } from "@/components/category-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Challenge } from "@prisma/client";
import { Loader2 } from "lucide-react";

export function QuickChallengeForm({
  onGenerated,
  initialCustomCategories = [],
}: {
  onGenerated?: (challenge: Challenge) => void;
  initialCustomCategories?: string[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [customCategories, setCustomCategories] = useState(initialCustomCategories);

  const {
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuickChallengeInput>({
    resolver: zodResolver(QuickChallengeInputSchema),
    defaultValues: {
      participantType: "PAIR",
      ageGroup: "ADULTS",
      challengeTypes: [],
    },
  });

  const selectedTypes = watch("challengeTypes");

  function toggleType(type: string) {
    const current = selectedTypes ?? [];
    if (current.includes(type)) {
      setValue("challengeTypes", current.filter((t) => t !== type));
    } else {
      setValue("challengeTypes", [...current, type]);
    }
  }

  function onSubmit(data: QuickChallengeInput) {
    setError(null);
    startTransition(async () => {
      const result = await createQuickChallengeAction(data);
      if (!result.success) {
        setError(result.error);
        return;
      }
      onGenerated?.(result.challenge);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate a Quick Challenge</CardTitle>
        <CardDescription>
          No location needed — built for a fast, punchy YouTube Shorts / Instagram Reels clip.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <fieldset className="space-y-4">
            <legend className="font-semibold">1. Who is participating?</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Participants</Label>
                <Controller
                  name="participantType"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select participants" />
                      </SelectTrigger>
                      <SelectContent>
                        {PARTICIPANT_TYPES.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label>Age Group</Label>
                <Controller
                  name="ageGroup"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select age group" />
                      </SelectTrigger>
                      <SelectContent>
                        {AGE_GROUPS.map((a) => (
                          <SelectItem key={a.value} value={a.value}>
                            {a.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="font-semibold">2. What type of challenge do you want?</legend>
            <CategoryPicker
              customCategories={customCategories}
              onCustomCategoriesChange={setCustomCategories}
              selected={selectedTypes ?? []}
              onToggle={toggleType}
            />
            {errors.challengeTypes && (
              <p className="text-sm text-destructive">{errors.challengeTypes.message as string}</p>
            )}
          </fieldset>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isPending ? "Generating..." : "Generate Quick Challenge"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
