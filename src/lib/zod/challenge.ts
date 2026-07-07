import { z } from "zod";

export const AreaTypeEnum = z.enum(["URBAN", "SUBURBAN", "RURAL"]);
export const ParticipantTypeEnum = z.enum([
  "SOLO",
  "PAIR",
  "SMALL_GROUP",
  "LARGE_GROUP",
]);

export const AgeGroupEnum = z.enum(["KIDS", "TEENS", "ADULTS", "SENIORS"]);

// Challenge categories are an open set: the built-in list lives in src/lib/constants.ts,
// and users can add their own custom categories (persisted per-user via CustomCategory),
// so this only validates that each entry is a non-empty, reasonably-sized string.
const ChallengeCategorySchema = z.string().min(1).max(60);

// Input schema — validated when the form is submitted / server action is called.
export const GenerateChallengeInputSchema = z.object({
  country: z.string().min(1, "Country is required").max(100),
  state: z.string().max(100).optional().or(z.literal("")),
  city: z.string().max(100).optional().or(z.literal("")),
  areaType: AreaTypeEnum,
  participantType: ParticipantTypeEnum,
  ageGroup: AgeGroupEnum,
  challengeTypes: z
    .array(ChallengeCategorySchema)
    .min(1, "Select at least one challenge type"),
});

export type GenerateChallengeInput = z.infer<typeof GenerateChallengeInputSchema>;

// Quick Challenge input — for the short-form (YouTube Shorts / Instagram Reels) generator.
// No location fields: these challenges are designed to be filmable anywhere.
export const QuickChallengeInputSchema = z.object({
  participantType: ParticipantTypeEnum,
  ageGroup: AgeGroupEnum,
  challengeTypes: z
    .array(ChallengeCategorySchema)
    .min(1, "Select at least one challenge type"),
});

export type QuickChallengeInput = z.infer<typeof QuickChallengeInputSchema>;

export const AddCustomCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(60),
});

export const DifficultyEnum = z.enum(["Easy", "Medium", "Hard", "Extreme"]);
export const EstimatedCostEnum = z.enum(["Free", "Low", "Medium", "High"]);
export const ProofRequirementEnum = z.enum([
  "Photo",
  "Video",
  "GPS Check-in",
  "Text Answer",
  "Multiple Photos",
  "None",
]);

export const ChallengeVariationSchema = z.object({
  title: z.string(),
  description: z.string(),
});

// Structured output schema — this is what the ChallengeGeneratorAgent must return.
// It is passed to the Agent as its `outputType`, so the model's structured output
// is guaranteed (and re-validated) against this same schema.
export const ChallengeOutputSchema = z.object({
  title: z.string(),
  category: z.string(),
  description: z.string(),
  objective: z.string(),
  difficulty: DifficultyEnum,
  duration: z.string(),
  teamSize: z.string(),
  estimatedCost: EstimatedCostEnum,
  steps: z.array(z.string()),
  completionCriteria: z.string(),
  proofRequirements: z.array(ProofRequirementEnum).min(1),
  recommendedLocations: z.array(z.string()),
  safetyNotes: z.string(),
  variations: z.array(ChallengeVariationSchema).length(3),
  scoring: z.string().nullable(),
});

export type ChallengeOutput = z.infer<typeof ChallengeOutputSchema>;
export type ChallengeVariation = z.infer<typeof ChallengeVariationSchema>;
