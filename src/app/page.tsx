import Link from "next/link";
import { appName, condoName } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10">
      <p className="text-sm font-semibold text-primary">{appName()}</p>
      <h1 className="mt-3 max-w-xl text-4xl font-semibold leading-tight">{condoName()}</h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        Registre um problema do condomínio, acompanhe o andamento e converse no próprio caso.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Morador</CardTitle>
            <CardDescription>Entre com o e-mail cadastrado pela administração.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link href="/morador/entrar" />}>
              Entrar como morador
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Administração</CardTitle>
            <CardDescription>Área do funcionário, com e-mail e senha.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" nativeButton={false} render={<Link href="/admin/entrar" />}>
              Entrar na administração
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
