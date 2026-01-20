import { useMemo } from "react";

interface PasswordStrengthMeterProps {
  password: string;
  showLabel?: boolean;
}

export default function PasswordStrengthMeter({
  password,
  showLabel = true,
}: PasswordStrengthMeterProps) { 
  const strength = useMemo(() => {
    if (!password) return { level: 0, label: "", color: "", width: "0%" };

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;

    if (score <= 1) {
      return { level: 1, label: "Weak", color: "strength-weak", width: "33%" };
    } else if (score <= 3) {
      return { level: 2, label: "Medium", color: "strength-medium", width: "66%" };
    } else {
      return { level: 3, label: "Strong", color: "strength-strong", width: "100%" };
    }
  }, [password]);

  if (!password) return null;

  return (
    <div className="space-y-2">
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`password-strength-bar ${strength.color}`}
          style={{
            width: strength.width,
          }}
        ></div>
      </div>
      {showLabel && (
        <p className={`text-xs font-medium transition-colors duration-300 ${
          strength.level === 1
            ? "text-red-600 dark:text-red-400"
            : strength.level === 2
              ? "text-yellow-600 dark:text-yellow-400"
              : "text-green-600 dark:text-green-400"
        }`}>
          Password strength: <span className="font-semibold">{strength.label}</span>
        </p>
      )}
    </div>
  );
}
