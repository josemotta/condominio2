import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ResidentRecord } from "@/lib/domain";

export function ResidentList({ residents }: { residents: ResidentRecord[] }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold md:text-3xl">Cadastro de Moradores</h1>
          <p className="text-muted-foreground">Nome, e-mail, bloco/apartamento e telefone.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/admin/moradores/novo" />}>
          Incluir morador
        </Button>
      </div>
      {residents.length === 0 ? (
        <Empty className="border border-border bg-card">
          <EmptyHeader>
            <EmptyTitle>Ainda não há moradores</EmptyTitle>
            <EmptyDescription>Cadastre o primeiro morador para ele entrar com o e-mail.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button nativeButton={false} render={<Link href="/admin/moradores/novo" />}>
              Cadastrar morador
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="rounded-[1rem] border border-border bg-card shadow-[0_2px_4px_rgba(0,0,0,0.05)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Bloco/apartamento</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {residents.map((resident) => (
                <TableRow key={resident.id}>
                  <TableCell className="font-medium">{resident.fullName}</TableCell>
                  <TableCell>{resident.email}</TableCell>
                  <TableCell>{resident.unit}</TableCell>
                  <TableCell>{resident.phone}</TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      nativeButton={false}
                      render={<Link href={`/admin/moradores/${resident.id}`} />}
                    >
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
