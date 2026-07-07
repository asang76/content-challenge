"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function requireUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) throw new Error("You must be signed in to do this.");
  return userId;
}

export async function toggleFavoriteAction(challengeId: string) {
  const userId = await requireUserId();

  const challenge = await db.challenge.findFirst({ where: { id: challengeId, userId } });
  if (!challenge) return { success: false as const, error: "Challenge not found." };

  const existing = await db.favorite.findUnique({
    where: { userId_challengeId: { userId, challengeId } },
  });

  if (existing) {
    await db.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/favorites");
    return { success: true as const, favorited: false };
  }

  await db.favorite.create({ data: { userId, challengeId } });
  revalidatePath("/favorites");
  return { success: true as const, favorited: true };
}

export async function getFavoritesAction() {
  const userId = await requireUserId();
  return db.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { challenge: true },
  });
}
