"use client";

import * as React from "react";
import Link from "next/link";
import {
  Mail,
  Loader2,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AuthAlert } from "@/components/auth/auth-alert";
import { CheckInboxCard } from "@/components/auth/check-inbox-card";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsSubmitted(true);
      } else {
        setErrorMessage(
          data.error || "Failed to send reset instructions. Please try again.",
        );
      }
    } catch {
      setErrorMessage(
        "An unexpected network error occurred. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  // Submitted / Success State
  if (isSubmitted) {
    return (
      <CheckInboxCard
        subtitle="Password reset instructions sent"
        icon={<CheckCircle2 className="h-7 w-7" />}
        iconWrapperClassName="bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
        introText="If an account exists with this email address, we've sent a reset link to:"
        email={email.trim()}
        expiryText={
          <>
            Click the link in your email to choose a new password. The link
            expires in <strong>1 hour</strong>.
          </>
        }
        actions={
          <Link
            href="/sign-in"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg h-10 font-medium bg-white text-black hover:bg-neutral-200 cursor-pointer transition-colors text-sm shadow-xs"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Sign In</span>
          </Link>
        }
        footerPrompt="Didn't receive an email or entered the wrong address?"
        onRetry={() => {
          setIsSubmitted(false);
          setErrorMessage(null);
        }}
      />
    );
  }

  // Initial Request Form
  return (
    <Card className="w-full max-w-md border-border/80 bg-card/95 shadow-xl backdrop-blur">
      <CardHeader className="text-center pb-4">
        <div>
          <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
            Forgot password?
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground mt-1">
            Enter your email to receive a password reset link
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Error Banner */}
        {errorMessage && <AuthAlert variant="error" message={errorMessage} />}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="developer@devstash.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                disabled={isLoading}
                className="pl-9 h-9"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-10 mt-2 font-medium bg-white text-black hover:bg-neutral-200 cursor-pointer"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span>Sending reset link...</span>
              </>
            ) : (
              <span>Send Reset Link</span>
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col items-center gap-2 border-t border-border pt-4 text-center">
        <p className="text-xs sm:text-sm text-muted-foreground">
          Remember your password?{" "}
          <Link
            href="/sign-in"
            className="inline-flex min-h-8 items-center py-1 font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
          >
            Back to Sign In
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
