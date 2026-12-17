"use client";

import { OccurrenceDetailScreen } from "@/components/ocorrencias/occurrence-detail";
import type { OccurrenceView } from "@/lib/domain";
import {
  cancelAdminOccurrence,
  changeAdminOccurrenceStatus,
  commentAsAdmin,
  loadAdminOccurrence,
  removeAdminComment,
} from "../_actions/detail";

export function AdminOccurrenceDetail({
  occurrenceId,
  initialData,
}: {
  occurrenceId: number | null;
  initialData?: OccurrenceView;
}) {
  return (
    <OccurrenceDetailScreen
      area="admin"
      occurrenceId={occurrenceId}
      initialData={initialData}
      loadAction={loadAdminOccurrence}
      commentAction={commentAsAdmin}
      removeCommentAction={removeAdminComment}
      cancelAction={cancelAdminOccurrence}
      statusAction={changeAdminOccurrenceStatus}
    />
  );
}
