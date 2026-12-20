import type { Metadata } from "next";

import { VerifyEmailNotice } from "@/components/auth/verify-email-notice";
import { firstParam } from "@/lib/redirect";

export const metadata: Metadata = { title: "Verify your email" };

type SearchParams = Promise<{
  email?: string | string[];
  next?: string | string[];
  invite?: string | string[];
}>;

export default async function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  return (
    <VerifyEmailNotice
      email={firstParam(params.email)}
      next={firstParam(params.next)}
      invite={firstParam(params.invite)}
    />
  );
}
