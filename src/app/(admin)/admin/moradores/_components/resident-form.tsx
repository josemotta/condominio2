"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResult } from "@/lib/action-result";
import { residentSchema, type ResidentInput } from "@/lib/validation/schemas";

export function ResidentForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (input: ResidentInput) => Promise<ActionResult<{ id: number }>>;
  defaultValues: ResidentInput;
  submitLabel: string;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string>();
  const form = useForm<ResidentInput>({
    resolver: zodResolver(residentSchema),
    defaultValues,
  });

  async function handleSubmit(values: ResidentInput) {
    setFormError(undefined);
    const result = await action(values);
    if (!result.success) {
      if (result.errors) {
        for (const [key, messages] of Object.entries(result.errors)) {
          if (key === "fullName" || key === "email" || key === "unit" || key === "phone") {
            form.setError(key, { message: messages[0] });
          }
        }
      }
      setFormError(result.message);
      return;
    }
    router.push("/admin/moradores");
    router.refresh();
  }

  const pending = form.formState.isSubmitting;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <Field data-invalid={form.formState.errors.fullName ? true : undefined}>
          <FieldLabel htmlFor="fullName">Nome completo</FieldLabel>
          <Input id="fullName" aria-invalid={!!form.formState.errors.fullName} {...form.register("fullName")} />
          <FieldError errors={[form.formState.errors.fullName]} />
        </Field>
        <Field data-invalid={form.formState.errors.email ? true : undefined}>
          <FieldLabel htmlFor="email">E-mail</FieldLabel>
          <Input id="email" type="email" aria-invalid={!!form.formState.errors.email} {...form.register("email")} />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>
        <Field data-invalid={form.formState.errors.unit ? true : undefined}>
          <FieldLabel htmlFor="unit">Bloco/apartamento</FieldLabel>
          <Input
            id="unit"
            placeholder="Apt 402, Bloco C"
            aria-invalid={!!form.formState.errors.unit}
            {...form.register("unit")}
          />
          <FieldError errors={[form.formState.errors.unit]} />
        </Field>
        <Field data-invalid={form.formState.errors.phone ? true : undefined}>
          <FieldLabel htmlFor="phone">Telefone</FieldLabel>
          <Input id="phone" aria-invalid={!!form.formState.errors.phone} {...form.register("phone")} />
          <FieldError errors={[form.formState.errors.phone]} />
        </Field>
      </FieldGroup>
      {formError ? <FieldError>{formError}</FieldError> : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : null}
          {submitLabel}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/admin/moradores" />}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
