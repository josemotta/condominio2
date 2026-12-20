import { Suspense } from "react";
import { asId } from "@/lib/domain";
import { rethrowRedirect } from "@/lib/redirect";
import { RefreshError } from "@/components/refresh-error";
import { Skeleton } from "@/components/ui/skeleton";
import { getResidentRecord } from "../_data-access/get-residents";
import { EditResidentForm } from "./_components/content";

export const metadata = { title: "Editar morador" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full" />}>
      <EditResidentPage params={params} />
    </Suspense>
  );
}

async function EditResidentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  const id = asId(rawId);
  if (!id) return <EditResidentForm resident={null} />;

  try {
    const resident = await getResidentRecord(id);
    return <EditResidentForm resident={resident} />;
  } catch (error) {
    rethrowRedirect(error);
    return <RefreshError />;
  }
}
