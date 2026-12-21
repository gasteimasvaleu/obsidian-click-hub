import { Skeleton } from "@/components/ui/skeleton";
import { FuturisticNavbar } from "@/components/FuturisticNavbar";

export const GamePlayerSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
    <FuturisticNavbar />
    <div className="mx-auto w-full max-w-4xl px-[13px] pt-[calc(env(safe-area-inset-top)+4rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)]">
      <div className="max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-[50vh] w-full rounded-xl" />
        <div className="flex gap-3">
          <Skeleton className="h-10 w-28 rounded-md" />
          <Skeleton className="h-10 w-28 rounded-md" />
        </div>
      </div>
    </div>
  </div>
);
