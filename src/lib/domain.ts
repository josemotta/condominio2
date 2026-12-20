export const OCCURRENCE_CATEGORIES = ["manutencao", "ruido", "limpeza"] as const;
export const OCCURRENCE_STATUSES = [
  "pendente",
  "em_analise",
  "resolvido",
  "cancelada",
] as const;
export const ACTIVE_STATUSES = ["pendente", "em_analise", "resolvido"] as const;
export const PAGE_SIZE = 20;

export type OccurrenceCategory = (typeof OCCURRENCE_CATEGORIES)[number];
export type OccurrenceStatus = (typeof OCCURRENCE_STATUSES)[number];
export type AuthorKind = "morador" | "administracao";
export type Area = "morador" | "admin";

export type Actor =
  | { kind: "morador"; residentId: number }
  | { kind: "administracao" };

export type AuthorView =
  | { kind: "administracao" }
  | { kind: "morador"; fullName: string; unit: string };

export type ListFilters = {
  status?: OccurrenceStatus;
  category?: OccurrenceCategory;
  page: number;
};

export type OccurrenceListItem = {
  id: number;
  title: string;
  category: OccurrenceCategory;
  location: string;
  status: OccurrenceStatus;
  openedAt: string;
};

export type OccurrenceList = {
  items: OccurrenceListItem[];
  total: number;
  page: number;
  pageSize: number;
  hasAny: boolean;
};

export type CommentView = {
  id: number;
  body: string;
  createdAt: string;
  author: AuthorView;
  canRemove: boolean;
};

export type OccurrenceDetail = {
  id: number;
  title: string;
  description: string;
  category: OccurrenceCategory;
  location: string;
  status: OccurrenceStatus;
  openedAt: string;
  author: AuthorView;
  photoUrl: string | null;
  photoUnavailable: boolean;
  comments: CommentView[];
  canChangeStatus: boolean;
  canCancel: boolean;
  canComment: boolean;
};

export type OccurrenceView =
  | { kind: "missing" }
  | { kind: "found"; occurrence: OccurrenceDetail };

export type ResidentRecord = {
  id: number;
  fullName: string;
  email: string;
  unit: string;
  phone: string;
};

export type ResidentIdentity = {
  id: number;
  fullName: string;
  unit: string;
};

export function isCategory(value: unknown): value is OccurrenceCategory {
  return (
    typeof value === "string" &&
    OCCURRENCE_CATEGORIES.includes(value as OccurrenceCategory)
  );
}

export function isStatus(value: unknown): value is OccurrenceStatus {
  return (
    typeof value === "string" &&
    OCCURRENCE_STATUSES.includes(value as OccurrenceStatus)
  );
}

export function asId(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) {
    return value;
  }
  if (typeof value === "string" && /^[1-9]\d*$/.test(value)) {
    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
  }
  return null;
}

export function parseOccurrenceId(value: string): number | null {
  return asId(value);
}

export function listPath(area: Area): string {
  return area === "admin" ? "/admin" : "/morador";
}

export function detailPath(area: Area, id: number): string {
  return area === "admin"
    ? `/admin/ocorrencias/${id}`
    : `/morador/ocorrencias/${id}`;
}

export function newOccurrencePath(area: Area): string {
  return area === "admin" ? "/admin/ocorrencias/nova" : "/morador/ocorrencias/nova";
}
