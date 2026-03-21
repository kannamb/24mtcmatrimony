import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, User, Lock, Eye, EyeOff } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await adminLogin(username, password);
      if (user.role !== "admin") {
        toast({ title: "Access denied", description: "Admin access required", variant: "destructive" });
        return;
      }
      navigate("/admin/dashboard");
    } catch (err: any) {
      toast({ title: "Login failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "hsl(0, 55%, 5%)" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-xl opacity-20" style={{ background: "hsl(43, 85%, 52%)" }} />
              <img src={logoPath} alt="24 Manai Telugu Chettiar" className="relative h-16 w-16 object-contain" />
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-3"
            style={{ background: "hsl(0, 50%, 12%)", border: "1px solid hsl(43, 40%, 22%)", color: "hsl(43, 70%, 60%)" }}>
            <Shield className="w-3 h-3" />
            Administration Portal
          </div>
          <h1 className="text-xl font-bold" style={{ color: "hsl(43, 85%, 55%)" }}>Admin Panel</h1>
          <p className="text-xs mt-1" style={{ color: "hsl(40, 30%, 52%)" }}>24 Manai Telugu Chettiar Matrimony</p>
        </div>

        <div className="rounded-2xl border p-6" style={{ background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 20%)" }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label style={{ color: "hsl(40, 40%, 70%)" }}>Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                <Input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="pl-9"
                  data-testid="input-admin-email"
                  style={{ background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label style={{ color: "hsl(40, 40%, 70%)" }}>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                <Input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pl-9 pr-10"
                  data-testid="input-admin-password"
                  style={{ background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" }}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPwd(!showPwd)} style={{ color: "hsl(40, 30%, 52%)" }}>
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full font-bold" disabled={loading}
              data-testid="button-admin-login-submit"
              style={{ background: "hsl(43, 85%, 52%)", color: "hsl(0, 60%, 5%)" }}>
              {loading ? "Signing in..." : "Sign In as Admin"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs mt-4">
          <button onClick={() => navigate("/")} className="underline underline-offset-4"
            style={{ color: "hsl(40, 20%, 40%)" }}>
            Back to main site
          </button>
        </p>
      </div>
    </div>
  );
}
