"use server";

import { redirect } from "next/navigation";
import { getResidentSession } from "@/lib/session/resident";

export async function signOutResident() {
  const session = await getResidentSession();
  session.destroy();
  redirect("/morador/entrar");
}
