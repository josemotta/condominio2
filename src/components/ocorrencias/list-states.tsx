import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import type { Area } from "@/lib/domain";
import { listPath, newOccurrencePath } from "@/lib/domain";

export function EmptyOccurrences({ area }: { area: Area }) {
  return (
    <Empty className="border border-border bg-card">
      <EmptyHeader>
        <EmptyTitle>Ainda não há ocorrências</EmptyTitle>
        <EmptyDescription>Abra a primeira para o condomínio acompanhar.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button nativeButton={false} render={<Link href={newOccurrencePath(area)} />}>
          Nova ocorrência
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function EmptyFilter({ area }: { area: Area }) {
  return (
    <Empty className="border border-border bg-card">
      <EmptyHeader>
        <EmptyTitle>Nada atende aos filtros</EmptyTitle>
        <EmptyDescription>Nenhuma ocorrência combina com o status e a categoria escolhidos.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" nativeButton={false} render={<Link href={listPath(area)} />}>
          Ver todas
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Empty className="border border-border bg-card">
      <EmptyHeader>
        <EmptyTitle>Não foi possível carregar</EmptyTitle>
        <EmptyDescription>Tente de novo. A lista não foi exibida.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" onClick={onRetry}>
          Tentar de novo
        </Button>
      </EmptyContent>
    </Empty>
  );
}
