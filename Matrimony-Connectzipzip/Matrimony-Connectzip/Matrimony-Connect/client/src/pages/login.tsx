import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Lock } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";
import PhoneInput from "@/components/phone-input";

const cardStyle = { background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 20%)" };
const inputStyle = { background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" };
const gold = "hsl(43, 85%, 52%)";
const goldText = "hsl(40, 60%, 88%)";
const muted = "hsl(40, 20%, 52%)";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { loginWithPassword } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) return;
    setLoading(true);
    try {
      const user = await loginWithPassword(phone.trim(), password.trim());
      if (user.role === "admin") navigate("/admin/dashboard");
      else if (!user.isProfileComplete) navigate("/create-profile");
      else navigate("/home");
    } catch (err: any) {
      toast({ title: "Login Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "hsl(0, 55%, 5%)" }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full blur-xl opacity-20" style={{ background: gold }} />
              <img src={logoPath} alt="24 Manai Telugu Chettiar" className="relative h-20 w-20 object-contain" />
            </div>
          </div>
          <h1 className="font-bold text-lg leading-tight" style={{ color: "hsl(43, 85%, 55%)" }}>
            24 Manai Telugu Chettiar
          </h1>
          <p className="text-sm" style={{ color: "hsl(40, 40%, 60%)" }}>Matrimony</p>
        </div>

        <div className="rounded-2xl border p-6" style={cardStyle}>
          <div className="mb-5">
            <h2 className="text-lg font-bold mb-1" style={{ color: goldText }}>Login</h2>
            <p className="text-xs" style={{ color: muted }}>Enter your mobile number and password</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label style={{ color: "hsl(40, 40%, 70%)" }}>Mobile Number</Label>
              <PhoneInput
                value={phone}
                onChange={setPhone}
                placeholder="Mobile number"
                style={inputStyle}
              />
            </div>
            <div className="space-y-1.5">
              <Label style={{ color: "hsl(40, 40%, 70%)" }}>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                <Input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-9"
                  style={inputStyle}
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full font-bold"
              disabled={loading || !phone.trim() || !password.trim()}
              style={{ background: gold, color: "hsl(0, 60%, 5%)" }}
            >
              <Lock className="w-4 h-4 mr-2" />
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="text-center text-xs mt-4" style={{ color: "hsl(40, 20%, 45%)" }}>
            New here?{" "}
            <button
              onClick={() => navigate("/register")}
              className="underline underline-offset-2 font-medium"
              style={{ color: "hsl(43, 70%, 60%)" }}
            >
              Create Account
            </button>
          </p>
        </div>

        <p className="text-center text-xs mt-4">
          <button
            onClick={() => navigate("/")}
            className="underline underline-offset-2"
            style={{ color: "hsl(40, 20%, 40%)" }}
          >
            Back to home
          </button>
        </p>
      </div>
    </div>
  );
}
