import { RefreshError } from "@/components/refresh-error";
import { parseOccurrenceId } from "@/lib/domain";
import { rethrowRedirect } from "@/lib/redirect";
import { AdminOccurrenceDetail } from "./_components/content";
import { getAdminOccurrence } from "./_data-access/get-detail";

export const metadata = { title: "Ocorrência" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  const id = parseOccurrenceId(rawId);
  if (!id) return <AdminOccurrenceDetail occurrenceId={null} />;

  try {
    const initialData = await getAdminOccurrence(id);
    return <AdminOccurrenceDetail occurrenceId={id} initialData={initialData} />;
  } catch (error) {
    rethrowRedirect(error);
    return <AdminOccurrenceDetail occurrenceId={id} />;
  }
}
