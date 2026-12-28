"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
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
import { GitHubOAuthButton } from "@/components/auth/github-oauth-button";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Must be an internal relative path; disallow protocol-relative or backslash paths
  const rawCallbackUrl = searchParams.get("callbackUrl");
  const callbackUrl =
    rawCallbackUrl &&
    rawCallbackUrl.startsWith("/") &&
    !rawCallbackUrl.startsWith("//") &&
    !rawCallbackUrl.startsWith("/\\")
      ? rawCallbackUrl
      : "/dashboard";
  const isRegistered = searchParams.get("registered") === "true";
  const isVerified = searchParams.get("verified") === "true";
  const isReset = searchParams.get("reset") === "true";
  const urlError = searchParams.get("error");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isGitHubLoading, setIsGitHubLoading] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);
  const [resendNotification, setResendNotification] = React.useState<
    string | null
  >(null);

  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    urlError === "OAuthAccountNotLinked"
      ? "An account with this email already exists with another provider."
      : urlError === "email_not_verified"
        ? "Please verify your email address before signing in."
        : urlError === "rate_limit_exceeded" || urlError === "RateLimitError"
          ? "Too many login attempts. Please try again in 15 minutes."
          : urlError
            ? "Authentication failed. Please check your credentials."
            : null,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setResendNotification(null);

    if (!email || !password) {
      setErrorMessage("Please fill in both email and password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (res?.error) {
        if (
          res.code === "email_not_verified" ||
          res.error.includes("email_not_verified")
        ) {
          setErrorMessage(
            "Your email is not verified yet. Please check your inbox or resend the verification link below.",
          );
        } else if (
          res.code === "rate_limit_exceeded" ||
          res.error.includes("rate_limit_exceeded")
        ) {
          setErrorMessage(
            "Too many login attempts. Please try again in 15 minutes.",
          );
        } else {
          setErrorMessage("Invalid email or password.");
        }
        setIsLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!email.trim()) {
      setErrorMessage(
        "Please enter your email address to resend the verification link.",
      );
      return;
    }

    setIsResending(true);
    setResendNotification(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setResendNotification(
          data.message || "Verification email sent! Please check your inbox.",
        );
      } else {
        setErrorMessage(
          data.error || "Failed to send verification email. Please try again.",
        );
      }
    } catch {
      setErrorMessage("Network error. Could not resend verification email.");
    } finally {
      setIsResending(false);
    }
  }

  async function handleGitHubSignIn() {
    try {
      setIsGitHubLoading(true);
      setErrorMessage(null);
      await signIn("github", { callbackUrl });
    } catch {
      setErrorMessage("Could not connect with GitHub. Please try again.");
      setIsGitHubLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-border/80 bg-card/95 shadow-xl backdrop-blur">
      <CardHeader className="text-center pb-4">
        <div>
          <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
            Welcome back
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground mt-1">
            Sign in to access your developer stash
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Success Banner from Email Verification */}
        {isVerified && !errorMessage && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Email verified successfully! You can now sign in with your
              credentials.
            </p>
          </div>
        )}

        {/* Success Banner from Password Reset */}
        {isReset && !errorMessage && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Password reset successfully! You can now sign in with your new
              password.
            </p>
          </div>
        )}

        {/* Success Banner from Registration */}
        {isRegistered && !isVerified && !isReset && !errorMessage && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Account created successfully! You can now sign in with your
              credentials.
            </p>
          </div>
        )}

        {/* Resend notification success banner */}
        {resendNotification && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{resendNotification}</p>
          </div>
        )}

        {/* Error Banner */}
        {errorMessage && (
          <div className="flex flex-col gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
            {errorMessage.toLowerCase().includes("not verified") && (
              <button
                type="button"
                onClick={handleResendVerification}
                disabled={isResending}
                className="self-start text-xs font-medium text-destructive underline underline-offset-4 hover:opacity-80 transition-opacity cursor-pointer inline-flex items-center gap-1.5 mt-1"
              >
                {isResending ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Resending...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3 w-3" />
                    <span>Resend verification email</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* GitHub OAuth Button & Divider */}
        <GitHubOAuthButton
          label="Sign in with GitHub"
          isLoading={isGitHubLoading}
          disabled={isLoading}
          onClick={handleGitHubSignIn}
        />

        {/* Credentials Form */}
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
                disabled={isLoading || isGitHubLoading}
                className="pl-9 h-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/forgot-password"
                className="inline-flex min-h-8 items-center py-1 text-xs text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                disabled={isLoading || isGitHubLoading}
                className="pl-9 h-9"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-10 mt-2 font-medium bg-white text-black hover:bg-neutral-200 cursor-pointer"
            disabled={isLoading || isGitHubLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col items-center gap-2 border-t border-border pt-4 text-center">
        <p className="text-xs sm:text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="inline-flex min-h-8 items-center py-1 font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
          >
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
