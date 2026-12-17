import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { logDataError } from "@/lib/errors";
import { asId, type Actor } from "@/lib/domain";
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
    return { success: false, message: "Não foi possível publicar o comentário." };
  }
  if (!current.data) {
    return { success: false, message: "Esta ocorrência não existe." };
  }
  if (current.data.status === "cancelada") {
    return { success: false, message: "Não é possível comentar nesta ocorrência." };
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      occurrence_id: input.occurrenceId,
      body: parsed.data.body,
      author_kind: input.author.kind,
      resident_id: input.author.kind === "morador" ? input.author.residentId : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    logDataError(error);
    return { success: false, message: "Não foi possível publicar o comentário." };
  }
  const id = asId(data.id);
  if (!id) return { success: false, message: "Não foi possível publicar o comentário." };
  return { success: true, data: { id } };
}

export async function removeComment(input: {
  commentId: number;
  author: Actor;
}): Promise<ActionResult<{ removed: boolean }>> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("remove_comment", {
    p_id: input.commentId,
    p_author_kind: input.author.kind,
    p_resident_id: input.author.kind === "morador" ? input.author.residentId : null,
  });

  if (error) {
    logDataError(error);
    return { success: false, message: "Não foi possível cancelar o comentário." };
  }
  return { success: true, data: { removed: data === true } };
}
