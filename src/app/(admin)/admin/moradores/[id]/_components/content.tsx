"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { ResidentRecord } from "@/lib/domain";
import { ResidentForm } from "../../_components/resident-form";
import { updateResidentAction } from "../../_actions/save";

export function EditResidentForm({ resident }: { resident: ResidentRecord | null }) {
  if (!resident) {
    return (
      <Empty className="border border-border bg-card">
        <EmptyHeader>
          <EmptyTitle>Este morador não existe</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" nativeButton={false} render={<Link href="/admin/moradores" />}>
            Voltar à lista
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Editar morador</h1>
        <p className="text-muted-foreground">Salvar substitui os dados. Cancelar volta sem gravar.</p>
      </div>
      <ResidentForm
        action={(input) => updateResidentAction(resident.id, input)}
        submitLabel="Salvar"
        defaultValues={{
          fullName: resident.fullName,
          email: resident.email,
          unit: resident.unit,
          phone: resident.phone,
        }}
      />
    </div>
  );
}
