// Kill switch for the whole subscriptions/paywall feature. When false, generation is
// unlimited for everyone and subscription UI (Pricing nav link) is hidden. Flip back to
// true to re-enable the daily free-tier limit and paywall without touching anything else.
export const SUBSCRIPTIONS_ENABLED = false;

export const CHALLENGE_CATEGORIES = [
  "Adventure",
  "Travel",
  "Food",
  "Fitness",
  "Social",
  "Photography",
  "Nature",
  "Exploration",
  "Mystery",
  "Skill-Based",
  "Educational",
  "Budget-Friendly",
  "Family-Friendly",
  "Competitive",
  "Indoor games",
  "outdoor games",
  "home-based challenges",
  "family-oriented activities",
  "Couple Challenges",
  "Brother-Sister Challenges",
  "Silly Challenges",
  "Card Game Challenges",
  "Random",
] as const;

export const AREA_TYPES = [
  { value: "URBAN", label: "Urban" },
  { value: "SUBURBAN", label: "Suburban" },
  { value: "RURAL", label: "Rural" },
] as const;

export const PARTICIPANT_TYPES = [
  { value: "SOLO", label: "Solo" },
  { value: "PAIR", label: "2 People" },
  { value: "SMALL_GROUP", label: "Small Group (3-5)" },
  { value: "LARGE_GROUP", label: "Large Group (6+)" },
] as const;

export const AGE_GROUPS = [
  { value: "KIDS", label: "Kids (under 13)" },
  { value: "TEENS", label: "Teens (13-17)" },
  { value: "ADULTS", label: "Adults (18-59)" },
  { value: "SENIORS", label: "Seniors (60+)" },
] as const;

// Display-only plan metadata safe to import from client components.
// The real Stripe price IDs live server-side in src/lib/stripe.ts.
export const PRICING_PLANS = [
  { value: "WEEKLY", label: "1 Week", priceDisplay: "$9.99", interval: "week" },
  { value: "MONTHLY", label: "1 Month", priceDisplay: "$25.00", interval: "month" },
  { value: "YEARLY", label: "1 Year", priceDisplay: "$225.00", interval: "year" },
] as const;
