import { PASSWORD_MIN_LENGTH } from "@/lib/validations/auth";

export type PasswordCheck = {
  id: "length" | "lowercase" | "uppercase" | "number";
  label: string;
  passed: boolean;
};

export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

export type PasswordStrength = {
  score: PasswordStrengthScore;
  label: "Too weak" | "Weak" | "Fair" | "Good" | "Strong";
  checks: PasswordCheck[];
};

const LABELS: PasswordStrength["label"][] = [
  "Too weak",
  "Weak",
  "Fair",
  "Good",
  "Strong",
];

export function getPasswordStrength(password: string): PasswordStrength {
  const checks: PasswordCheck[] = [
    {
      id: "length",
      label: `At least ${PASSWORD_MIN_LENGTH} characters`,
      passed: password.length >= PASSWORD_MIN_LENGTH,
    },
    { id: "lowercase", label: "A lowercase letter", passed: /[a-z]/.test(password) },
    { id: "uppercase", label: "An uppercase letter", passed: /[A-Z]/.test(password) },
    { id: "number", label: "A number", passed: /[0-9]/.test(password) },
  ];

  const passedCount = checks.filter((check) => check.passed).length;
  const lengthPassed = checks[0].passed;

  let score: number;
  if (!lengthPassed) {
    // A password that is too short can never rate above "Weak".
    score = Math.min(passedCount, 1);
  } else if (passedCount === 4) {
    // Meeting every rule is "Good"; extra length or a symbol makes it "Strong".
    const isExtra = password.length >= 12 || /[^A-Za-z0-9]/.test(password);
    score = isExtra ? 4 : 3;
  } else {
    score = passedCount;
  }

  const finalScore = score as PasswordStrengthScore;
  return { score: finalScore, label: LABELS[finalScore], checks };
}
