import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

// Placeholder landing page for Stage 1. The full landing page is built in Stage 2.
const rupee = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function LandingPage() {
  const collected = 30000;
  const remaining = 14200;
  const spentPercent = Math.round(((collected - remaining) / collected) * 1000) / 10;
  const remainingPercent = Math.round((remaining / collected) * 1000) / 10;

  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
      <div className="space-y-6">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Group money, kept honest.
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          Collect contributions, record who shared each expense, and settle
          with refunds everyone can trace.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            Create your pool
          </Link>
          <Link
            href="/how-it-works"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            See how it works
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Goa weekend</CardTitle>
            <Badge variant="secondary">Active</Badge>
          </div>
          <CardDescription>Sample pool, 6 members</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Remaining in pool</p>
            <p className="text-3xl font-semibold tabular-nums">
              {rupee.format(remaining)}
              <span className="ml-2 text-base font-normal text-muted-foreground">
                of {rupee.format(collected)} collected
              </span>
            </p>
          </div>
          <Progress
            value={spentPercent}
            aria-label={`${spentPercent}% of the pool spent`}
          />
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {spentPercent}% spent
            </span>
            <span className="font-medium text-success">
              {remainingPercent}% remaining
            </span>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
