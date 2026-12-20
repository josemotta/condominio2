import { requireResident } from "@/lib/session/resident";
import { getOccurrence } from "@/services/ocorrencias/occurrences";

export async function getResidentOccurrence(id: number) {
  const residentId = await requireResident();
  return getOccurrence(id, { kind: "morador", residentId });
}
