"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { rethrowRedirect } from "@/lib/redirect";
import { residentSignInSchema, type ResidentSignInInput } from "@/lib/validation/schemas";
import { signInResident } from "../_actions/sign-in";

export function ResidentSignInForm() {
  const [formError, setFormError] = useState<string>();
  const form = useForm<ResidentSignInInput>({
    resolver: zodResolver(residentSignInSchema),
    defaultValues: { email: "" },
  });

  async function handleSubmit(values: ResidentSignInInput) {
    setFormError(undefined);
    try {
      const result = await signInResident(values);
      if (!result.success) {
        if (result.errors?.email?.[0]) form.setError("email", { message: result.errors.email[0] });
        setFormError(result.message);
      }
    } catch (error) {
      rethrowRedirect(error);
      setFormError("Não foi possível entrar. Tente de novo.");
    }
  }

  const pending = form.formState.isSubmitting;

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="flex flex-col gap-5">
      <FieldGroup>
        <Field data-invalid={form.formState.errors.email ? true : undefined}>
          <FieldLabel htmlFor="resident-email">E-mail</FieldLabel>
          <Input
            id="resident-email"
            type="email"
            autoComplete="username"
            aria-invalid={!!form.formState.errors.email}
            {...form.register("email")}
          />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>
      </FieldGroup>
      {formError ? <FieldError>{formError}</FieldError> : null}
      <Button type="submit" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : null}
        Entrar
      </Button>
    </form>
  );
}
