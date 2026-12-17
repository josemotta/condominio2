import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SignOutButton } from "@/components/sign-out-button";
import { appName, condoName } from "@/lib/brand";
import { requireStaff } from "@/lib/session/staff";
import { signOutAdmin } from "../_actions/sign-out";
import { AdminNav } from "./nav";

export async function AdminShell({ children }: { children: React.ReactNode }) {
  await requireStaff();

  return (
    <div className="flex min-h-full flex-col md:min-h-screen md:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-sidebar-border bg-sidebar md:min-h-screen md:w-60 md:border-r md:border-b-0">
        <div className="flex flex-col gap-1 px-4 py-5">
          <p className="text-sm font-semibold text-primary">{appName()}</p>
          <p className="mt-4 text-xl font-semibold leading-tight">{condoName()}</p>
          <p className="text-sm text-muted-foreground">Administração</p>
        </div>
        <div className="px-3">
          <Button className="w-full" nativeButton={false} render={<Link href="/admin/ocorrencias/nova" />}>
            Nova ocorrência
          </Button>
        </div>
        <AdminNav />
        <div className="px-3 py-4 md:mt-auto">
          <SignOutButton action={signOutAdmin} className="w-full justify-start" />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <Suspense fallback={<div className="p-6"><Skeleton className="h-48 w-full" /></div>}>
          <div className="mx-auto flex w-full max-w-[1440px] flex-col px-4 py-6 md:px-8">
            {children}
          </div>
        </Suspense>
      </div>
    </div>
  );
}
