"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { AddCustomCategorySchema } from "@/lib/zod/challenge";

async function requireUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) throw new Error("You must be signed in to do this.");
  return userId;
}

export async function getCustomCategoriesAction(): Promise<string[]> {
  const userId = await requireUserId();
  const categories = await db.customCategory.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { name: true },
  });
  return categories.map((c) => c.name);
}

export async function addCustomCategoryAction(input: { name: string }) {
  const userId = await requireUserId();

  const parsed = AddCustomCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0]?.message ?? "Invalid category" };
  }

  const name = parsed.data.name.trim();
  if (!name) {
    return { success: false as const, error: "Category name is required" };
  }

  await db.customCategory.upsert({
    where: { userId_name: { userId, name } },
    create: { userId, name },
    update: {},
  });

  revalidatePath("/dashboard");
  revalidatePath("/quick");
  return { success: true as const, name };
}

export async function deleteCustomCategoryAction(name: string) {
  const userId = await requireUserId();
  await db.customCategory.deleteMany({ where: { userId, name } });
  revalidatePath("/dashboard");
  revalidatePath("/quick");
  return { success: true as const };
}
