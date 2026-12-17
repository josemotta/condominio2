"use client";

import { ResidentForm } from "../../_components/resident-form";
import { createResidentAction } from "../../_actions/save";

export function NewResidentForm() {
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Incluir morador</h1>
        <p className="text-muted-foreground">Os quatro campos são obrigatórios.</p>
      </div>
      <ResidentForm
        action={createResidentAction}
        submitLabel="Salvar"
        defaultValues={{ fullName: "", email: "", unit: "", phone: "" }}
      />
    </div>
  );
}
