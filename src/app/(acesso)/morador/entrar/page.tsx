import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { appName, condoName } from "@/lib/brand";
import { readResidentId } from "@/lib/session/resident";
import { ResidentSignInForm } from "./_components/content";

export const metadata = { title: "Entrar como morador" };

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-10">
      <p className="text-sm font-semibold text-primary">{appName()}</p>
      <h1 className="mt-2 text-3xl font-semibold">{condoName()}</h1>
      <p className="mt-2 text-muted-foreground">Informe o e-mail cadastrado pela administração.</p>
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Entrar</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Skeleton className="h-32 w-full" />}>
            <ResidentGate />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}

async function ResidentGate() {
  const residentId = await readResidentId();
  if (residentId) redirect("/morador");
  return <ResidentSignInForm />;
}
