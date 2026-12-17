import { requireStaff } from "@/lib/session/staff";
import { getOccurrence } from "@/services/ocorrencias/occurrences";

export async function getAdminOccurrence(id: number) {
  await requireStaff();
  return getOccurrence(id, { kind: "administracao" });
}
