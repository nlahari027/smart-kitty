import type { LoginValues, RegisterValues } from "@/lib/validations/auth";

/*
  Single seam between the auth screens and the backend.
  Each function posts JSON to an endpoint the backend stage will implement:

    POST /api/register            { fullName, email, password, acceptedTerms, invite? }
    POST /api/login               { email, password, rememberMe }
    POST /api/forgot-password     { email }
    POST /api/reset-password      { token, password }
    POST /api/resend-verification { email }

  Error responses should look like { message: string, code?: string }.
  Codes the screens understand: EMAIL_TAKEN (409), INVALID_TOKEN (400 or 410).
  If login moves to Auth.js signIn(), change loginUser only; the forms stay as they are.
*/

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const GENERIC_ERROR = "Something went wrong. Please try again.";

async function postJson(url: string, body: unknown): Promise<void> {
  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Could not reach the server. Check your connection and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (response.ok) return;

  let payload: { message?: string; code?: string } = {};
  try {
    payload = await response.json();
  } catch {
    // The server sent no JSON body; fall back to the generic message.
  }

  throw new ApiError(payload.message ?? GENERIC_ERROR, response.status, payload.code);
}

export function getAuthErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : GENERIC_ERROR;
}

export function registerUser(
  values: Pick<RegisterValues, "fullName" | "email" | "password"> & {
    invite?: string | null;
  },
) {
  return postJson("/api/register", { ...values, acceptedTerms: true });
}

export function loginUser(values: LoginValues) {
  return postJson("/api/login", values);
}

export function requestPasswordReset(email: string) {
  return postJson("/api/forgot-password", { email });
}

export function resetPassword(token: string, password: string) {
  return postJson("/api/reset-password", { token, password });
}

export function resendVerificationEmail(email: string) {
  return postJson("/api/resend-verification", { email });
}
