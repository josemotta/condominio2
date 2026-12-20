"use client";

import { useRouter } from "next/navigation";
import { LoadError } from "@/components/ocorrencias/list-states";

export function RefreshError() {
  const router = useRouter();
  return <LoadError onRetry={() => router.refresh()} />;
}
