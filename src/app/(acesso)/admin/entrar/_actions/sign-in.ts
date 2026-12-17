"use server";

import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/action-result";
import { createAuthClient } from "@/lib/supabase/server";
import { fieldErrors } from "@/lib/validation/fields";
import { normalizeEmail } from "@/lib/validation/email";
import { staffSignInSchema, type StaffSignInInput } from "@/lib/validation/schemas";

const DENIED = "Acesso não concedido.";

export async function signInAdmin(input: StaffSignInInput): Promise<ActionResult<null>> {
  const parsed = staffSignInSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, errors: fieldErrors(parsed.error) };
  }

  try {
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email.trim(),
      password: parsed.data.password,
    });
    const adminEmail = process.env.ADMIN_EMAIL;
    const signedEmail = data.user?.email ? normalizeEmail(data.user.email) : null;
    const allowed = adminEmail ? normalizeEmail(adminEmail) : null;

    if (error || !signedEmail || !allowed || signedEmail !== allowed) {
      if (data.session) await supabase.auth.signOut();
      return { success: false, message: DENIED };
    }
  } catch {
    return { success: false, message: "Não foi possível entrar. Tente de novo." };
  }

  redirect("/admin");
}
