import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { firstParam, parseListQuery } from "@/lib/filters";
import { rethrowRedirect } from "@/lib/redirect";
import { getAdminOccurrenceList } from "./_data-access/get-list";
import { AdminOccurrenceList } from "./_components/content";

export const metadata = { title: "Ocorrências" };

export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <AdminOccurrenceListPage searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminOccurrenceListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseListQuery({
    status: firstParam(params.status),
    categoria: firstParam(params.categoria),
    pagina: firstParam(params.pagina),
  });

  try {
    const initialData = await getAdminOccurrenceList(filters);
    return <AdminOccurrenceList filters={filters} initialData={initialData} />;
  } catch (error) {
    rethrowRedirect(error);
    return <AdminOccurrenceList filters={filters} />;
  }
}
