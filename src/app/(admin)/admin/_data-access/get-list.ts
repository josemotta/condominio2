import { requireStaff } from "@/lib/session/staff";
import { listOccurrences } from "@/services/ocorrencias/occurrences";
import type { ListFilters } from "@/lib/domain";

export async function getAdminOccurrenceList(filters: ListFilters) {
  await requireStaff();
  return listOccurrences(filters);
}
