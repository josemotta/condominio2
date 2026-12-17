import { Suspense } from "react";
import { AreaFallback } from "@/components/area-fallback";
import { QueryProvider } from "@/components/providers/query-provider";
import { AdminShell } from "./_components/shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <Suspense fallback={<AreaFallback />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </QueryProvider>
  );
}
