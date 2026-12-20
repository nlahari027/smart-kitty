"use client";

import * as React from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";

import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { useCooldown } from "@/hooks/use-cooldown";
import { maskEmail } from "@/lib/email";
import { withAuthContext, type AuthContext } from "@/lib/redirect";
import { getAuthErrorMessage, resendVerificationEmail } from "@/services/auth.service";

type VerifyEmailNoticeProps = AuthContext & {
  email?: string;
};

export function VerifyEmailNotice({ email, next, invite }: VerifyEmailNoticeProps) {
  const [isResending, setIsResending] = React.useState(false);
  const { remaining, isCoolingDown, start } = useCooldown(60);

  // The registration step just sent an email, so begin with the resend button on cooldown.
  React.useEffect(() => {
    start();
  }, [start]);

  async function handleResend() {
    if (!email) return;
    setIsResending(true);

    try {
      await resendVerificationEmail(email);
      start();
      toast.success("Verification email sent.");
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthCard
      title="Verify your email"
      description={
        email
          ? `We sent a verification link to ${maskEmail(email)}. Open it to activate your account.`
          : "We sent a verification link to your email address. Open it to activate your account."
      }
      footer={
        <p>
          Wrong email?{" "}
          <Link
            href={withAuthContext("/register", { next, invite })}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Create the account again
          </Link>
        </p>
      }
    >
      <div className="space-y-4">
        <div className="flex justify-center" aria-hidden="true">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <MailCheck className="size-6" />
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={!email || isCoolingDown || isResending}
          onClick={handleResend}
        >
          {isCoolingDown ? `Resend in ${remaining}s` : "Resend verification email"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Check your spam folder if the email does not arrive within a few minutes.
        </p>
      </div>
    </AuthCard>
  );
}
