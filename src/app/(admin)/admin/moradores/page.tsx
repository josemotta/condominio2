import { RefreshError } from "@/components/refresh-error";
import { rethrowRedirect } from "@/lib/redirect";
import { getResidentList } from "./_data-access/get-residents";
import { ResidentList } from "./_components/content";

export const metadata = { title: "Cadastro de Moradores" };

export default async function Page() {
  try {
    const residents = await getResidentList();
    return <ResidentList residents={residents} />;
  } catch (error) {
    rethrowRedirect(error);
    return <RefreshError />;
  }
}
