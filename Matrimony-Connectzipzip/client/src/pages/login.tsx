import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Phone, KeyRound, ArrowLeft } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";
import PhoneInput from "@/components/phone-input";
import { apiRequest } from "@/lib/queryClient";

const cardStyle = { background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 20%)" };
const inputStyle = { background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" };
const gold = "hsl(43, 85%, 52%)";
const goldText = "hsl(40, 60%, 88%)";
const muted = "hsl(40, 20%, 52%)";

type Step = "phone" | "otp";

export default function Login() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);

  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = phone.trim().replace(/\s+/g, "");
    if (!normalized) return;
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/send-otp", { phone: normalized });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send OTP");
      setPhone(normalized);
      setStep("otp");
      if (data.demoOtp) setDemoOtp(data.demoOtp);
      toast({ title: "OTP Sent!", description: `Verification code sent to ${normalized}` });
    } catch (err: any) {
      toast({ title: "Failed to send OTP", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) return;
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/verify-otp", { phone, otp: otp.trim() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      qc.setQueryData(["/api/auth/me"], data);

      if (data.role === "admin") {
        navigate("/admin/dashboard");
      } else if (!data.isProfileComplete) {
        navigate("/create-profile");
      } else {
        navigate("/home");
      }
    } catch (err: any) {
      toast({ title: "Verification Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep("phone");
    setOtp("");
    setDemoOtp(null);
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
          {step === "phone" ? (
            <>
              <div className="mb-5">
                <h2 className="text-lg font-bold mb-1" style={{ color: goldText }}>Login with OTP</h2>
                <p className="text-xs" style={{ color: muted }}>Enter your registered mobile number</p>
              </div>
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Mobile Number</Label>
                  <PhoneInput value={phone} onChange={setPhone} placeholder="Mobile number" style={inputStyle} />
                </div>
                <Button
                  type="submit"
                  className="w-full font-bold"
                  disabled={loading || !phone.trim()}
                  style={{ background: gold, color: "hsl(0, 60%, 5%)" }}
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {loading ? "Sending OTP..." : "Send OTP"}
                </Button>
              </form>
              <p className="text-center text-xs mt-4" style={{ color: "hsl(40, 20%, 45%)" }}>
                New here?{" "}
                <button onClick={() => navigate("/register")} className="underline underline-offset-2 font-medium"
                  style={{ color: "hsl(43, 70%, 60%)" }}>
                  Create Account
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="mb-5">
                <button onClick={reset} className="flex items-center gap-1.5 text-xs mb-3"
                  style={{ color: "hsl(43, 60%, 55%)" }}>
                  <ArrowLeft className="w-3 h-3" /> Change number
                </button>
                <h2 className="text-lg font-bold mb-1" style={{ color: goldText }}>Enter OTP</h2>
                <p className="text-xs" style={{ color: muted }}>
                  Code sent to <span style={{ color: gold }}>{phone}</span>
                </p>
                {demoOtp && (
                  <p className="text-xs mt-1 px-2 py-1 rounded" style={{ background: "hsl(43, 40%, 15%)", color: gold }}>
                    Demo OTP: <strong>{demoOtp}</strong>
                  </p>
                )}
              </div>
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>6-Digit OTP</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                    <Input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="pl-9 text-center text-lg tracking-widest font-bold"
                      maxLength={6}
                      style={inputStyle}
                      autoFocus
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full font-bold"
                  disabled={loading || otp.length !== 6}
                  style={{ background: gold, color: "hsl(0, 60%, 5%)" }}
                >
                  <KeyRound className="w-4 h-4 mr-2" />
                  {loading ? "Verifying..." : "Verify & Login"}
                </Button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs mt-4">
          <button onClick={() => navigate("/")} className="underline underline-offset-2"
            style={{ color: "hsl(40, 20%, 40%)" }}>
            Back to home
          </button>
        </p>
      </div>
    </div>
  );
}
