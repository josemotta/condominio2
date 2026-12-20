import "server-only";
import { redirect, unstable_rethrow } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import { normalizeEmail } from "@/lib/validation/email";

export async function getStaffEmail(): Promise<string | null> {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return null;

  try {
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user?.email) return null;
    const email = normalizeEmail(data.user.email);
    if (email !== normalizeEmail(adminEmail)) return null;
    return email;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}

export async function requireStaff(): Promise<{ email: string }> {
  const email = await getStaffEmail();
  if (!email) redirect("/admin/entrar");
  return { email };
}
