import {
  isCategory,
  isStatus,
  PAGE_SIZE,
  type Area,
  type ListFilters,
} from "@/lib/domain";

export function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function parseListQuery(input: {
  status?: string;
  categoria?: string;
  pagina?: string;
}): ListFilters {
  const pageNumber = Number(input.pagina);
  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  return {
    status: isStatus(input.status) ? input.status : undefined,
    category: isCategory(input.categoria) ? input.categoria : undefined,
    page,
  };
}

export function listHref(
  area: Area,
  filters: { status?: string; category?: string; page?: number },
): string {
  const params = new URLSearchParams();
  if (filters.status && isStatus(filters.status)) params.set("status", filters.status);
  if (filters.category && isCategory(filters.category)) {
    params.set("categoria", filters.category);
  }
  if (filters.page && filters.page > 1) params.set("pagina", String(filters.page));
  const base = area === "admin" ? "/admin" : "/morador";
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}
