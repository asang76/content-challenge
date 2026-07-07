import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createChallengeAction } from "@/actions/challenge.actions";
import { GenerateChallengeInputSchema } from "@/lib/zod/challenge";

// This route mirrors createChallengeAction for callers that need a plain
// HTTP endpoint (e.g. external integrations) rather than a Server Action.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = GenerateChallengeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const result = await createChallengeAction(parsed.data);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ challenge: result.challenge }, { status: 201 });
}
