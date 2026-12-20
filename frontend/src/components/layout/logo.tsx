import Link from "next/link";
import { PiggyBank } from "lucide-react";

import { cn } from "@/lib/utils";

type LogoProps = {
  href?: string;
  className?: string;
};

export function Logo({ href = "/", className }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2 rounded-md font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-md bg-brand text-brand-foreground">
        <PiggyBank className="size-4" aria-hidden="true" />
      </span>
      <span>Smart Kitty</span>
    </Link>
  );
}
