"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireStaff } from "@/lib/session/staff";
import { createOccurrence } from "@/services/ocorrencias/occurrences";

export async function createAdminOccurrence(
  formData: FormData,
): Promise<ActionResult<{ id: number }>> {
  await requireStaff();
  return createOccurrence({ formData, author: { kind: "administracao" } });
}
