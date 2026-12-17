import type { AuthorKind, OccurrenceStatus } from "@/lib/domain";
import { isStatus } from "@/lib/domain";

export type StatusWrite =
  | { rpc: "set_occurrence_status"; status: OccurrenceStatus }
  | { rpc: null };

export function staffStatusCommand(target: string): StatusWrite {
  if (target === "pendente" || target === "em_analise" || target === "resolvido") {
    return { rpc: "set_occurrence_status", status: target };
  }
  return { rpc: null };
}

export type StatusPort = {
  setOccurrenceStatus: (
    id: number,
    status: OccurrenceStatus,
  ) => Promise<OccurrenceStatus | null>;
  readStatus: (id: number) => Promise<OccurrenceStatus | null>;
};

export type StatusChange =
  | { ok: true; status: OccurrenceStatus }
  | {
      ok: false;
      reason: "invalid" | "cancelada" | "unchanged" | "missing" | "failed";
      status: OccurrenceStatus | null;
    };

export async function applyStaffStatus(
  port: StatusPort,
  id: number,
  target: string,
): Promise<StatusChange> {
  const command = staffStatusCommand(target);
  if (!command.rpc) {
    const status = await port.readStatus(id);
    return {
      ok: false,
      reason: status === "cancelada" ? "cancelada" : "invalid",
      status,
    };
  }

  const written = await port.setOccurrenceStatus(id, command.status);
  if (written && isStatus(written)) {
    return { ok: true, status: written };
  }

  const status = await port.readStatus(id);
  if (!status) return { ok: false, reason: "missing", status: null };
  if (status === "cancelada") return { ok: false, reason: "cancelada", status };
  if (status === command.status) return { ok: false, reason: "unchanged", status };
  return { ok: false, reason: "failed", status };
}

export type CancelPort = {
  cancelOccurrence: (
    id: number,
    authorKind: AuthorKind,
    residentId: number | null,
  ) => Promise<OccurrenceStatus | null>;
  readStatus: (id: number) => Promise<OccurrenceStatus | null>;
};

export type CancelChange =
  | { ok: true; status: "cancelada" }
  | {
      ok: false;
      reason: "resolvido" | "cancelada" | "rejected" | "missing";
      status: OccurrenceStatus | null;
    };

export async function applyCancel(
  port: CancelPort,
  id: number,
  authorKind: AuthorKind,
  residentId: number | null,
): Promise<CancelChange> {
  const written = await port.cancelOccurrence(id, authorKind, residentId);
  if (written === "cancelada") return { ok: true, status: "cancelada" };

  const status = await port.readStatus(id);
  if (!status) return { ok: false, reason: "missing", status: null };
  if (status === "resolvido") return { ok: false, reason: "resolvido", status };
  if (status === "cancelada") return { ok: false, reason: "cancelada", status };
  return { ok: false, reason: "rejected", status };
}
