import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { firstParam } from "@/lib/redirect";

export const metadata: Metadata = { title: "Reset password" };

type SearchParams = Promise<{ token?: string | string[] }>;

export default async function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  return <ResetPasswordForm token={firstParam(params.token)} />;
}
