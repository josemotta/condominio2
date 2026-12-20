import { z } from "zod";
import { OCCURRENCE_CATEGORIES } from "@/lib/domain";
import { isValidEmail } from "@/lib/validation/email";

const emailField = z
  .string()
  .trim()
  .refine(isValidEmail, "Informe um e-mail válido.");

export const residentSignInSchema = z.object({
  email: emailField,
});

export const staffSignInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Informe a senha."),
});

export const residentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Informe o nome com pelo menos 3 caracteres."),
  email: emailField,
  unit: z.string().trim().min(1, "Informe o bloco/apartamento."),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value.replace(/\D/g, "").length >= 8,
      "Informe um telefone com pelo menos 8 dígitos.",
    ),
});

export const occurrenceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(120, "O título pode ter até 120 caracteres."),
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição.")
    .max(2000, "A descrição pode ter até 2000 caracteres."),
  category: z.enum(OCCURRENCE_CATEGORIES, { error: "Escolha uma categoria." }),
  location: z
    .string()
    .trim()
    .min(1, "Informe o local.")
    .max(200, "O local pode ter até 200 caracteres."),
});

export const commentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Escreva o comentário.")
    .max(2000, "O comentário pode ter até 2000 caracteres."),
});

export type ResidentSignInInput = z.infer<typeof residentSignInSchema>;
export type StaffSignInInput = z.infer<typeof staffSignInSchema>;
export type ResidentInput = z.infer<typeof residentSchema>;
export type OccurrenceInput = z.infer<typeof occurrenceSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
