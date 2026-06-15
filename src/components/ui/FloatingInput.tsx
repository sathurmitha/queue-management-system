import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { LucideIcon } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

export const FloatingInput = React.forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ className, label, icon: Icon, error, ...props }, ref) => {
    return (
      <div className="relative mb-6">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 z-10 pointer-events-none">
            <Icon size={20} strokeWidth={1.5} />
          </div>
        )}
        <input
          ref={ref}
          placeholder=" "
          className={cn(
            "peer w-full rounded-2xl border border-[var(--color-glass-border)] bg-white/40 dark:bg-slate-800/50 px-4 py-4 text-gray-800 dark:text-white outline-none transition-all focus:border-[var(--color-primary-pink)] focus:bg-white/60 dark:focus:bg-slate-800/80 focus:ring-1 focus:ring-[var(--color-primary-pink)]",
            Icon ? "pl-12" : "pl-4",
            error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "",
            className
          )}
          {...props}
        />
        <label
          className={cn(
            "absolute left-4 top-4 z-10 origin-[0] -translate-y-4 scale-75 transform text-gray-500 dark:text-gray-400 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:-translate-y-4 peer-focus:scale-75 pointer-events-none",
            Icon ? "peer-placeholder-shown:translate-x-8 peer-focus:translate-x-0" : "",
            error ? "text-red-500" : ""
          )}
        >
          {label}
        </label>
        {error && <span className="absolute -bottom-5 left-2 text-xs text-red-500">{error}</span>}
      </div>
    );
  }
);
FloatingInput.displayName = "FloatingInput";
