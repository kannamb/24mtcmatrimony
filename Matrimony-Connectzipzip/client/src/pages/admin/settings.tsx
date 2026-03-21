import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";

export default function AdminSettings() {
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const changeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/admin/change-password", {
        currentPassword,
        newPassword,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to change password");
      return data;
    },
    onSuccess: () => {
      toast({ title: "Password changed", description: "Your admin password has been updated successfully." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords don't match", description: "New password and confirmation must be the same.", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: "Password too short", description: "New password must be at least 6 characters.", variant: "destructive" });
      return;
    }
    changeMutation.mutate();
  };

  const inputCls = "bg-card border-border text-foreground placeholder:text-muted-foreground pr-10";

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-xl mx-auto space-y-6">

        {/* Page header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "hsl(43, 70%, 18%)" }}>
            <ShieldCheck className="w-5 h-5" style={{ color: "hsl(43, 85%, 55%)" }} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Admin Settings</h1>
            <p className="text-sm text-muted-foreground">Manage your admin account security</p>
          </div>
        </div>

        {/* Change Password card */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" style={{ color: "hsl(43, 85%, 55%)" }} />
              <CardTitle className="text-base text-foreground">Change Password</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground text-xs">
              Update your admin login password. Changes take effect immediately.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Current password */}
              <div className="space-y-1.5">
                <Label className="text-sm text-foreground">Current Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showCurrent ? "text" : "password"}
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className={`pl-9 ${inputCls}`}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowCurrent(v => !v)}
                    tabIndex={-1}
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div className="space-y-1.5">
                <Label className="text-sm text-foreground">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showNew ? "text" : "password"}
                    placeholder="Enter new password (min. 6 characters)"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className={`pl-9 ${inputCls}`}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowNew(v => !v)}
                    tabIndex={-1}
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {newPassword && newPassword.length < 6 && (
                  <p className="text-xs text-destructive">Password must be at least 6 characters</p>
                )}
              </div>

              {/* Confirm new password */}
              <div className="space-y-1.5">
                <Label className="text-sm text-foreground">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className={`pl-9 ${inputCls}`}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowConfirm(v => !v)}
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-destructive">Passwords do not match</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full font-semibold"
                style={{ background: "hsl(43, 85%, 52%)", color: "hsl(0, 60%, 5%)" }}
                disabled={
                  changeMutation.isPending ||
                  !currentPassword ||
                  !newPassword ||
                  !confirmPassword ||
                  newPassword !== confirmPassword ||
                  newPassword.length < 6
                }
              >
                <KeyRound className="w-4 h-4 mr-2" />
                {changeMutation.isPending ? "Changing..." : "Change Password"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Info card */}
        <Card className="border-border bg-card">
          <CardContent className="pt-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "hsl(43, 85%, 55%)" }} />
              <div className="text-xs text-muted-foreground space-y-1">
                <p className="font-medium text-foreground">Security Tips</p>
                <p>• Use a strong password with at least 8 characters</p>
                <p>• Mix uppercase, lowercase, numbers and symbols</p>
                <p>• Never share your admin credentials with anyone</p>
                <p>• Change your password periodically for security</p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
