"use server";

import type { ActionResult } from "@/lib/action-result";
import { requireStaff } from "@/lib/session/staff";
import { createResident, updateResident } from "@/services/moradores/residents";
import { fieldErrors } from "@/lib/validation/fields";
import { residentSchema, type ResidentInput } from "@/lib/validation/schemas";

async function parseResident(input: ResidentInput) {
  const parsed = residentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, result: { success: false as const, errors: fieldErrors(parsed.error) } };
  }
  return { ok: true as const, data: parsed.data };
}

export async function createResidentAction(
  input: ResidentInput,
): Promise<ActionResult<{ id: number }>> {
  await requireStaff();
  const parsed = await parseResident(input);
  if (!parsed.ok) return parsed.result;
  return createResident(parsed.data);
}

export async function updateResidentAction(
  id: number,
  input: ResidentInput,
): Promise<ActionResult<{ id: number }>> {
  await requireStaff();
  const parsed = await parseResident(input);
  if (!parsed.ok) return parsed.result;
  return updateResident(id, parsed.data);
}
