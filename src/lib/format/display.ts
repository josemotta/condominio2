import type { AuthorView, OccurrenceCategory, OccurrenceList, OccurrenceStatus } from "@/lib/domain";

export const CATEGORY_LABEL: Record<OccurrenceCategory, string> = {
  manutencao: "Manutenção",
  ruido: "Ruído",
  limpeza: "Limpeza",
};

export const STATUS_LABEL: Record<OccurrenceStatus, string> = {
  pendente: "Pendente",
  em_analise: "Em Análise",
  resolvido: "Resolvido",
  cancelada: "Cancelada",
};

export function formatOccurrenceCode(id: number): string {
  return `#OC-${id}`;
}

export function formatListDate(iso: string): string {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).formatToParts(new Date(iso));
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const month = (parts.find((part) => part.type === "month")?.value ?? "")
    .replace(".", "")
    .toLowerCase();
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  return `${day} ${month} ${year}`;
}

export function formatCommentDateTime(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));
}

export function authorName(author: AuthorView): string {
  return author.kind === "administracao" ? "Administração" : author.fullName;
}

export function showingLabel(list: OccurrenceList): string {
  if (list.items.length === 0) {
    return `Mostrando 0 de ${list.total}`;
  }
  const start = (list.page - 1) * list.pageSize + 1;
  const end = start + list.items.length - 1;
  return `Mostrando ${start} a ${end} de ${list.total}`;
}
