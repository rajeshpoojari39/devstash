import { requireAuthenticatedUserId } from "@/lib/auth";
import { getSidebarData } from "@/lib/db/items";
import { getGlobalSearchData } from "@/lib/db/search";
import { getEditorPreferences } from "@/lib/db/preferences";
import { SidebarProvider } from "@/components/dashboard/sidebar-context";
import { EditorPreferencesProvider } from "@/components/settings/editor-preferences-context";
import { Sidebar } from "@/components/dashboard/sidebar";
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { TopBar } from "@/components/dashboard/top-bar";
import { ItemDrawerProvider } from "@/components/items/item-drawer-context";

export const dynamic = "force-dynamic";

export default async function CollectionsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const targetUserId = await requireAuthenticatedUserId("/collections");
  const [sidebarData, searchData, editorPreferences] = await Promise.all([
    getSidebarData(targetUserId),
    getGlobalSearchData(targetUserId),
    getEditorPreferences(targetUserId),
  ]);

  return (
    <SidebarProvider>
      <EditorPreferencesProvider initialPreferences={editorPreferences}>
        <ItemDrawerProvider isPro={sidebarData.user?.isPro ?? false}>
        <div className="h-screen w-full overflow-hidden bg-background text-foreground flex flex-col">
          {/* Full-width TopBar fixed across top */}
          <TopBar searchData={searchData} isPro={sidebarData.user?.isPro ?? false} />

          {/* Layout Area below TopBar */}
          <div className="flex flex-1 h-[calc(100vh-3.5rem)] w-full overflow-hidden">
            {/* Desktop Collapsible Sidebar (Fixed height) */}
            <Sidebar
              itemTypes={sidebarData.itemTypes}
              collections={sidebarData.collections}
              user={sidebarData.user}
            />

            {/* Mobile Drawer Sidebar */}
            <MobileSidebar
              itemTypes={sidebarData.itemTypes}
              collections={sidebarData.collections}
              user={sidebarData.user}
            />

            {/* Main Content Area: Only this section scrolls */}
            <main className="flex-1 h-full min-w-0 overflow-y-auto overflow-x-hidden p-4 md:p-6">
              {children}
            </main>
          </div>
        </div>
        </ItemDrawerProvider>
      </EditorPreferencesProvider>
    </SidebarProvider>
  );
}
