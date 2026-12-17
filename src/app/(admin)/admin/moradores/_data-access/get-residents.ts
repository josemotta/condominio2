import { requireStaff } from "@/lib/session/staff";
import { getResident, listResidents } from "@/services/moradores/residents";

export async function getResidentList() {
  await requireStaff();
  return listResidents();
}

export async function getResidentRecord(id: number) {
  await requireStaff();
  return getResident(id);
}
