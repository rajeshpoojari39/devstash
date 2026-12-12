import { Key, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChangePasswordDialog } from "@/components/profile/change-password-dialog";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import type { UserProfileInfo } from "@/lib/db/profile";

interface AccountActionsCardProps {
  user: UserProfileInfo;
}

export function AccountActionsCard({ user }: AccountActionsCardProps) {
  return (
    <Card className="border-border/70 bg-card/80 shadow-sm">
      <CardHeader className="p-5 pb-3 border-b border-border/50">
        <CardTitle className="text-base font-semibold">
          Account Actions
        </CardTitle>
        <CardDescription className="text-xs">
          Manage authentication credentials and destructive account actions
        </CardDescription>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        {/* Password Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-border/60 bg-muted/15">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Key className="h-4 w-4 text-muted-foreground shrink-0" />
              <span>Password</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {user.hasPassword
                ? "Update your login password regularly."
                : "Password is managed by GitHub OAuth."}
            </p>
          </div>

          {user.hasPassword ? (
            <ChangePasswordDialog />
          ) : (
            <Badge
              variant="secondary"
              className="text-xs text-muted-foreground font-normal shrink-0"
            >
              GitHub Managed
            </Badge>
          )}
        </div>

        {/* Danger Zone */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-destructive/30 bg-destructive/5">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium text-destructive">
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>Delete Account</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Permanently delete account and all items.
            </p>
          </div>

          <DeleteAccountDialog userEmail={user.email} />
        </div>
      </CardContent>
    </Card>
  );
}
