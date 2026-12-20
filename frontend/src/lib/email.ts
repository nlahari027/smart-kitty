/** "lahari@example.com" -> "la****@example.com" */
export function maskEmail(email: string): string {
  const atIndex = email.lastIndexOf("@");
  if (atIndex < 1) return email;

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex);
  const visible = local.slice(0, Math.min(2, local.length - 1 || 1));

  return `${visible}${"*".repeat(Math.max(local.length - visible.length, 2))}${domain}`;
}
