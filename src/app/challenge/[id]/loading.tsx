import { SiteHeader } from "@/components/site-header";
import { ChallengeCardSkeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

export default function ChallengeDetailLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 max-w-2xl mx-auto space-y-6">
        <div className="flex justify-center">
          <Spinner />
        </div>
        <ChallengeCardSkeleton />
      </main>
    </div>
  );
}
