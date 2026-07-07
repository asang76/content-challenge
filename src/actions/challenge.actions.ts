"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { hasActiveSubscription, getRemainingFreeGenerationsToday, FREE_DAILY_GENERATION_LIMIT, SUBSCRIPTIONS_ENABLED } from "@/lib/subscription";
import { generateChallenge, type AnyChallengeParams } from "@/lib/agents/challengeGeneratorAgent";
import type { ChallengeOutput } from "@/lib/zod/challenge";
import {
  GenerateChallengeInputSchema,
  QuickChallengeInputSchema,
  type GenerateChallengeInput,
  type QuickChallengeInput,
} from "@/lib/zod/challenge";

async function requireUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) throw new Error("You must be signed in to do this.");
  return userId;
}

interface LocationFields {
  isQuick: boolean;
  country: string | null;
  state: string | null;
  city: string | null;
  areaType: GenerateChallengeInput["areaType"] | null;
}

async function generateAndPersist(
  userId: string,
  agentParams: AnyChallengeParams,
  location: LocationFields
) {
  const rl = checkRateLimit(userId);
  if (!rl.allowed) {
    const seconds = Math.ceil((rl.retryAfterMs ?? 0) / 1000);
    return {
      success: false as const,
      error: `You're generating challenges too quickly. Try again in ${seconds}s.`,
    };
  }

  if (SUBSCRIPTIONS_ENABLED) {
    const subscribed = await hasActiveSubscription(userId);
    if (!subscribed) {
      const remaining = await getRemainingFreeGenerationsToday(userId);
      if (remaining <= 0) {
        return {
          success: false as const,
          error: `You've used all ${FREE_DAILY_GENERATION_LIMIT} free generations for today. Subscribe for unlimited generations.`,
          rateLimited: true as const,
        };
      }
    }
  }

  const recent = await db.challenge.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 15,
    select: { title: true },
  });

  try {
    const generated: ChallengeOutput = await generateChallenge({
      ...agentParams,
      previousTitles: recent.map((c) => c.title),
    });

    const challenge = await db.challenge.create({
      data: {
        userId,
        isQuick: location.isQuick,
        country: location.country,
        state: location.state,
        city: location.city,
        areaType: location.areaType,
        participantType: agentParams.participantType,
        ageGroup: agentParams.ageGroup,
        challengeTypes: agentParams.challengeTypes,
        title: generated.title,
        category: generated.category,
        description: generated.description,
        objective: generated.objective,
        difficulty: generated.difficulty,
        duration: generated.duration,
        teamSize: generated.teamSize,
        estimatedCost: generated.estimatedCost,
        challengeSteps: generated.steps,
        completionCriteria: generated.completionCriteria,
        proofRequirements: generated.proofRequirements,
        recommendedLocations: generated.recommendedLocations,
        safetyNotes: generated.safetyNotes,
        variations: generated.variations,
        scoring: generated.scoring ?? null,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/history");
    revalidatePath("/quick");
    return { success: true as const, challenge };
  } catch (err) {
    console.error("Challenge generation failed:", err);
    return {
      success: false as const,
      error: "Something went wrong generating your challenge. Please try again.",
    };
  }
}

export async function createChallengeAction(input: GenerateChallengeInput) {
  const userId = await requireUserId();

  const parsedInput = GenerateChallengeInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { success: false as const, error: parsedInput.error.issues[0]?.message ?? "Invalid input" };
  }

  return generateAndPersist(
    userId,
    { ...parsedInput.data, mode: "FULL" },
    {
      isQuick: false,
      country: parsedInput.data.country,
      state: parsedInput.data.state || null,
      city: parsedInput.data.city || null,
      areaType: parsedInput.data.areaType,
    }
  );
}

export async function createQuickChallengeAction(input: QuickChallengeInput) {
  const userId = await requireUserId();

  const parsedInput = QuickChallengeInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { success: false as const, error: parsedInput.error.issues[0]?.message ?? "Invalid input" };
  }

  return generateAndPersist(
    userId,
    { ...parsedInput.data, mode: "QUICK" },
    { isQuick: true, country: null, state: null, city: null, areaType: null }
  );
}

export async function regenerateChallengeAction(challengeId: string) {
  const userId = await requireUserId();

  const existing = await db.challenge.findFirst({ where: { id: challengeId, userId } });
  if (!existing) return { success: false as const, error: "Challenge not found." };

  if (existing.isQuick) {
    return createQuickChallengeAction({
      participantType: existing.participantType,
      ageGroup: existing.ageGroup,
      challengeTypes: existing.challengeTypes as QuickChallengeInput["challengeTypes"],
    });
  }

  return createChallengeAction({
    country: existing.country ?? "",
    state: existing.state ?? "",
    city: existing.city ?? "",
    areaType: existing.areaType ?? "URBAN",
    participantType: existing.participantType,
    ageGroup: existing.ageGroup,
    challengeTypes: existing.challengeTypes as GenerateChallengeInput["challengeTypes"],
  });
}

export async function deleteChallengeAction(challengeId: string) {
  const userId = await requireUserId();
  await db.challenge.deleteMany({ where: { id: challengeId, userId } });
  revalidatePath("/history");
  revalidatePath("/favorites");
  return { success: true as const };
}

export async function getChallengeHistoryAction(query?: string) {
  const userId = await requireUserId();
  return db.challenge.findMany({
    where: {
      userId,
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { category: { contains: query, mode: "insensitive" } },
              { city: { contains: query, mode: "insensitive" } },
              { country: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });
}
