import * as React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthAlertProps {
  variant: "error" | "success";
  message: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Shared alert banner for authentication forms (error and success states).
 */
export function AuthAlert({
  variant,
  message,
  children,
  className,
}: AuthAlertProps) {
  const isSuccess = variant === "success";

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border p-3 text-sm text-left",
        isSuccess
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-destructive/40 bg-destructive/10 text-destructive",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        )}
        <p>{message}</p>
      </div>
      {children}
    </div>
  );
}
