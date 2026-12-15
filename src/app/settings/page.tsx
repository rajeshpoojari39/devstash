import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAuthenticatedUserId } from "@/lib/auth";
import { getProfilePageData } from "@/lib/db/profile";
import { AccountActionsCard } from "@/components/settings/account-actions-card";
import { EditorPreferencesCard } from "@/components/settings/editor-preferences-card";

export const metadata: Metadata = {
  title: "Settings - DevStash",
  description: "Manage your account security and preferences",
};

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const userId = await requireAuthenticatedUserId("/settings");
  const profileData = await getProfilePageData(userId);

  if (!profileData) {
    redirect("/sign-in?callbackUrl=/settings");
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account actions, password, and security settings
        </p>
      </div>

      {/* Editor Preferences */}
      <EditorPreferencesCard />

      {/* Account Actions */}
      <AccountActionsCard user={profileData.user} />
    </div>
  );
}
