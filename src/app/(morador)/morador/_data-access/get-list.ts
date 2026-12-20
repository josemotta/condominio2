import type { ListFilters } from "@/lib/domain";
import { requireResident } from "@/lib/session/resident";
import { listOccurrences } from "@/services/ocorrencias/occurrences";

export async function getResidentOccurrenceList(filters: ListFilters) {
  await requireResident();
  return listOccurrences(filters);
}
