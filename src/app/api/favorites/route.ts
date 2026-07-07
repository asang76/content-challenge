import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { toggleFavoriteAction } from "@/actions/favorite.actions";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body?.challengeId) {
    return NextResponse.json({ error: "challengeId is required" }, { status: 400 });
  }

  const result = await toggleFavoriteAction(body.challengeId);
  return NextResponse.json(result);
}
