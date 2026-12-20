"use server";

import type { ActionResult } from "@/lib/action-result";
import type { OccurrenceStatus, OccurrenceView } from "@/lib/domain";
import { requireResident } from "@/lib/session/resident";
import { publishComment, removeComment } from "@/services/comentarios/comments";
import { cancelOccurrence, getOccurrence } from "@/services/ocorrencias/occurrences";

export async function loadResidentOccurrence(id: number): Promise<OccurrenceView> {
  const residentId = await requireResident();
  return getOccurrence(id, { kind: "morador", residentId });
}

export async function commentAsResident(input: {
  occurrenceId: number;
  body: string;
}): Promise<ActionResult<{ id: number }>> {
  const residentId = await requireResident();
  return publishComment({ ...input, author: { kind: "morador", residentId } });
}

export async function removeResidentComment(input: {
  commentId: number;
}): Promise<ActionResult<{ removed: boolean }>> {
  const residentId = await requireResident();
  return removeComment({ commentId: input.commentId, author: { kind: "morador", residentId } });
}

export async function cancelResidentOccurrence(input: {
  id: number;
}): Promise<ActionResult<{ status: OccurrenceStatus }>> {
  const residentId = await requireResident();
  const result = await cancelOccurrence(input.id, { kind: "morador", residentId });
  if (result.ok) return { success: true, data: { status: "cancelada" } };
  if (result.reason === "resolvido") {
    return { success: false, message: "A ocorrência está Resolvida." };
  }
  if (result.reason === "cancelada") {
    return { success: false, message: "A ocorrência está Cancelada." };
  }
  return { success: false, message: "Não foi possível cancelar a ocorrência." };
}
