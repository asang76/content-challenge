import { SiteHeader } from "@/components/site-header";
import { Skeleton, ChallengeCardSkeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

export default function HistoryLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="container py-10 space-y-6">
        <div className="flex items-center gap-4">
          <Spinner />
          <div className="space-y-2">
            <Skeleton className="h-8 w-40 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <ChallengeCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
