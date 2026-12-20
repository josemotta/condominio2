import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Area, ListFilters, OccurrenceList } from "@/lib/domain";
import { listHref, pageCount } from "@/lib/filters";
import { showingLabel } from "@/lib/format/display";

export function OccurrencePager({
  area,
  filters,
  list,
}: {
  area: Area;
  filters: ListFilters;
  list: OccurrenceList;
}) {
  const pages = pageCount(list.total);
  const previous = list.page > 1 ? list.page - 1 : null;
  const next = list.page < pages ? list.page + 1 : null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">{showingLabel(list)}</p>
      <div className="flex gap-2">
        {previous ? (
          <Button variant="outline" nativeButton={false} render={<Link href={listHref(area, { ...filters, page: previous })} />}>
            Anterior
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Anterior
          </Button>
        )}
        {next ? (
          <Button variant="outline" nativeButton={false} render={<Link href={listHref(area, { ...filters, page: next })} />}>
            Próxima
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Próxima
          </Button>
        )}
      </div>
    </div>
  );
}
