import * as React from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type SubmitButtonProps = {
  pending: boolean;
  pendingLabel: string;
  children: React.ReactNode;
  className?: string;
};

export function SubmitButton({
  pending,
  pendingLabel,
  children,
  className,
}: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={pending} className={className}>
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
