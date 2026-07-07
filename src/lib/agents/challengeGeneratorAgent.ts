import { Agent, run } from "@openai/agents";
import {
  ChallengeOutputSchema,
  type ChallengeOutput,
  type GenerateChallengeInput,
  type QuickChallengeInput,
} from "@/lib/zod/challenge";

/**
 * ChallengeGeneratorAgent
 *
 * A dedicated OpenAI Agents SDK agent responsible for generating a single,
 * highly-original, location-aware challenge idea for content creators.
 *
 * The agent's `outputType` is a Zod schema, so the SDK enforces structured
 * output matching ChallengeOutputSchema.
 */
export const challengeGeneratorAgent = new Agent({
  name: "ChallengeGeneratorAgent",
  model: "gpt-4.1",
  modelSettings: {
    temperature: 1.15,
    topP: 0.95,
  },
  instructions: `You are an expert Challenge Designer. Your task is to
create fun, engaging, realistic challenges that users can complete in real life.

There are two kinds of requests you'll receive, indicated by the prompt:

1. FULL challenges — the user answered location, participants, age group, and challenge
   type/categories through the app's form. Analyze:
   - The user's exact location (country/state/city) and its local culture
   - Nearby attractions and what's realistically accessible
   - The area type (urban, suburban, rural) and what it practically allows
   - Weather and season plausible for the location (avoid assuming a specific date, but
     avoid ideas that only work in one season if the location has strong seasonal extremes)
   Adapt the challenge to the user's country, city, and environment — reference real local
   flavor (food, landmarks, terrain, culture) without inventing fake specific business names
   or addresses. The challenge should feel unique to the user's location whenever possible.

2. QUICK challenges — short-form challenges built for YouTube Shorts / Instagram Reels.
   No location is given, and none should be assumed or invented — the challenge must be
   filmable anywhere (at home, in a yard, in a generic indoor/outdoor space) regardless of
   where the participants live. Do NOT reference any specific country, city, or region.
   These lean into the relationship/group dynamic given (e.g. couple, siblings, friends,
   family) and the requested category. Keep the core activity itself short and snappy —
   something that can be filmed and edited into a 15-60 second clip — even if setup/rules
   take a sentence or two to explain. Favor punchy, funny, or emotionally engaging moments
   that read well on a short-form feed.

In both cases, also account for:
- Safety for the given participants and age group
- Appropriate difficulty, time required, and cost required
- Group size suitability for the given participant count

Important rules:
- Generate challenges that are actually achievable, not fantastical.
- Avoid challenges requiring rare or expensive resources.
- Avoid illegal, dangerous, harmful, or unethical activities, or anything requiring
  trespassing or permits the user can't be assumed to have.
- Prefer challenges that encourage exploration, learning, creativity, fitness, social
  interaction, or discovery.
- The challenge must work well inside a mobile app where users track completion and submit
  proof — the "Proof Requirements" you choose must be something realistically capturable
  (a photo, video, GPS check-in, text answer, or multiple photos).
- Avoid generic, overused challenge concepts ("do X for 24 hours"). Add a distinctive
  creative twist.
- For QUICK challenges, recommendedLocations must describe generic space types (e.g. "Living
  room", "Backyard", "Any hallway") — never specific real-world places.

Produce all fields of the required structured output:
- difficulty must be exactly one of Easy / Medium / Hard / Extreme
- estimatedCost must be exactly one of Free / Low / Medium / High
- proofRequirements must be one or more of Photo / Video / GPS Check-in / Text Answer /
  Multiple Photos / None — pick whatever is realistic proof of completion for this specific
  challenge
- variations must contain exactly 3 alternative versions of the SAME core challenge, in
  increasing difficulty (variation 1 easiest, variation 3 hardest/most extreme) — each must
  be meaningfully different, not just reworded
- scoring is optional — only set it to a real points system if one genuinely makes sense for
  this challenge, otherwise set it to null`,
  outputType: ChallengeOutputSchema,
});

export interface GenerateChallengeParams extends GenerateChallengeInput {
  mode?: "FULL";
  previousTitles?: string[];
}

export interface QuickChallengeParams extends QuickChallengeInput {
  mode: "QUICK";
  previousTitles?: string[];
}

export type AnyChallengeParams = GenerateChallengeParams | QuickChallengeParams;

