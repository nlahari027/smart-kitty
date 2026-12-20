"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { AuthCard } from "@/components/auth/auth-card";
import { FormAlert } from "@/components/auth/form-alert";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { SubmitButton } from "@/components/auth/submit-button";
import { buttonVariants } from "@/components/ui/button";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";
import { ApiError, getAuthErrorMessage, resetPassword } from "@/services/auth.service";

type ResetPasswordFormProps = {
  token?: string;
};

function InvalidLinkCard({ message }: { message?: string }) {
  return (
    <AuthCard
      title="This reset link will not work"
      description={message ?? "The link is missing, expired or has already been used."}
    >
      <Link href="/forgot-password" className={buttonVariants({ className: "w-full" })}>
        Request a new link
      </Link>
    </AuthCard>
  );
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [isDone, setIsDone] = React.useState(false);
  const [isTokenInvalid, setIsTokenInvalid] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const passwordValue = watch("password");

  if (!token || isTokenInvalid) {
    return <InvalidLinkCard />;
  }

  if (isDone) {
    return (
      <AuthCard
        title="Password updated"
        description="Your password has been changed. Log in with your new password."
      >
        <Link href="/login" className={buttonVariants({ className: "w-full" })}>
          Go to log in
        </Link>
      </AuthCard>
    );
  }

  async function onSubmit(values: ResetPasswordValues) {
    setServerError(null);

    try {
      await resetPassword(token as string, values.password);
      setIsDone(true);
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.code === "INVALID_TOKEN" || error.status === 410)
      ) {
        setIsTokenInvalid(true);
        return;
      }
      setServerError(getAuthErrorMessage(error));
    }
  }

  return (
    <AuthCard
      title="Set a new password"
      description="Choose a strong password you have not used before."
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormAlert message={serverError} />

        <FormField id="password" label="New password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
        </FormField>

        <PasswordStrengthMeter password={passwordValue} />

        <FormField
          id="confirmPassword"
          label="Confirm new password"
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            {...register("confirmPassword")}
          />
        </FormField>

        <SubmitButton pending={isSubmitting} pendingLabel="Updating password..." className="w-full">
          Update password
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
