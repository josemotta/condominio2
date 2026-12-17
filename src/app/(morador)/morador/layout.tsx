import { Suspense } from "react";
import { AreaFallback } from "@/components/area-fallback";
import { QueryProvider } from "@/components/providers/query-provider";
import { ResidentShell } from "./_components/shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <Suspense fallback={<AreaFallback />}>
        <ResidentShell>{children}</ResidentShell>
      </Suspense>
    </QueryProvider>
  );
}
