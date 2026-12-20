import { Suspense } from "react";
import { RefreshError } from "@/components/refresh-error";
import { Skeleton } from "@/components/ui/skeleton";
import { rethrowRedirect } from "@/lib/redirect";
import { getResidentList } from "./_data-access/get-residents";
import { ResidentList } from "./_components/content";

export const metadata = { title: "Cadastro de Moradores" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <ResidentListPage />
    </Suspense>
  );
}

async function ResidentListPage() {
  try {
    const residents = await getResidentList();
    return <ResidentList residents={residents} />;
  } catch (error) {
    rethrowRedirect(error);
    return <RefreshError />;
  }
}
