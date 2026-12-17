"use client";

import { OccurrenceForm } from "@/components/ocorrencias/occurrence-form";
import { createResidentOccurrence } from "../_actions/create";

export function NewResidentOccurrence() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Nova ocorrência</h1>
      <OccurrenceForm area="morador" action={createResidentOccurrence} />
    </div>
  );
}
