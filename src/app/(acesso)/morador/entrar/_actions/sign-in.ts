"use server";

import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";
import { rethrowRedirect } from "@/lib/redirect";
import { getResidentSession } from "@/lib/session/resident";
import { findResidentIdByEmail } from "@/services/moradores/residents";
import { fieldErrors } from "@/lib/validation/fields";
import { residentSignInSchema, type ResidentSignInInput } from "@/lib/validation/schemas";

export async function signInResident(
  input: ResidentSignInInput,
): Promise<ActionResult<null>> {
  const parsed = residentSignInSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, errors: fieldErrors(parsed.error) };
  }

  try {
    const residentId = await findResidentIdByEmail(parsed.data.email);
    if (!residentId) {
      return {
        success: false,
        message: "Cadastro não encontrado. Procure a administração.",
      };
    }
    const session = await getResidentSession();
    session.residentId = residentId;
    await session.save();
  } catch (error) {
    rethrowRedirect(error);
    return { success: false, message: "Não foi possível entrar. Tente de novo." };
  }

  redirect("/morador");
}
