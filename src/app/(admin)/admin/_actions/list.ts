"use server";

import type { ListFilters, OccurrenceList } from "@/lib/domain";
import { requireStaff } from "@/lib/session/staff";
import { listOccurrences } from "@/services/ocorrencias/occurrences";

export async function listAdminOccurrences(filters: ListFilters): Promise<OccurrenceList> {
  await requireStaff();
  return listOccurrences(filters);
}
