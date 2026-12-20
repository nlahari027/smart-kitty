import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/register-form";
import { firstParam } from "@/lib/redirect";

export const metadata: Metadata = { title: "Create account" };

type SearchParams = Promise<{ next?: string | string[]; invite?: string | string[] }>;

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  return <RegisterForm next={firstParam(params.next)} invite={firstParam(params.invite)} />;
}
