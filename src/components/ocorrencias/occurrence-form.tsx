"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/action-result";
import { detailPath, type Area } from "@/lib/domain";
import { CATEGORY_LABEL } from "@/lib/format/display";
import { rethrowRedirect } from "@/lib/redirect";
import { checkPhoto } from "@/lib/validation/photo";
import { occurrenceSchema, type OccurrenceInput } from "@/lib/validation/schemas";

const categoryItems = [
  { value: "manutencao", label: CATEGORY_LABEL.manutencao },
  { value: "ruido", label: CATEGORY_LABEL.ruido },
  { value: "limpeza", label: CATEGORY_LABEL.limpeza },
];

export function OccurrenceForm({
  area,
  action,
}: {
  area: Area;
  action: (formData: FormData) => Promise<ActionResult<{ id: number }>>;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string>();
  const form = useForm<OccurrenceInput>({
    resolver: zodResolver(occurrenceSchema),
    defaultValues: { title: "", description: "", category: "manutencao", location: "" },
  });

  async function handleSubmit(values: OccurrenceInput) {
    setFormError(undefined);
    const photoInput = document.getElementById("occurrence-photo") as HTMLInputElement | null;
    const file = photoInput?.files?.[0] ?? null;
    const photo = checkPhoto(
      file ? { type: file.type, size: file.size, name: file.name } : null,
    );
    if (!photo.ok) {
      setFormError(photo.message);
      return;
    }

    const formData = new FormData();
    formData.set("title", values.title);
    formData.set("description", values.description);
    formData.set("category", values.category);
    formData.set("location", values.location);
    if (file) formData.set("photo", file);

    try {
      const result = await action(formData);
      if (!result.success) {
        if (result.errors) {
          for (const [key, messages] of Object.entries(result.errors)) {
            if (key === "title" || key === "description" || key === "category" || key === "location") {
              form.setError(key, { message: messages[0] });
            }
          }
        }
        setFormError(result.message);
        return;
      }

      router.push(detailPath(area, result.data.id));
      router.refresh();
    } catch (error) {
      rethrowRedirect(error);
      setFormError("Não foi possível abrir a ocorrência.");
    }
  }

  const pending = form.formState.isSubmitting;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        Título, descrição, categoria e local são obrigatórios. A foto é opcional.
      </p>
      <FieldGroup>
        <Field data-invalid={form.formState.errors.title ? true : undefined}>
          <FieldLabel htmlFor="title">Título</FieldLabel>
          <Input id="title" aria-invalid={!!form.formState.errors.title} {...form.register("title")} />
          <FieldError errors={[form.formState.errors.title]} />
        </Field>
        <Field data-invalid={form.formState.errors.description ? true : undefined}>
          <FieldLabel htmlFor="description">Descrição</FieldLabel>
          <Textarea
            id="description"
            className="min-h-32"
            aria-invalid={!!form.formState.errors.description}
            {...form.register("description")}
          />
          <FieldError errors={[form.formState.errors.description]} />
        </Field>
        <Field data-invalid={form.formState.errors.category ? true : undefined}>
          <FieldLabel>Categoria</FieldLabel>
          <Controller
            name="category"
            control={form.control}
            render={({ field }) => (
              <Select
                items={categoryItems}
                value={field.value}
                onValueChange={(value) => field.onChange(value ?? "")}
              >
                <SelectTrigger className="w-full" aria-invalid={!!form.formState.errors.category}>
                  <SelectValue placeholder="Escolha a categoria" />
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
            )}
          />
          <FieldError errors={[form.formState.errors.category]} />
        </Field>
        <Field data-invalid={form.formState.errors.location ? true : undefined}>
          <FieldLabel htmlFor="location">Local</FieldLabel>
          <Input
            id="location"
            placeholder="Garagem Subsolo 2"
            aria-invalid={!!form.formState.errors.location}
            {...form.register("location")}
          />
          <FieldError errors={[form.formState.errors.location]} />
        </Field>
        <Field>
          <FieldLabel htmlFor="occurrence-photo">Foto</FieldLabel>
          <Input id="occurrence-photo" type="file" accept="image/jpeg,image/png,image/webp" />
        </Field>
      </FieldGroup>
      {formError ? <FieldError>{formError}</FieldError> : null}
      <Button type="submit" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : null}
        Abrir ocorrência
      </Button>
    </form>
  );
}
