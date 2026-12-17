"use client";

import { OccurrenceListScreen } from "@/components/ocorrencias/occurrence-list";
import type { ListFilters, OccurrenceList } from "@/lib/domain";
import { listResidentOccurrences } from "../_actions/list";

export function ResidentOccurrenceList({
  filters,
  initialData,
}: {
  filters: ListFilters;
  initialData?: OccurrenceList;
}) {
  return (
    <OccurrenceListScreen
      area="morador"
      filters={filters}
      initialData={initialData}
      loadAction={listResidentOccurrences}
    />
  );
}
