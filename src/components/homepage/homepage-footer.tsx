import Link from "next/link";
import { DevStashLogo } from "@/components/brand/logo";
import { FOOTER_COLUMNS } from "./homepage-data";

/**
 * Homepage footer with brand mark, Product/Resources/Legal link columns,
 * and dynamic copyright year.
 */
export function HomepageFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/80 bg-[#070709] pt-14 pb-8">
      <div className="mx-auto mb-10 grid w-[min(1160px,calc(100%-2.5rem))] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div>
          <Link href="/" className="inline-block" aria-label="DevStash Home">
            <DevStashLogo size="md" />
          </Link>
          <p className="mt-3.5 max-w-[300px] text-[0.88rem] leading-relaxed text-muted-foreground">
            Your developer knowledge hub for snippets, prompts, commands, notes,
            files, images, and links.
          </p>
        </div>

        {FOOTER_COLUMNS.map((col) => (
          <div key={col.heading}>
            <h3 className="mb-3.5 text-[0.85rem] font-semibold tracking-[0.06em] text-foreground uppercase">
              {col.heading}
            </h3>
            <ul className="grid gap-0.5">
              {col.links.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-8 items-center py-1 text-[0.88rem] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  ) : item.href.startsWith("/") ? (
                    <Link
                      href={item.href}
                      className="inline-flex min-h-8 items-center py-1 text-[0.88rem] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="inline-flex min-h-8 items-center py-1 text-[0.88rem] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto w-[min(1160px,calc(100%-2.5rem))] border-t border-border/80 pt-6 text-[0.84rem] text-muted-foreground/80">
        <p>&copy; {currentYear} DevStash. All rights reserved.</p>
      </div>
    </footer>
  );
}
