"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface CheckInboxCardProps {
  subtitle: string;
  icon: React.ReactNode;
  iconWrapperClassName: string;
  introText: string;
  email: string;
  expiryText: React.ReactNode;
  statusBanner?: React.ReactNode;
  actions: React.ReactNode;
  footerPrompt: string;
  onRetry: () => void;
}

/**
 * Shared "Check your inbox" confirmation card used after registration and password reset requests.
 */
export function CheckInboxCard({
  subtitle,
  icon,
  iconWrapperClassName,
  introText,
  email,
  expiryText,
  statusBanner,
  actions,
  footerPrompt,
  onRetry,
}: CheckInboxCardProps) {
  return (
    <Card className="w-full max-w-md border-border/80 bg-card/95 shadow-xl backdrop-blur">
      <CardHeader className="text-center pb-4">
        <div>
          <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight">
            Check your inbox
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground mt-1">
            {subtitle}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 text-center">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border ${iconWrapperClassName}`}
        >
          {icon}
        </div>

        <div className="space-y-2 text-sm text-neutral-300">
          <p>{introText}</p>
          <p className="font-semibold text-foreground bg-muted/60 py-1.5 px-3 rounded-md border border-border inline-block break-all">
            {email}
          </p>
          <p className="text-xs text-muted-foreground pt-1">{expiryText}</p>
        </div>

        {statusBanner}

        <div className="pt-2 space-y-2">{actions}</div>
      </CardContent>

      <CardFooter className="flex flex-col items-center gap-2 border-t border-border pt-4 text-center">
        <p className="text-xs text-muted-foreground">
          {footerPrompt}{" "}
          <button
            type="button"
            onClick={onRetry}
            className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors cursor-pointer"
          >
            Try again
          </button>
        </p>
      </CardFooter>
    </Card>
  );
}
