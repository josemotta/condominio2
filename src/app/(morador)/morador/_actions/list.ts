"use server";

import type { ListFilters, OccurrenceList } from "@/lib/domain";
import { requireResident } from "@/lib/session/resident";
import { listOccurrences } from "@/services/ocorrencias/occurrences";

export async function listResidentOccurrences(filters: ListFilters): Promise<OccurrenceList> {
  await requireResident();
  return listOccurrences(filters);
}
