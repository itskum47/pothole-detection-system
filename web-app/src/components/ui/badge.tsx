"use client";

import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "default" | "secondary" | "destructive" | "outline";
  status?: "pending" | "verified" | "fixed" | "rejected";
  severity?: "low" | "medium" | "high";
  children: React.ReactNode;
  className?: string;
}

export function Badge({ 
  variant = "default", 
  status,
  severity,
  children, 
  className 
}: BadgeProps) {
  const baseClasses = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors";
  
  let variantClasses = "";
  
  if (status) {
    // Status-based styling
    switch (status) {
      case "pending":
        variantClasses = "bg-red-100 text-red-800 border border-red-200";
        break;
      case "verified":
        variantClasses = "bg-teal-100 text-teal-800 border border-teal-200";
        break;
      case "fixed":
        variantClasses = "bg-blue-100 text-blue-800 border border-blue-200";
        break;
      case "rejected":
        variantClasses = "bg-gray-100 text-gray-800 border border-gray-200";
        break;
    }
  } else if (severity) {
    // Severity-based styling
    switch (severity) {
      case "low":
        variantClasses = "bg-green-100 text-green-800 border border-green-200";
        break;
      case "medium":
        variantClasses = "bg-yellow-100 text-yellow-800 border border-yellow-200";
        break;
      case "high":
        variantClasses = "bg-red-100 text-red-800 border border-red-200";
        break;
    }
  } else {
    // Default variant styling
    switch (variant) {
      case "default":
        variantClasses = "bg-primary-100 text-primary-800 border border-primary-200";
        break;
      case "secondary":
        variantClasses = "bg-gray-100 text-gray-800 border border-gray-200";
        break;
      case "destructive":
        variantClasses = "bg-red-100 text-red-800 border border-red-200";
        break;
      case "outline":
        variantClasses = "text-gray-600 border border-gray-300";
        break;
    }
  }
  
  return (
    <span className={cn(baseClasses, variantClasses, className)}>
      {children}
    </span>
  );
}

interface StatusIconProps {
  status: "pending" | "verified" | "fixed" | "rejected";
  className?: string;
}

export function StatusIcon({ status, className }: StatusIconProps) {
  const icons = {
    pending: "🔴",
    verified: "🟡", 
    fixed: "🟢",
    rejected: "⚪"
  };
  
  return (
    <span className={cn("text-sm", className)}>
      {icons[status]}
    </span>
  );
}

interface SeverityIconProps {
  severity: "low" | "medium" | "high";
  className?: string;
}

export function SeverityIcon({ severity, className }: SeverityIconProps) {
  const icons = {
    low: "🟢",
    medium: "🟡",
    high: "🔴"
  };
  
  return (
    <span className={cn("text-sm", className)}>
      {icons[severity]}
    </span>
  );
}
