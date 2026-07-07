"use client";

import { useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GenerateChallengeInputSchema, type GenerateChallengeInput } from "@/lib/zod/challenge";
import { AREA_TYPES, PARTICIPANT_TYPES, AGE_GROUPS } from "@/lib/constants";
import { createChallengeAction } from "@/actions/challenge.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CategoryPicker } from "@/components/category-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Challenge } from "@prisma/client";
import { Loader2 } from "lucide-react";

export function ChallengeForm({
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
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GenerateChallengeInput>({
    resolver: zodResolver(GenerateChallengeInputSchema),
    defaultValues: {
      country: "",
      state: "",
      city: "",
      areaType: "URBAN",
      participantType: "SOLO",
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

  function onSubmit(data: GenerateChallengeInput) {
    setError(null);
    startTransition(async () => {
      const result = await createChallengeAction(data);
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
        <CardTitle>Generate a Challenge</CardTitle>
        <CardDescription>Answer a few questions and let AI create your next viral challenge.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Question 1: Location */}
          <fieldset className="space-y-4">
            <legend className="font-semibold">1. Where will the challenge take place?</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" placeholder="e.g. Japan" {...register("country")} />
                {errors.country && <p className="text-sm text-destructive">{errors.country.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State / Region</Label>
                <Input id="state" placeholder="e.g. Kansai" {...register("state")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City / Town</Label>
                <Input id="city" placeholder="e.g. Osaka" {...register("city")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Area Type</Label>
              <Controller
                name="areaType"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full sm:w-64">
                      <SelectValue placeholder="Select area type" />
                    </SelectTrigger>
                    <SelectContent>
                      {AREA_TYPES.map((a) => (
                        <SelectItem key={a.value} value={a.value}>
                          {a.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </fieldset>

          {/* Question 2: Participants */}
          <fieldset className="space-y-4">
            <legend className="font-semibold">2. Who is participating?</legend>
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

          {/* Question 3: Challenge Types */}
          <fieldset className="space-y-3">
            <legend className="font-semibold">3. What type of challenge do you want?</legend>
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
            {isPending ? "Generating..." : "Generate Challenge"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
