"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { AuthCard } from "@/components/auth/auth-card";
import { FormAlert } from "@/components/auth/form-alert";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { SubmitButton } from "@/components/auth/submit-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { withAuthContext, type AuthContext } from "@/lib/redirect";
import { registerSchema, type RegisterValues } from "@/lib/validations/auth";
import { ApiError, getAuthErrorMessage, registerUser } from "@/services/auth.service";

export function RegisterForm({ next, invite }: AuthContext) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
    mode: "onTouched",
  });

  const passwordValue = watch("password");

  async function onSubmit(values: RegisterValues) {
    setServerError(null);

    try {
      await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        invite,
      });
      router.push(withAuthContext("/verify-email", { next, invite }, { email: values.email }));
    } catch (error) {
      if (error instanceof ApiError && (error.status === 409 || error.code === "EMAIL_TAKEN")) {
        setError("email", {
          message: "An account with this email already exists. Log in instead.",
        });
        return;
      }
      setServerError(getAuthErrorMessage(error));
    }
  }

  return (
    <AuthCard
      title="Create your account"
      description="Start a pool for your next trip or join one you were invited to."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href={withAuthContext("/login", { next, invite })}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormAlert message={serverError} />

        <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
          <Input
            id="fullName"
            autoComplete="name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            {...register("fullName")}
          />
        </FormField>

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

        <FormField id="password" label="Password" error={errors.password?.message}>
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
          label="Confirm password"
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

        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <Controller
              control={control}
              name="acceptTerms"
              render={({ field }) => (
                <Checkbox
                  id="acceptTerms"
                  className="mt-0.5"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  aria-invalid={Boolean(errors.acceptTerms)}
                  aria-describedby={errors.acceptTerms ? "acceptTerms-error" : undefined}
                />
              )}
            />
            <Label htmlFor="acceptTerms" className="block font-normal leading-snug">
              I agree to the{" "}
              <Link href="/terms" className="underline underline-offset-4">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline underline-offset-4">
                Privacy Policy
              </Link>
            </Label>
          </div>
          {errors.acceptTerms ? (
            <p id="acceptTerms-error" role="alert" className="text-sm text-destructive">
              {errors.acceptTerms.message}
            </p>
          ) : null}
        </div>

        <SubmitButton
          pending={isSubmitting}
          pendingLabel="Creating account..."
          className="w-full"
        >
          Create account
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
