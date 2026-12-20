"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { rethrowRedirect } from "@/lib/redirect";
import { staffSignInSchema, type StaffSignInInput } from "@/lib/validation/schemas";
import { signInAdmin } from "../_actions/sign-in";

export function StaffSignInForm() {
  const [formError, setFormError] = useState<string>();
  const form = useForm<StaffSignInInput>({
    resolver: zodResolver(staffSignInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function handleSubmit(values: StaffSignInInput) {
    setFormError(undefined);
    try {
      const result = await signInAdmin(values);
      if (!result.success) {
        if (result.errors?.email?.[0]) form.setError("email", { message: result.errors.email[0] });
        if (result.errors?.password?.[0]) {
          form.setError("password", { message: result.errors.password[0] });
        }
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
          <FieldLabel htmlFor="admin-email">E-mail</FieldLabel>
          <Input
            id="admin-email"
            type="email"
            autoComplete="username"
            aria-invalid={!!form.formState.errors.email}
            {...form.register("email")}
          />
          <FieldError errors={[form.formState.errors.email]} />
        </Field>
        <Field data-invalid={form.formState.errors.password ? true : undefined}>
          <FieldLabel htmlFor="admin-password">Senha</FieldLabel>
          <Input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!form.formState.errors.password}
            {...form.register("password")}
          />
          <FieldError errors={[form.formState.errors.password]} />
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
