"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { DevStashLogo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { HOMEPAGE_NAV_LINKS } from "./homepage-data";

interface HomepageNavbarProps {
  isAuthenticated?: boolean;
}

/**
 * Fixed top navigation bar with scroll-reactive backdrop, desktop links,
 * auth-aware actions, and a ShadCN Sheet mobile drawer.
 */
export function HomepageNavbar({ isAuthenticated = false }: HomepageNavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 flex h-[4.25rem] items-center border-b transition-colors duration-200",
        isScrolled
          ? "border-border/80 bg-[#09090b]/92 backdrop-blur-lg"
          : "border-white/[0.04] bg-[#09090b]/35 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex w-[min(1160px,calc(100%-2.5rem))] items-center justify-between gap-6">
        <Link href="/" aria-label="DevStash Home" className="shrink-0">
          <DevStashLogo size="md" />
        </Link>

        <nav className="hidden md:block" aria-label="Primary">
          <ul className="flex items-center gap-4">
            {HOMEPAGE_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href.startsWith("#") ? `/${link.href}` : link.href}
                  className="inline-flex min-h-9 items-center px-2 py-1.5 text-[0.925rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 px-4 font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-400 hover:to-indigo-500"
              )}
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-9 px-4 font-semibold text-muted-foreground hover:text-foreground"
                )}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 px-4 font-semibold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-400 hover:to-indigo-500"
                )}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            aria-label="Toggle navigation menu"
            className="inline-flex size-10 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted md:hidden"
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(85vw,20rem)] border-border bg-[#111116] p-6">
            <SheetHeader className="p-0 pb-4 text-left">
              <SheetTitle>
                <DevStashLogo size="sm" />
              </SheetTitle>
            </SheetHeader>

            <nav aria-label="Mobile Navigation" className="flex flex-col gap-6">
              <ul className="grid gap-1">
                {HOMEPAGE_NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href.startsWith("#") ? `/${link.href}` : link.href}
                      onClick={closeMobile}
                      className="block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                    >
                      {link.mobileLabel ?? link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="grid gap-2.5 border-t border-border pt-4">
                {isAuthenticated ? (
                  <Link
                    href="/dashboard"
                    onClick={closeMobile}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "h-10 w-full bg-gradient-to-br from-indigo-500 to-indigo-600 font-semibold text-white shadow-md shadow-indigo-500/25"
                    )}
                  >
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/sign-in"
                      onClick={closeMobile}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "h-10 w-full font-semibold text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={closeMobile}
                      className={cn(
                        buttonVariants({ variant: "default" }),
                        "h-10 w-full bg-gradient-to-br from-indigo-500 to-indigo-600 font-semibold text-white shadow-md shadow-indigo-500/25"
                      )}
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
