import { Check, Circle } from "lucide-react";

import { getPasswordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

const BAR_COLORS = [
  "bg-muted",
  "bg-destructive",
  "bg-warning",
  "bg-success",
  "bg-success",
];

export function PasswordStrengthMeter({ password }: { password: string }) {
  const strength = getPasswordStrength(password);

  return (
    <div className="space-y-2">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={cn(
              "h-1.5 flex-1 rounded-full bg-muted transition-colors",
              strength.score >= level && BAR_COLORS[strength.score],
            )}
          />
        ))}
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Password strength:{" "}
        <span className="font-medium text-foreground">
          {password ? strength.label : "Not set"}
        </span>
      </p>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        {strength.checks.map((check) => (
          <li
            key={check.id}
            className={cn(
              "flex items-center gap-2",
              check.passed ? "text-success" : "text-muted-foreground",
            )}
          >
            {check.passed ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Circle className="size-3.5" aria-hidden="true" />
            )}
            <span>{check.label}</span>
            <span className="sr-only">{check.passed ? "(met)" : "(not met)"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
