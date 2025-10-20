"use client";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "glass";
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant = "glass", error, ...props }, ref) => {
    const baseClasses = "flex w-full rounded-lg border px-3 py-2 text-sm transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
    
    const variants = {
      default: "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:border-primary-500 focus:ring-primary-500",
      glass: "bg-white/20 dark:bg-gray-800/20 backdrop-blur-md border-white/30 dark:border-gray-600/30 focus:bg-white/30 dark:focus:bg-gray-800/30 focus:border-primary-500 focus:ring-primary-500 shadow-glass",
    };
    
    const errorClasses = error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "";
    
    return (
      <div className="space-y-1">
        <input
          type={type}
          className={cn(
            baseClasses,
            variants[variant],
            errorClasses,
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
export type { InputProps };
