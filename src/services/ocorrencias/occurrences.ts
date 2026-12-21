import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { DataLoadError, logDataError } from "@/lib/errors";
import type { ActionResult } from "@/lib/action-result";
import {
  asId,
  isCategory,
  isStatus,
  PAGE_SIZE,
  type Actor,
  type AuthorView,
  type ListFilters,
  type OccurrenceDetail,
  type OccurrenceList,
  type OccurrenceListItem,
  type OccurrenceView,
} from "@/lib/domain";
import {
  canCancelOccurrence,
  canChangeStatus,
  canComment,
  canRemoveComment,
} from "@/lib/authz/predicates";
import { occurrenceSchema } from "@/lib/validation/schemas";
import { fieldErrors } from "@/lib/validation/fields";
import { checkPhoto } from "@/lib/validation/photo";
import {
  removeOccurrencePhoto,
  signedPhotoUrl,
  uploadOccurrencePhoto,
} from "@/services/storage/photos";
import {
  applyCancel,
  applyStaffStatus,
  type CancelChange,
  type StatusChange,
} from "@/services/ocorrencias/transitions";

type ResidentEmbed = { full_name: string; unit: string } | null;

function embedResident(value: unknown): ResidentEmbed {
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== "object") return null;
  const fullName = "full_name" in row ? row.full_name : null;
  const unit = "unit" in row ? row.unit : null;
  if (typeof fullName !== "string" || typeof unit !== "string") return null;
  return { full_name: fullName, unit };
}

function authorFrom(
  authorKind: unknown,
  residentId: unknown,
  resident: ResidentEmbed
): AuthorView {
  if (authorKind === "administracao" || residentId == null) {
    return { kind: "administracao" };
  }
  return {
    kind: "morador",
    fullName: resident?.full_name ?? "Morador",
    unit: resident?.unit ?? "",
  };
}

function fileFrom(value: FormDataEntryValue | null): File | null {
  if (!(value instanceof File) || value.size === 0) return null;
  return value;
}

export async function listOccurrences(
  filters: ListFilters
): Promise<OccurrenceList> {
  const supabase = createServiceClient();
  let query = supabase
    .from("occurrences")
    .select("id, title, category, location, status, opened_at", {
      count: "exact",
    })
    .order("opened_at", { ascending: false })
    .order("id", { ascending: false });

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.category) query = query.eq("category", filters.category);

  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  const { data, count, error } = await query.range(from, to);

  if (error) {
    logDataError(error);
    throw new DataLoadError();
  }

  const items: OccurrenceListItem[] = [];
  for (const row of data ?? []) {
    const id = asId(row.id);
    if (!id || !isCategory(row.category) || !isStatus(row.status)) continue;
    items.push({
      id,
      title: String(row.title),
      category: row.category,
      location: String(row.location),
      status: row.status,
      openedAt: String(row.opened_at),
    });
  }

  const total = count ?? 0;
  let hasAny = total > 0;
  if (total === 0 && (filters.status || filters.category)) {
    const head = await supabase
      .from("occurrences")
      .select("id", { count: "exact", head: true });
    if (head.error) {
      logDataError(head.error);
      throw new DataLoadError();
    }
    hasAny = (head.count ?? 0) > 0;
  }

  return { items, total, page: filters.page, pageSize: PAGE_SIZE, hasAny };
}

