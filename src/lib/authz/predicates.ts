import type { Actor, AuthorKind, OccurrenceStatus } from "@/lib/domain";

export function canChangeStatus(
  actor: Actor,
  status: OccurrenceStatus
): boolean {
  return actor.kind === "administracao" && status !== "cancelada";
}

export function canCancelOccurrence(
  actor: Actor,
  occurrence: {
    authorKind: AuthorKind;
    residentId: number | null;
    status: OccurrenceStatus;
  }
): boolean {
  if (occurrence.status !== "pendente" && occurrence.status !== "em_analise") {
    return false;
  }
  if (actor.kind === "administracao") {
    return occurrence.authorKind === "administracao";
  }
  return (
    occurrence.authorKind === "morador" &&
    occurrence.residentId === actor.residentId
  );
}

export function canRemoveComment(
  actor: Actor,
  comment: {
    authorKind: AuthorKind;
    residentId: number | null;
    status: OccurrenceStatus;
  }
): boolean {
  if (comment.status !== "pendente" && comment.status !== "em_analise") {
    return false;
  }
  if (actor.kind === "administracao") {
    return comment.authorKind === "administracao";
  }
  return (
    comment.authorKind === "morador" && comment.residentId === actor.residentId
  );
}

export function canComment(status: OccurrenceStatus): boolean {
  return status !== "cancelada";
}
