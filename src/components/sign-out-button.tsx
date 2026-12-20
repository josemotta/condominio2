"use client";

import { useState } from "react";
import { LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function SignOutButton({
  action,
  className,
}: {
  action: () => Promise<void>;
  className?: string;
}) {
  const [isPending, setIsPending] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      className={className}
      disabled={isPending}
      onClick={() => {
        setIsPending(true);
        void action();
      }}
    >
      {isPending ? <Spinner data-icon="inline-start" /> : <LogOutIcon data-icon="inline-start" />}
      Sair
    </Button>
  );
}
