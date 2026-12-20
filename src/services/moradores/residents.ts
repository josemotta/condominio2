import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { DataLoadError, logDataError } from "@/lib/errors";
import { asId, type ResidentIdentity, type ResidentRecord } from "@/lib/domain";
import type { ResidentInput } from "@/lib/validation/schemas";
import { normalizeEmail } from "@/lib/validation/email";
import type { ActionResult } from "@/lib/action-result";

const EMAIL_IN_USE = "Este e-mail já está cadastrado.";

function sortResidents(rows: ResidentRecord[]): ResidentRecord[] {
  const collator = new Intl.Collator("pt-BR", {
    usage: "sort",
    sensitivity: "variant",
  });
  return rows.sort(
    (a, b) => collator.compare(a.fullName, b.fullName) || a.id - b.id,
  );
}

function isUniqueViolation(error: { code?: string } | null): boolean {
  return error?.code === "23505";
}

export async function listResidents(): Promise<ResidentRecord[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("residents")
    .select("id, full_name, email, unit, phone");

  if (error) {
    logDataError(error);
    throw new DataLoadError();
  }

  const rows: ResidentRecord[] = [];
  for (const row of data ?? []) {
    const id = asId(row.id);
    if (!id || typeof row.full_name !== "string") continue;
    rows.push({
      id,
      fullName: row.full_name,
      email: String(row.email),
      unit: String(row.unit),
      phone: String(row.phone),
    });
  }
  return sortResidents(rows);
}

export async function getResident(id: number): Promise<ResidentRecord | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("residents")
    .select("id, full_name, email, unit, phone")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    logDataError(error);
    throw new DataLoadError();
  }
  if (!data) return null;
  const residentId = asId(data.id);
  if (!residentId) return null;
  return {
    id: residentId,
    fullName: String(data.full_name),
    email: String(data.email),
    unit: String(data.unit),
    phone: String(data.phone),
  };
}

export async function getResidentIdentity(
  id: number,
): Promise<ResidentIdentity | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("residents")
    .select("id, full_name, unit")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    logDataError(error);
    throw new DataLoadError();
  }
  if (!data) return null;
  const residentId = asId(data.id);
  if (!residentId) return null;
  return {
    id: residentId,
    fullName: String(data.full_name),
    unit: String(data.unit),
  };
}

export async function findResidentIdByEmail(email: string): Promise<number | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("residents")
    .select("id")
    .eq("email", normalizeEmail(email))
    .maybeSingle();

  if (error) {
    logDataError(error);
    throw new DataLoadError();
  }
  return data ? asId(data.id) : null;
}

function residentPayload(input: ResidentInput) {
  return {
    full_name: input.fullName.trim(),
    email: normalizeEmail(input.email),
    unit: input.unit.trim(),
    phone: input.phone.trim(),
  };
}

export async function createResident(
  input: ResidentInput,
): Promise<ActionResult<{ id: number }>> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("residents")
    .insert(residentPayload(input))
    .select("id")
    .single();

  if (isUniqueViolation(error)) {
    return { success: false, errors: { email: [EMAIL_IN_USE] } };
  }
  if (error || !data) {
    logDataError(error);
    return { success: false, message: "Não foi possível cadastrar o morador." };
  }
  const id = asId(data.id);
  if (!id) return { success: false, message: "Não foi possível cadastrar o morador." };
  return { success: true, data: { id } };
}

export async function updateResident(
  id: number,
  input: ResidentInput,
): Promise<ActionResult<{ id: number }>> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("residents")
    .update(residentPayload(input))
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (isUniqueViolation(error)) {
    return { success: false, errors: { email: [EMAIL_IN_USE] } };
  }
  if (error) {
    logDataError(error);
    return { success: false, message: "Não foi possível salvar o morador." };
  }
  if (!data) {
    return { success: false, message: "Este morador não existe." };
  }
  return { success: true, data: { id } };
}
