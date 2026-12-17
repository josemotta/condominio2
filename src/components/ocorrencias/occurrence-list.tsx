"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { OccurrenceFilters } from "@/components/ocorrencias/occurrence-filters";
import { EmptyFilter, EmptyOccurrences, LoadError } from "@/components/ocorrencias/list-states";
import { OccurrencePager } from "@/components/ocorrencias/pager";
import { StatusBadge } from "@/components/ocorrencias/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  detailPath,
  type Area,
  type ListFilters,
  type OccurrenceList,
} from "@/lib/domain";
import { CATEGORY_LABEL, formatListDate, formatOccurrenceCode } from "@/lib/format/display";

export function OccurrenceListScreen({
  area,
  filters,
  initialData,
  loadAction,
}: {
  area: Area;
  filters: ListFilters;
  initialData?: OccurrenceList;
  loadAction: (filters: ListFilters) => Promise<OccurrenceList>;
}) {
  const query = useQuery({
    queryKey: [
      "occurrences",
      area,
      filters.status ?? "todos",
      filters.category ?? "todas",
      filters.page,
    ],
    queryFn: () => loadAction(filters),
    initialData,
  });

  const list = query.data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold md:text-3xl">
            {area === "admin" ? "Gestão de Ocorrências" : "Ocorrências"}
          </h1>
          <p className="text-muted-foreground">
            {area === "admin"
              ? "Acompanhe as solicitações do condomínio."
              : "Todas as ocorrências do condomínio, da mais recente para a mais antiga."}
          </p>
        </div>
      </div>

      <OccurrenceFilters area={area} filters={filters} stacked={area === "morador"} />

      {query.isPending ? <Skeleton className="h-48 w-full" /> : null}
      {query.isError ? <LoadError onRetry={() => void query.refetch()} /> : null}

      {list && list.total === 0 && !list.hasAny ? <EmptyOccurrences area={area} /> : null}
      {list && list.total === 0 && list.hasAny ? <EmptyFilter area={area} /> : null}

      {list && list.items.length > 0 && area === "admin" ? <AdminTable items={list.items} /> : null}
      {list && list.items.length > 0 && area === "morador" ? (
        <ResidentCards items={list.items} />
      ) : null}

      {list && list.total > 0 ? (
        <OccurrencePager area={area} filters={filters} list={list} />
      ) : null}
    </div>
  );
}

function AdminTable({ items }: { items: OccurrenceList["items"] }) {
  return (
    <div className="rounded-[1rem] border border-border bg-card shadow-[0_2px_4px_rgba(0,0,0,0.05)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Categoria / Título</TableHead>
            <TableHead>Local</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium text-primary">
                {formatOccurrenceCode(item.id)}
              </TableCell>
              <TableCell>
                <span className="block font-medium">{item.title}</span>
                <span className="text-muted-foreground">{CATEGORY_LABEL[item.category]}</span>
              </TableCell>
              <TableCell>{item.location}</TableCell>
              <TableCell>{formatListDate(item.openedAt)}</TableCell>
              <TableCell>
                <StatusBadge status={item.status} />
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={detailPath("admin", item.id)} />}
                >
                  Abrir
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ResidentCards({ items }: { items: OccurrenceList["items"] }) {
  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => (
        <Link key={item.id} href={detailPath("morador", item.id)} className="block">
          <Card className="gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-primary">{formatOccurrenceCode(item.id)}</p>
              <StatusBadge status={item.status} />
            </div>
            <div>
              <p className="text-lg font-semibold">{item.title}</p>
              <p className="text-sm text-muted-foreground">{CATEGORY_LABEL[item.category]}</p>
            </div>
            <p>{item.location}</p>
            <p className="text-sm text-muted-foreground">{formatListDate(item.openedAt)}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}
