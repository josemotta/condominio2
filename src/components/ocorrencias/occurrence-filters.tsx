"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Area, ListFilters } from "@/lib/domain";
import { listHref } from "@/lib/filters";
import { CATEGORY_LABEL, STATUS_LABEL } from "@/lib/format/display";

const statusItems = [
  { value: "todos", label: "Todos" },
  { value: "pendente", label: STATUS_LABEL.pendente },
  { value: "em_analise", label: STATUS_LABEL.em_analise },
  { value: "resolvido", label: STATUS_LABEL.resolvido },
  { value: "cancelada", label: STATUS_LABEL.cancelada },
];

const categoryItems = [
  { value: "todas", label: "Todas" },
  { value: "manutencao", label: CATEGORY_LABEL.manutencao },
  { value: "ruido", label: CATEGORY_LABEL.ruido },
  { value: "limpeza", label: CATEGORY_LABEL.limpeza },
];

export function OccurrenceFilters({
  area,
  filters,
  stacked,
}: {
  area: Area;
  filters: ListFilters;
  stacked?: boolean;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(filters.status ?? "todos");
  const [category, setCategory] = useState(filters.category ?? "todas");

  useEffect(() => {
    setStatus(filters.status ?? "todos");
    setCategory(filters.category ?? "todas");
  }, [filters.status, filters.category]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.replace(
      listHref(area, {
        status: status === "todos" ? undefined : status,
        category: category === "todas" ? undefined : category,
      }),
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[1rem] border border-border bg-card p-4 shadow-[0_2px_4px_rgba(0,0,0,0.05)]">
      <FieldGroup className={stacked ? "flex flex-col gap-4" : "md:flex-row md:items-end"}>
        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select items={statusItems} value={status} onValueChange={(value) => setStatus(value ?? "todos")}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {statusItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Categoria</FieldLabel>
          <Select
            items={categoryItems}
            value={category}
            onValueChange={(value) => setCategory(value ?? "todas")}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {categoryItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Button type="submit">Filtrar</Button>
      </FieldGroup>
    </form>
  );
}
