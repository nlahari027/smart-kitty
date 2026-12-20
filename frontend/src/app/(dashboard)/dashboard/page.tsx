import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Overview",
};

// Placeholder for Stage 1. Real pool summaries are built in Stage 3.
export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>

      <Card>
        <CardHeader>
          <CardTitle>No pools yet</CardTitle>
          <CardDescription>
            Create a pool for your next trip, or join one with an invitation
            code.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link href="/create-pool" className={buttonVariants()}>
            Create a pool
          </Link>
          <Link
            href="/invitations"
            className={buttonVariants({ variant: "outline" })}
          >
            Join with a code
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
