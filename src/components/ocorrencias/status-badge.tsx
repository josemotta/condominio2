import { Badge } from "@/components/ui/badge";
import type { OccurrenceStatus } from "@/lib/domain";
import { STATUS_LABEL } from "@/lib/format/display";

const variantByStatus = {
  pendente: "pendente",
  em_analise: "analise",
  resolvido: "resolvido",
  cancelada: "cancelada",
} as const;

export function StatusBadge({ status }: { status: OccurrenceStatus }) {
  return <Badge variant={variantByStatus[status]}>{STATUS_LABEL[status]}</Badge>;
}
