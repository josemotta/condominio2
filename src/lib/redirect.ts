import { unstable_rethrow } from "next/navigation";

export function rethrowRedirect(error: unknown): void {
  unstable_rethrow(error);
}