export async function getOccurrence(
  id: number,
  actor: Actor
): Promise<OccurrenceView> {
  const supabase = createServiceClient();
  const occurrenceResult = await supabase
    .from("occurrences")
    .select(
      "id, title, description, category, location, status, photo_path, author_kind, resident_id, opened_at, residents(full_name, unit)"
    )
    .eq("id", id)
    .maybeSingle();

  if (occurrenceResult.error) {
    logDataError(occurrenceResult.error);
    throw new DataLoadError();
  }
  if (!occurrenceResult.data) return { kind: "missing" };

  const row = occurrenceResult.data;
  const occurrenceId = asId(row.id);
  if (
    !occurrenceId ||
    !isCategory(row.category) ||
    !isStatus(row.status) ||
    (row.author_kind !== "morador" && row.author_kind !== "administracao")
  ) {
    return { kind: "missing" };
  }

  const commentsResult = await supabase
    .from("comments")
    .select(
      "id, body, created_at, author_kind, resident_id, residents(full_name, unit)"
    )
    .eq("occurrence_id", occurrenceId)
    .is("removed_at", null)
    .order("created_at", { ascending: true });

  if (commentsResult.error) {
    logDataError(commentsResult.error);
    throw new DataLoadError();
  }

  const photo = await signedPhotoUrl(
    typeof row.photo_path === "string" ? row.photo_path : null
  );
  const residentId = asId(row.resident_id);
  const authorKind = row.author_kind;

  const occurrence: OccurrenceDetail = {
    id: occurrenceId,
    title: String(row.title),
    description: String(row.description),
    category: row.category,
    location: String(row.location),
    status: row.status,
    openedAt: String(row.opened_at),
    author: authorFrom(
      authorKind,
      row.resident_id,
      embedResident(row.residents)
    ),
    photoUrl: photo.url,
    photoUnavailable: photo.unavailable,
    comments: (commentsResult.data ?? []).flatMap((comment) => {
      const commentId = asId(comment.id);
      if (
        !commentId ||
        (comment.author_kind !== "morador" &&
          comment.author_kind !== "administracao")
      ) {
        return [];
      }
      const commentResidentId = asId(comment.resident_id);
      return [
        {
          id: commentId,
          body: String(comment.body),
          createdAt: String(comment.created_at),
          author: authorFrom(
            comment.author_kind,
            comment.resident_id,
            embedResident(comment.residents)
          ),
          canRemove: canRemoveComment(actor, {
            authorKind: comment.author_kind,
            residentId: commentResidentId,
            status: row.status,
          }),
        },
      ];
    }),
    canChangeStatus: canChangeStatus(actor, row.status),
    canCancel: canCancelOccurrence(actor, {
      authorKind,
      residentId,
      status: row.status,
    }),
    canComment: canComment(row.status),
  };

  return { kind: "found", occurrence };
}

export async function createOccurrence(input: {
  formData: FormData;
  author: Actor;
}): Promise<ActionResult<{ id: number }>> {
  const parsed = occurrenceSchema.safeParse({
    title: input.formData.get("title"),
    description: input.formData.get("description"),
    category: input.formData.get("category"),
    location: input.formData.get("location"),
  });
  if (!parsed.success) {
    return { success: false, errors: fieldErrors(parsed.error) };
  }

  const file = fileFrom(input.formData.get("photo"));
  const photoCheck = checkPhoto(
    file ? { type: file.type, size: file.size, name: file.name } : null
  );
  if (!photoCheck.ok) return { success: false, message: photoCheck.message };

  let path: string | null = null;
  if (file) {
    const uploaded = await uploadOccurrencePhoto(file);
    if (!uploaded.ok) return { success: false, message: uploaded.message };
    path = uploaded.path;
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("occurrences")
    .insert({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      location: parsed.data.location,
      photo_path: path,
      author_kind: input.author.kind,
      resident_id:
        input.author.kind === "morador" ? input.author.residentId : null,
    })
    .select("id")
    .single();

  if (error || !data) {
    logDataError(error);
    if (path) await removeOccurrencePhoto(path);
    return { success: false, message: "Não foi possível abrir a ocorrência." };
  }

  const id = asId(data.id);
  if (!id) {
    if (path) await removeOccurrencePhoto(path);
    return { success: false, message: "Não foi possível abrir a ocorrência." };
  }
  return { success: true, data: { id } };
}

async function readStatus(id: number) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("occurrences")
    .select("status")
    .eq("id", id)
    .maybeSingle();
  if (error || !data || !isStatus(data.status)) return null;
  return data.status;
}

export async function changeOccurrenceStatus(
  id: number,
  target: string
): Promise<StatusChange> {
  const supabase = createServiceClient();
  return applyStaffStatus(
    {
      async setOccurrenceStatus(occurrenceId, status) {
        const { data, error } = await supabase.rpc("set_occurrence_status", {
          p_id: occurrenceId,
          p_status: status,
        });
        if (error) {
          logDataError(error);
          return null;
        }
        return isStatus(data) ? data : null;
      },
      readStatus,
    },
    id,
    target
  );
}

export async function cancelOccurrence(
  id: number,
  actor: Actor
): Promise<CancelChange> {
  const supabase = createServiceClient();
  const authorKind = actor.kind;
  const residentId = actor.kind === "morador" ? actor.residentId : null;
  return applyCancel(
    {
      async cancelOccurrence(occurrenceId, kind, ownerId) {
        const { data, error } = await supabase.rpc("cancel_occurrence", {
          p_id: occurrenceId,
          p_author_kind: kind,
          p_resident_id: ownerId,
        });
        if (error) {
          logDataError(error);
          return null;
        }
        return isStatus(data) ? data : null;
      },
      readStatus,
    },
    id,
    authorKind,
    residentId
  );
}
