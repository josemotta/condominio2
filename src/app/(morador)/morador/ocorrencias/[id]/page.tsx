import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { parseOccurrenceId } from "@/lib/domain";
import { rethrowRedirect } from "@/lib/redirect";
import { ResidentOccurrenceDetail } from "./_components/content";
import { getResidentOccurrence } from "./_data-access/get-detail";

export const metadata = { title: "Ocorrência" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <ResidentOccurrenceDetailPage params={params} />
    </Suspense>
  );
}

async function ResidentOccurrenceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = await params;
  const id = parseOccurrenceId(rawId);
  if (!id) return <ResidentOccurrenceDetail occurrenceId={null} />;

  try {
    const initialData = await getResidentOccurrence(id);
    return <ResidentOccurrenceDetail occurrenceId={id} initialData={initialData} />;
  } catch (error) {
    rethrowRedirect(error);
    return <ResidentOccurrenceDetail occurrenceId={id} />;
  }
}
