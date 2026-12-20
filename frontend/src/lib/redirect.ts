const DEFAULT_REDIRECT = "/dashboard";
const INVITE_CODE_PATTERN = /^[A-Za-z0-9_-]{4,64}$/;
// Same-site absolute paths only: no "//host", no backslashes, no whitespace.
const SAFE_PATH_PATTERN = /^\/(?![/\\])[^\s\\]*$/;

export type AuthContext = {
  next?: string | null;
  invite?: string | null;
};

export function firstParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function sanitizeInviteCode(code?: string | null): string | null {
  return code && INVITE_CODE_PATTERN.test(code) ? code : null;
}

export function sanitizeNextPath(next?: string | null): string | null {
  return next && SAFE_PATH_PATTERN.test(next) ? next : null;
}

/** Where to send someone after they log in or finish verifying their email. */
export function getPostAuthRedirect(context: AuthContext): string {
  const invite = sanitizeInviteCode(context.invite);
  if (invite) return `/invite/${invite}`;
  return sanitizeNextPath(context.next) ?? DEFAULT_REDIRECT;
}

/** Builds a link that keeps the invitation code and return path alive across auth screens. */
export function withAuthContext(
  path: string,
  context: AuthContext,
  extra: Record<string, string> = {},
): string {
  const params = new URLSearchParams(extra);

  const invite = sanitizeInviteCode(context.invite);
  if (invite) params.set("invite", invite);

  const next = sanitizeNextPath(context.next);
  if (next) params.set("next", next);

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
