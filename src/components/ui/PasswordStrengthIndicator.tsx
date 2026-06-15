"use client";

import React from "react";

interface PasswordStrengthProps {
  password: string;
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthProps> = ({ password }) => {
  const calculateStrength = (pass: string) => {
    let score = 0;
    if (!pass) return { score: 0, label: "Too short", color: "bg-gray-200" };
    
    if (pass.length > 5) score += 1;
    if (pass.length > 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score < 2) return { score: 1, label: "Weak", color: "bg-red-400" };
    if (score < 4) return { score: 2, label: "Fair", color: "bg-yellow-400" };
    if (score < 5) return { score: 3, label: "Good", color: "bg-blue-400" };
    return { score: 4, label: "Strong", color: "bg-green-500" };
  };

  const strength = calculateStrength(password);

  return (
    <div className="mt-2 space-y-1">
      <div className="flex justify-between items-center text-xs px-1">
        <span className="text-[var(--color-text-secondary)] font-medium">Password Strength:</span>
        <span className="font-bold" style={{ color: strength.score > 0 ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}>
          {password ? strength.label : "None"}
        </span>
      </div>
      <div className="flex gap-1 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`h-full flex-1 transition-all duration-300 ${
              password && level <= strength.score ? strength.color : "bg-transparent"
            }`}
          />
        ))}
      </div>
    </div>
  );
};
