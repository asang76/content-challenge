import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { FavoritesClient } from "./favorites-client";

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/api/auth/signin");

  const userId = (session.user as { id: string }).id;

  const favorites = await db.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { challenge: true },
  });

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Favorites</h1>
          <p className="text-muted-foreground">Your saved challenge ideas.</p>
        </div>
        <FavoritesClient initialFavorites={favorites.map((f) => f.challenge)} />
      </main>
    </div>
  );
}
