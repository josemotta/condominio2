import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { logDataError } from "@/lib/errors";
import { asId, isStatus, type Actor } from "@/lib/domain";
import type { ActionResult } from "@/lib/action-result";
import { commentSchema } from "@/lib/validation/schemas";
import { fieldErrors } from "@/lib/validation/fields";

export async function publishComment(input: {
  occurrenceId: number;
  body: string;
  author: Actor;
}): Promise<ActionResult<{ id: number }>> {
  const parsed = commentSchema.safeParse({ body: input.body });
  if (!parsed.success) {
    return { success: false, errors: fieldErrors(parsed.error) };
  }

  const supabase = createServiceClient();
  const current = await supabase
    .from("occurrences")
    .select("status")
    .eq("id", input.occurrenceId)
    .maybeSingle();

  if (current.error) {
    logDataError(current.error);
    return {
      success: false,
      message: "Não foi possível publicar o comentário.",
    };
  }
  if (!current.data) {
    return { success: false, message: "Esta ocorrência não existe." };
  }
  if (current.data.status === "cancelada") {
    return {
      success: false,
      message: "Não é possível comentar nesta ocorrência.",
    };
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      occurrence_id: input.occurrenceId,
      body: parsed.data.body,
      author_kind: input.author.kind,
      resident_id:
        input.author.kind === "morador" ? input.author.residentId : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    logDataError(error);
    return {
      success: false,
      message: "Não foi possível publicar o comentário.",
    };
  }
  const id = asId(data.id);
  if (!id)
    return {
      success: false,
      message: "Não foi possível publicar o comentário.",
    };
  return { success: true, data: { id } };
}

const REMOVE_FAILED = "Não foi possível cancelar o comentário.";
const REMOVE_BLOCKED_STATUS =
  "Não é possível cancelar o comentário neste status.";

function isCommentAuthor(
  author: Actor,
  comment: { author_kind: unknown; resident_id: unknown }
): boolean {
  if (author.kind === "administracao") {
    return comment.author_kind === "administracao";
  }
  return (
    comment.author_kind === "morador" &&
    asId(comment.resident_id) === author.residentId
  );
}

export async function removeComment(input: {
  commentId: number;
  author: Actor;
}): Promise<ActionResult<{ removed: boolean }>> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("remove_comment", {
    p_id: input.commentId,
    p_author_kind: input.author.kind,
    p_resident_id:
      input.author.kind === "morador" ? input.author.residentId : null,
  });

  if (error) {
    logDataError(error);
    return { success: false, message: REMOVE_FAILED };
  }
  if (data === true) {
    return { success: true, data: { removed: true } };
  }

  const commentResult = await supabase
    .from("comments")
    .select("occurrence_id, removed_at, author_kind, resident_id")
    .eq("id", input.commentId)
    .maybeSingle();

  if (commentResult.error) {
    logDataError(commentResult.error);
    return { success: false, message: REMOVE_FAILED };
  }
  if (!commentResult.data) {
    return { success: false, message: REMOVE_FAILED };
  }
  if (commentResult.data.removed_at) {
    return { success: true, data: { removed: false } };
  }
  if (!isCommentAuthor(input.author, commentResult.data)) {
    return { success: false, message: REMOVE_FAILED };
  }

  const occurrenceId = asId(commentResult.data.occurrence_id);
  if (!occurrenceId) {
    return { success: false, message: REMOVE_FAILED };
  }

  const occurrenceResult = await supabase
    .from("occurrences")
    .select("status")
    .eq("id", occurrenceId)
    .maybeSingle();

  if (
    occurrenceResult.error ||
    !occurrenceResult.data ||
    !isStatus(occurrenceResult.data.status)
  ) {
    logDataError(occurrenceResult.error);
    return { success: false, message: REMOVE_FAILED };
  }
  if (
    occurrenceResult.data.status === "resolvido" ||
    occurrenceResult.data.status === "cancelada"
  ) {
    return { success: false, message: REMOVE_BLOCKED_STATUS };
  }
  return { success: false, message: REMOVE_FAILED };
}
