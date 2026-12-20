"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireResident } from "@/lib/session/resident";
import { createOccurrence } from "@/services/ocorrencias/occurrences";

export async function createResidentOccurrence(
  formData: FormData,
): Promise<ActionResult<{ id: number }>> {
  const residentId = await requireResident();
  return createOccurrence({
    formData,
    author: { kind: "morador", residentId },
  });
}
