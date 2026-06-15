import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  fullWidth?: boolean;
}

export const GradientButton = React.forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, children, fullWidth = false, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "relative overflow-hidden rounded-full font-medium text-white shadow-[0_8px_20px_-8px_rgba(255,123,139,0.5)] transition-all duration-300 hover:scale-[1.02] active:scale-95",
          "bg-gradient-to-r from-[var(--color-primary-pink)] to-[var(--color-secondary-peach)]",
          "px-8 py-3.5 text-lg",
          fullWidth ? "w-full" : "",
          className
        )}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {children}
        </span>
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-[var(--color-secondary-peach)] to-[var(--color-primary-pink)] opacity-0 transition-opacity duration-300 hover:opacity-100" />
      </button>
    );
  }
);
GradientButton.displayName = "GradientButton";
