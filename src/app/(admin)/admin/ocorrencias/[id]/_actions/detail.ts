"use server";

import type { ActionResult } from "@/lib/action-result";
import type { OccurrenceStatus, OccurrenceView } from "@/lib/domain";
import { requireStaff } from "@/lib/session/staff";
import { publishComment, removeComment } from "@/services/comentarios/comments";
import {
  cancelOccurrence,
  changeOccurrenceStatus,
  getOccurrence,
} from "@/services/ocorrencias/occurrences";

const actor = { kind: "administracao" } as const;

export async function loadAdminOccurrence(id: number): Promise<OccurrenceView> {
  await requireStaff();
  return getOccurrence(id, actor);
}

export async function commentAsAdmin(input: {
  occurrenceId: number;
  body: string;
}): Promise<ActionResult<{ id: number }>> {
  await requireStaff();
  return publishComment({ ...input, author: actor });
}

export async function removeAdminComment(input: {
  commentId: number;
}): Promise<ActionResult<{ removed: boolean }>> {
  await requireStaff();
  return removeComment({ commentId: input.commentId, author: actor });
}

export async function cancelAdminOccurrence(input: {
  id: number;
}): Promise<ActionResult<{ status: OccurrenceStatus }>> {
  await requireStaff();
  const result = await cancelOccurrence(input.id, actor);
  if (result.ok) return { success: true, data: { status: "cancelada" } };
  if (result.reason === "resolvido") {
    return { success: false, message: "A ocorrência está Resolvida." };
  }
  if (result.reason === "cancelada") {
    return { success: false, message: "A ocorrência está Cancelada." };
  }
  return { success: false, message: "Não foi possível cancelar a ocorrência." };
}

export async function changeAdminOccurrenceStatus(input: {
  id: number;
  status: string;
}): Promise<ActionResult<{ status: OccurrenceStatus }>> {
  await requireStaff();
  const result = await changeOccurrenceStatus(input.id, input.status);
  if (result.ok) return { success: true, data: { status: result.status } };
  if (result.reason === "unchanged" && result.status) {
    return { success: true, data: { status: result.status } };
  }
  if (result.reason === "cancelada") {
    return { success: false, message: "A ocorrência está Cancelada." };
  }
  return { success: false, message: "Não foi possível atualizar." };
}
