import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/login-form";
import { firstParam } from "@/lib/redirect";

export const metadata: Metadata = { title: "Log in" };

type SearchParams = Promise<{ next?: string | string[]; invite?: string | string[] }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  return <LoginForm next={firstParam(params.next)} invite={firstParam(params.invite)} />;
}
