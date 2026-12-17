"use client";

import { OccurrenceListScreen } from "@/components/ocorrencias/occurrence-list";
import type { ListFilters, OccurrenceList } from "@/lib/domain";
import { listAdminOccurrences } from "../_actions/list";

export function AdminOccurrenceList({
  filters,
  initialData,
}: {
  filters: ListFilters;
  initialData?: OccurrenceList;
}) {
  return (
    <OccurrenceListScreen
      area="admin"
      filters={filters}
      initialData={initialData}
      loadAction={listAdminOccurrences}
    />
  );
}
