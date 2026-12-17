"use client";

import { OccurrenceDetailScreen } from "@/components/ocorrencias/occurrence-detail";
import type { OccurrenceView } from "@/lib/domain";
import {
  cancelResidentOccurrence,
  commentAsResident,
  loadResidentOccurrence,
  removeResidentComment,
} from "../_actions/detail";

export function ResidentOccurrenceDetail({
  occurrenceId,
  initialData,
}: {
  occurrenceId: number | null;
  initialData?: OccurrenceView;
}) {
  return (
    <OccurrenceDetailScreen
      area="morador"
      occurrenceId={occurrenceId}
      initialData={initialData}
      loadAction={loadResidentOccurrence}
      commentAction={commentAsResident}
      removeCommentAction={removeResidentComment}
      cancelAction={cancelResidentOccurrence}
    />
  );
}
