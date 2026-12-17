# Responsive Dashboard Navbar

## Overview

Fix the dashboard `TopBar` (`src/components/dashboard/top-bar.tsx`) layout so it no longer looks squished on mobile (`< 640px`) or cramped on tablet (`768px–1023px`) viewports.

## Requirements

- **Mobile (`< 640px`)**:
  - Replace the cramped read-only `<Input>` with an icon-only `Search` button (`h-8 w-8`, accessible `aria-label="Search items and collections"`) that opens the `CommandPalette`.
  - Show the full search `<Input>` starting at `sm:` (`640px+`).
- **Tablet (`768px–1023px`, `md` breakpoint)**:
  - Make `"New Collection"` icon-only below `lg:` (`hidden lg:inline` on its label) so the search bar has sufficient width (`~280px+` at `768px`) instead of truncating the placeholder.
  - Hide the `⌘K` keyboard shortcut badge below `lg:` (`hidden lg:block`) and adjust right padding (`pr-3 lg:pr-12`) so the search placeholder is not clipped on tablet.
- **Action Button Label**:
  - Replace the non-standard `xs:` breakpoint classes on the `"New Item"` button with standard Tailwind breakpoints (`hidden sm:inline` for `"New Item"`, `sm:hidden` for `"New"`).
- **Verification**:
  - Verify layout, alignment, and zero horizontal overflow across mobile (`375×812`), small tablet (`640×900`), tablet (`768×1024`), and desktop (`1280×800`) using Playwright MCP.
  - Run `npm test`, `npm run lint`, and `npm run build`.
