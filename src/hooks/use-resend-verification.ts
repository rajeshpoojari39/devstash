"use client";

import * as React from "react";

interface ResendResult {
  success: boolean;
  message: string;
}

/**
 * Handles POST `/api/auth/resend-verification` requests with loading state.
 */
export function useResendVerification() {
  const [isResending, setIsResending] = React.useState(false);

  const resend = React.useCallback(
    async (
      email: string,
      defaultSuccessMessage = "Verification email sent! Please check your inbox.",
    ): Promise<ResendResult> => {
      setIsResending(true);
      try {
        const res = await fetch("/api/auth/resend-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });

        const data = (await res.json()) as {
          success?: boolean;
          message?: string;
          error?: string;
        };

        if (res.ok && data.success) {
          return {
            success: true,
            message: data.message || defaultSuccessMessage,
          };
        }

        return {
          success: false,
          message:
            data.error ||
            "Failed to send verification email. Please try again.",
        };
      } catch {
        return {
          success: false,
          message: "Network error. Could not resend verification email.",
        };
      } finally {
        setIsResending(false);
      }
    },
    [],
  );

  return { isResending, resend };
}
