import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Phone, KeyRound, User, ArrowLeft, Lock, Eye, EyeOff, FlaskConical } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";
import PhoneInput from "@/components/phone-input";
import { sendPhoneOtp, getFirebaseIdToken } from "@/lib/firebase";
import type { ConfirmationResult } from "firebase/auth";

const DEMO_PHONE = "+919000000000";
const DEMO_OTP = "123456";

type Step = "details" | "otp";

const inputStyle = { background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" };
const gold = "hsl(43, 85%, 52%)";

export default function Register() {
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const recaptchaContainerId = "recaptcha-register";

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPhone = phone.trim().replace(/\s+/g, "");
    if (!name.trim() || !normalizedPhone) return;
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      toast({
        title: "Invalid phone number",
        description: "Please include the country code, e.g. +919876543210",
        variant: "destructive",
      });
      return;
    }
    if (password && password !== confirmPassword) {
      toast({ title: "Password mismatch", description: "Passwords do not match", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const result = await sendPhoneOtp(normalizedPhone, recaptchaContainerId);
      setConfirmationResult(result);
      setPhone(normalizedPhone);
      setStep("otp");
      toast({ title: "OTP Sent!", description: `Verification code sent to ${normalizedPhone}` });
    } catch (err: any) {
      toast({ title: "Failed to send OTP", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim() || !confirmationResult) return;
    setLoading(true);
    try {
      await confirmationResult.confirm(otp.trim());
      const idToken = await getFirebaseIdToken();

      const res = await apiRequest("POST", "/api/auth/firebase-phone", {
        idToken,
        phone,
        name: name.trim(),
        ...(password ? { password } : {}),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Registration failed");
      }
      const data = await res.json();
      const user = data.user ?? data;
      qc.setQueryData(["/api/auth/me"], user);
      navigate("/create-profile");
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const resetOtpFlow = () => {
    setStep("details");
    setOtp("");
    setConfirmationResult(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "hsl(0, 55%, 5%)" }}>
      <div id={recaptchaContainerId} />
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

        {/* Demo credentials banner */}
        <div className="rounded-xl border px-4 py-3 mb-3 flex items-start gap-3"
          style={{ background: "hsl(43, 60%, 10%)", borderColor: "hsl(43, 60%, 25%)" }}>
          <FlaskConical className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: gold }} />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold mb-1" style={{ color: gold }}>Demo Credentials</p>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs" style={{ color: "hsl(40, 40%, 65%)" }}>
                  Phone: <span className="font-mono font-bold" style={{ color: "hsl(40, 60%, 88%)" }}>{DEMO_PHONE}</span>
                </p>
                <p className="text-xs" style={{ color: "hsl(40, 40%, 65%)" }}>
                  OTP: <span className="font-mono font-bold" style={{ color: "hsl(40, 60%, 88%)" }}>{DEMO_OTP}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhone(DEMO_PHONE)}
                className="text-xs px-2.5 py-1 rounded-lg font-semibold flex-shrink-0"
                style={{ background: "hsl(43, 70%, 22%)", color: gold, border: "1px solid hsl(43,50%,35%)" }}
              >
                Use Demo
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border p-6" style={{ background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 20%)" }}>
          {step === "details" ? (
            <>
              <div className="mb-5">
                <h2 className="text-lg font-bold mb-1" style={{ color: "hsl(40, 60%, 88%)" }}>Create Account</h2>
                <p className="text-xs" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Join the 24 Manai Telugu Chettiar community
                </p>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                    <Input placeholder="Your full name" value={name} onChange={e => setName(e.target.value)}
                      className="pl-9" style={inputStyle} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Mobile Number</Label>
                  <PhoneInput value={phone} onChange={setPhone} placeholder="Mobile number" style={inputStyle} />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                    Password <span style={{ color: "hsl(40, 20%, 45%)" }}>(optional)</span>
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                    <Input type={showPw ? "text" : "password"} placeholder="Set a password for easy login"
                      value={password} onChange={e => setPassword(e.target.value)}
                      className="pl-9 pr-9" style={inputStyle} />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                      onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                      {showPw
                        ? <EyeOff className="w-4 h-4" style={{ color: "hsl(43, 40%, 50%)" }} />
                        : <Eye className="w-4 h-4" style={{ color: "hsl(43, 40%, 50%)" }} />}
                    </button>
                  </div>
                </div>

                {password && (
                  <div className="space-y-1.5">
                    <Label style={{ color: "hsl(40, 40%, 70%)" }}>Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                      <Input type={showPw ? "text" : "password"} placeholder="Repeat your password"
                        value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                        className="pl-9" style={inputStyle} />
                    </div>
                    {confirmPassword && password !== confirmPassword && (
                      <p className="text-xs" style={{ color: "hsl(0, 70%, 55%)" }}>Passwords do not match</p>
                    )}
                  </div>
                )}

                <Button type="submit" className="w-full font-bold"
                  disabled={loading || !name.trim() || !phone.trim() || (!!password && password !== confirmPassword)}
                  style={{ background: gold, color: "hsl(0, 60%, 5%)" }}>
                  <Phone className="w-4 h-4 mr-2" />
                  {loading ? "Sending OTP..." : "Continue with OTP"}
                </Button>
              </form>

              <p className="text-center text-xs mt-4" style={{ color: "hsl(40, 20%, 45%)" }}>
                Already have an account?{" "}
                <button onClick={() => navigate("/login")} className="underline underline-offset-2 font-medium"
                  style={{ color: "hsl(43, 70%, 60%)" }}>
                  Login
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="mb-5">
                <button onClick={resetOtpFlow} className="flex items-center gap-1.5 text-xs mb-3"
                  style={{ color: "hsl(43, 60%, 55%)" }}>
                  <ArrowLeft className="w-3 h-3" /> Change details
                </button>
                <h2 className="text-lg font-bold mb-1" style={{ color: "hsl(40, 60%, 88%)" }}>Verify OTP</h2>
                <p className="text-xs" style={{ color: "hsl(40, 20%, 52%)" }}>
                  OTP sent to <span style={{ color: "hsl(43, 70%, 60%)" }}>{phone}</span>
                </p>
              </div>

              {/* Demo OTP hint */}
              {phone === DEMO_PHONE && (
                <div className="rounded-lg border px-3 py-2 mb-4 flex items-center justify-between gap-2"
                  style={{ background: "hsl(43, 60%, 10%)", borderColor: "hsl(43, 60%, 25%)" }}>
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-3.5 h-3.5 flex-shrink-0" style={{ color: gold }} />
                    <p className="text-xs" style={{ color: "hsl(40, 40%, 65%)" }}>
                      Demo OTP: <span className="font-mono font-bold text-sm" style={{ color: "hsl(40, 60%, 88%)" }}>{DEMO_OTP}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtp(DEMO_OTP)}
                    className="text-xs px-2 py-0.5 rounded font-semibold flex-shrink-0"
                    style={{ background: "hsl(43, 70%, 22%)", color: gold, border: "1px solid hsl(43,50%,35%)" }}
                  >
                    Fill
                  </button>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>6-Digit OTP</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                    <Input type="text" placeholder="Enter 6-digit OTP" value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="pl-9 text-center text-lg tracking-widest font-bold" maxLength={6}
                      style={inputStyle} autoFocus />
                  </div>
                </div>
                <Button type="submit" className="w-full font-bold" disabled={loading || otp.length !== 6}
                  style={{ background: gold, color: "hsl(0, 60%, 5%)" }}>
                  <KeyRound className="w-4 h-4 mr-2" />
                  {loading ? "Creating Account..." : "Verify & Create Account"}
                </Button>
              </form>
            </>
          )}
        </div>

        <p className="text-xs mt-3 text-center" style={{ color: "hsl(40, 15%, 40%)" }}>
          By registering, you confirm you are from the 24 Manai Telugu Chettiar community.
        </p>
        <p className="text-center text-xs mt-2">
          <button onClick={() => navigate("/")} className="underline underline-offset-2"
            style={{ color: "hsl(40, 20%, 40%)" }}>
            Back to home
          </button>
        </p>
      </div>
    </div>
  );
}
