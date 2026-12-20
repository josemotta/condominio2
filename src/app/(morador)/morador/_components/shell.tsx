import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/sign-out-button";
import { Skeleton } from "@/components/ui/skeleton";
import { condoName } from "@/lib/brand";
import { rethrowRedirect } from "@/lib/redirect";
import { requireResident } from "@/lib/session/resident";
import { getResidentIdentity } from "@/services/moradores/residents";
import { signOutResident } from "../_actions/sign-out";

export async function ResidentShell({ children }: { children: React.ReactNode }) {
  const residentId = await requireResident();
  let resident: Awaited<ReturnType<typeof getResidentIdentity>> = null;
  try {
    resident = await getResidentIdentity(residentId);
  } catch (error) {
    rethrowRedirect(error);
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-16">
        <h1 className="text-2xl font-semibold">Não foi possível carregar</h1>
        <SignOutButton action={signOutResident} />
      </main>
    );
  }

  if (!resident) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-16">
        <h1 className="text-2xl font-semibold">Cadastro não encontrado</h1>
        <p>Procure a administração. Esta identificação não corresponde a um morador.</p>
        <SignOutButton action={signOutResident} />
      </main>
    );
  }

  return (
    <div className="min-h-full">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">{condoName()}</p>
            <p className="text-lg font-semibold">{resident.fullName}</p>
            <p className="text-sm text-muted-foreground">{resident.unit}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href="/morador/ocorrencias/nova" />}>
              Nova ocorrência
            </Button>
            <SignOutButton action={signOutResident} />
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col px-4 py-6">
        <Suspense fallback={<Skeleton className="h-48 w-full" />}>{children}</Suspense>
      </main>
    </div>
  );
}
