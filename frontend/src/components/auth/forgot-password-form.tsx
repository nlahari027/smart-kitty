"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthCard } from "@/components/auth/auth-card";
import { FormAlert } from "@/components/auth/form-alert";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCooldown } from "@/hooks/use-cooldown";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/validations/auth";
import { getAuthErrorMessage, requestPasswordReset } from "@/services/auth.service";

const BackToLogin = (
  <Link
    href="/login"
    className="font-medium text-foreground underline-offset-4 hover:underline"
  >
    Back to log in
  </Link>
);

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isResending, setIsResending] = React.useState(false);
  const cooldown = useCooldown(60);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  async function onSubmit(values: ForgotPasswordValues) {
    setServerError(null);

    try {
      await requestPasswordReset(values.email);
      setSentTo(values.email);
      cooldown.start();
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    }
  }

  async function handleResend() {
    if (!sentTo) return;
    setIsResending(true);

    try {
      await requestPasswordReset(sentTo);
      cooldown.start();
      toast.success("Reset link sent again.");
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  }

  if (sentTo) {
    return (
      <AuthCard
        title="Check your email"
        description={`If an account exists for ${sentTo}, we have sent a link to reset your password.`}
        footer={BackToLogin}
      >
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            The link works for a limited time. Check your spam folder if you do not see it.
          </p>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={cooldown.isCoolingDown || isResending}
            onClick={handleResend}
          >
            {cooldown.isCoolingDown
              ? `Resend in ${cooldown.remaining}s`
              : "Resend reset link"}
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we will send you a link to reset it."
      footer={BackToLogin}
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormAlert message={serverError} />

        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
        </FormField>

        <SubmitButton pending={isSubmitting} pendingLabel="Sending link..." className="w-full">
          Send reset link
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
