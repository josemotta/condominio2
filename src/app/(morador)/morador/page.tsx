import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { firstParam, parseListQuery } from "@/lib/filters";
import { rethrowRedirect } from "@/lib/redirect";
import { ResidentOccurrenceList } from "./_components/content";
import { getResidentOccurrenceList } from "./_data-access/get-list";

export const metadata = { title: "Ocorrências" };

export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <ResidentOccurrenceListPage searchParams={searchParams} />
    </Suspense>
  );
}

async function ResidentOccurrenceListPage({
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
    const initialData = await getResidentOccurrenceList(filters);
    return <ResidentOccurrenceList filters={filters} initialData={initialData} />;
  } catch (error) {
    rethrowRedirect(error);
    return <ResidentOccurrenceList filters={filters} />;
  }
}
