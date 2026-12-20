import { Skeleton } from "@/components/ui/skeleton";

export function AreaFallback() {
  return (
    <div className="flex min-h-screen flex-col gap-4 p-4 md:flex-row md:p-0">
      <Skeleton className="h-36 w-full md:h-screen md:w-60" />
      <div className="flex flex-1 flex-col gap-4 p-2 md:p-8">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}
