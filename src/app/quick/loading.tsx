import { SiteHeader } from "@/components/site-header";
import { Skeleton, ChallengeCardSkeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

export default function QuickChallengesLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 space-y-10">
        <div className="flex items-center gap-4">
          <Spinner />
          <div className="space-y-2">
            <Skeleton className="h-8 w-56 max-w-full" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ChallengeCardSkeleton />
          <ChallengeCardSkeleton />
        </div>
      </main>
    </div>
  );
}
