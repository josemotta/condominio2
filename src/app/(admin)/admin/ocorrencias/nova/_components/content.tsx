"use client";

import { OccurrenceForm } from "@/components/ocorrencias/occurrence-form";
import { createAdminOccurrence } from "../_actions/create";

export function NewAdminOccurrence() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Nova ocorrência</h1>
      <OccurrenceForm area="admin" action={createAdminOccurrence} />
    </div>
  );
}