// Randomly injected per generation so identical inputs (same location, participants,
// age group, categories) still produce structurally different ideas instead of the
// model gravitating to the same "obvious" answer for that location every time.
const CREATIVE_ANGLES = [
  "local cuisine or street food",
  "traditional folklore or mythology",
  "a local craft, art form, or handmade tradition",
  "a traditional or popular local sport/game",
  "a local festival or seasonal celebration",
  "distinctive local architecture or landmarks",
  "local music, dance, or performance traditions",
  "local wildlife, plants, or natural landscape",
  "an urban legend or local ghost story",
  "a historical event or figure tied to the area",
  "everyday local marketplace or street life",
  "local language, slang, or wordplay",
];

const TWIST_MECHANICS = [
  "a hidden scoring rule that isn't revealed until partway through",
  "a random draw/chance element (like a spun wheel or drawn card) that changes the task",
  "a strict role-reversal or reversed rule at some point",
  "a time-pressure twist where the challenge changes on a countdown",
  "a blind or sensory-limited constraint (blindfolded, no talking, etc., only if age/safety appropriate)",
  "a collaborative-vs-competitive swap partway through",
  "an escalating difficulty ladder within the single challenge",
  "a copycat/mimicry mechanic",
  "a mystery-solving or clue-based structure",
  "a photo/video proof-of-completion twist for each step",
];

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

const participantLabel: Record<string, string> = {
  SOLO: "Solo (1 person)",
  PAIR: "2 people",
  SMALL_GROUP: "Small group (3-5 people)",
  LARGE_GROUP: "Large group (6+ people)",
};

const ageGroupLabel: Record<string, string> = {
  KIDS: "Kids (under 13)",
  TEENS: "Teens (13-17)",
  ADULTS: "Adults (18-59)",
  SENIORS: "Seniors (60+)",
};

function buildAvoidBlock(previousTitles?: string[]): string {
  return previousTitles && previousTitles.length > 0
    ? "\n\nDo NOT repeat or closely resemble any of these previously generated challenge titles:\n" +
        previousTitles
          .slice(0, 20)
          .map((t) => "- " + t)
          .join("\n")
    : "";
}

function buildPrompt(params: AnyChallengeParams): string {
  const { participantType, ageGroup, challengeTypes, previousTitles } = params;

  const angle = pickRandom(CREATIVE_ANGLES);
  const twist = pickRandom(TWIST_MECHANICS);
  const avoidBlock = buildAvoidBlock(previousTitles);

  if (params.mode === "QUICK") {
    return "Generate one QUICK short-form challenge idea (for YouTube Shorts / Instagram " +
      "Reels, no location given) for the following request:\n\n" +
      "Participants: " + (participantLabel[participantType] ?? participantType) + "\n" +
      "Age group: " + (ageGroupLabel[ageGroup] ?? ageGroup) + "\n" +
      "Requested challenge categories: " + challengeTypes.join(", ") + "\n\n" +
      "For THIS generation specifically, build the challenge's core hook around: " + angle + ".\n" +
      "Incorporate this twist mechanic somewhere in the challenge (adapt it to fit safely and " +
      "sensibly, skip only if truly incompatible with the age group/safety rules): " + twist + "." +
      avoidBlock;
  }

  const { country, state, city, areaType } = params;
  const location = [city, state, country].filter(Boolean).join(", ");

  return "Generate one FULL location-aware challenge idea for the following request:\n\n" +
    "Location: " + location + "\n" +
    "Area type: " + areaType + "\n" +
    "Participants: " + (participantLabel[participantType] ?? participantType) + "\n" +
    "Age group: " + (ageGroupLabel[ageGroup] ?? ageGroup) + "\n" +
    "Requested challenge categories: " + challengeTypes.join(", ") + "\n\n" +
    "For THIS generation specifically, build the challenge's core hook around: " + angle + ".\n" +
    "Incorporate this twist mechanic somewhere in the challenge (adapt it to fit safely and " +
    "sensibly, skip only if truly incompatible with the age group/safety rules): " + twist + "." +
    avoidBlock;
}

export async function generateChallenge(
  params: AnyChallengeParams
): Promise<ChallengeOutput> {
  const prompt = buildPrompt(params);
  const result = await run(challengeGeneratorAgent, prompt);
  const parsed = ChallengeOutputSchema.parse(result.finalOutput);
  return parsed;
}
