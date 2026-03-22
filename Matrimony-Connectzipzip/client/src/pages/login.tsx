import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Phone, KeyRound, ArrowLeft, Lock, Eye, EyeOff } from "lucide-react";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";
import PhoneInput from "@/components/phone-input";
import { sendPhoneOtp, getFirebaseIdToken, clearRecaptcha } from "@/lib/firebase";
import { apiRequest } from "@/lib/queryClient";
import type { ConfirmationResult } from "firebase/auth";

const cardStyle = { background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 20%)" };
const inputStyle = { background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" };
const gold = "hsl(43, 85%, 52%)";
const goldText = "hsl(40, 60%, 88%)";
const muted = "hsl(40, 20%, 52%)";

type LoginMode = "otp" | "password";
type OtpStep = "phone" | "otp";

export default function Login() {
  const [mode, setMode] = useState<LoginMode>("otp");

  const [otpStep, setOtpStep] = useState<OtpStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [pwPhone, setPwPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const recaptchaContainerId = "recaptcha-login";

  useEffect(() => {
    return () => { clearRecaptcha(); };
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  function redirectUser(data: any) {
    const user = data.user ?? data;
    qc.setQueryData(["/api/auth/me"], user);
    if (data.isNewUser || !user.isProfileComplete) {
      navigate("/create-profile");
    } else if (user.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      navigate("/home");
    }
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = phone.trim().replace(/\s+/g, "");
    if (!normalized) return;
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
      toast({ title: "Invalid phone number", description: "Please include the country code, e.g. +919876543210", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const result = await sendPhoneOtp(normalized, recaptchaContainerId);
      setConfirmationResult(result);
      setPhone(normalized);
      setOtpStep("otp");
      setCountdown(60);
      toast({ title: "OTP Sent!", description: `Verification code sent to ${normalized}` });
    } catch (err: any) {
      toast({ title: "Failed to send OTP", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setOtp("");
    setLoading(true);
    try {
      const result = await sendPhoneOtp(phone, recaptchaContainerId);
      setConfirmationResult(result);
      setCountdown(60);
      toast({ title: "OTP Resent!", description: `New code sent to ${phone}` });
    } catch (err: any) {
      toast({ title: "Failed to resend OTP", description: err.message, variant: "destructive" });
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
      const res = await apiRequest("POST", "/api/auth/firebase-phone", { idToken, phone });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Login failed");
      }
      redirectUser(await res.json());
    } catch (err: any) {
      toast({ title: "Verification Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = pwPhone.trim().replace(/\s+/g, "");
    if (!normalized || !password) return;
    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/login", { phone: normalized, password });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Login failed");
      }
      redirectUser(await res.json());
    } catch (err: any) {
      toast({ title: "Login Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const resetOtp = () => {
    setOtpStep("phone");
    setOtp("");
    setConfirmationResult(null);
    setCountdown(0);
  };

  const switchMode = (m: LoginMode) => {
    setMode(m);
    resetOtp();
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

        <div className="rounded-2xl border p-6" style={cardStyle}>
          <div className="flex rounded-lg overflow-hidden mb-5 border" style={{ borderColor: "hsl(43, 35%, 22%)" }}>
            <button
              className="flex-1 py-2 text-sm font-semibold transition-all"
              onClick={() => switchMode("otp")}
              style={{
                background: mode === "otp" ? gold : "transparent",
                color: mode === "otp" ? "hsl(0, 60%, 5%)" : muted,
              }}
            >
              <Phone className="w-3.5 h-3.5 inline mr-1.5" />
              OTP Login
            </button>
            <button
              className="flex-1 py-2 text-sm font-semibold transition-all"
              onClick={() => switchMode("password")}
              style={{
                background: mode === "password" ? gold : "transparent",
                color: mode === "password" ? "hsl(0, 60%, 5%)" : muted,
              }}
            >
              <Lock className="w-3.5 h-3.5 inline mr-1.5" />
              Password Login
            </button>
          </div>

          {mode === "otp" ? (
            <>
              {otpStep === "phone" ? (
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
                    <Button type="submit" className="w-full font-bold" disabled={loading || !phone.trim()}
                      style={{ background: gold, color: "hsl(0, 60%, 5%)" }}>
                      <Phone className="w-4 h-4 mr-2" />
                      {loading ? "Sending OTP..." : "Send OTP"}
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <div className="mb-5">
                    <button onClick={resetOtp} className="flex items-center gap-1.5 text-xs mb-3"
                      style={{ color: "hsl(43, 60%, 55%)" }}>
                      <ArrowLeft className="w-3 h-3" /> Change number
                    </button>
                    <h2 className="text-lg font-bold mb-1" style={{ color: goldText }}>Enter OTP</h2>
                    <p className="text-xs" style={{ color: muted }}>
                      Code sent to <span style={{ color: gold }}>{phone}</span>
                    </p>
                  </div>
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label style={{ color: "hsl(40, 40%, 70%)" }}>6-Digit OTP</Label>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                        <Input type="text" placeholder="Enter 6-digit OTP" value={otp}
                          onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          className="pl-9 text-center text-lg tracking-widest font-bold"
                          maxLength={6} style={inputStyle} autoFocus />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        {countdown > 0 ? (
                          <p className="text-xs" style={{ color: muted }}>
                            Expires in <span style={{ color: countdown <= 10 ? "hsl(0,70%,60%)" : gold }}>{countdown}s</span>
                          </p>
                        ) : (
                          <p className="text-xs" style={{ color: "hsl(0,70%,60%)" }}>OTP expired</p>
                        )}
                        <button type="button" onClick={handleResend} disabled={loading || countdown > 0}
                          className="text-xs font-medium underline underline-offset-2 disabled:opacity-40 disabled:cursor-not-allowed"
                          style={{ color: "hsl(43, 70%, 60%)" }}>
                          {loading ? "Sending..." : "Resend OTP"}
                        </button>
                      </div>
                    </div>
                    <Button type="submit" className="w-full font-bold"
                      disabled={loading || otp.length !== 6 || countdown === 0}
                      style={{ background: gold, color: "hsl(0, 60%, 5%)" }}>
                      <KeyRound className="w-4 h-4 mr-2" />
                      {loading ? "Verifying..." : "Verify & Login"}
                    </Button>
                  </form>
                </>
              )}
            </>
          ) : (
            <>
              <div className="mb-5">
                <h2 className="text-lg font-bold mb-1" style={{ color: goldText }}>Login with Password</h2>
                <p className="text-xs" style={{ color: muted }}>Use the password you set during registration</p>
              </div>
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Mobile Number</Label>
                  <PhoneInput value={pwPhone} onChange={setPwPhone} placeholder="Registered mobile number" style={inputStyle} />
                </div>
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(43, 60%, 50%)" }} />
                    <Input
                      type={showPw ? "text" : "password"}
                      placeholder="Your password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="pl-9 pr-9"
                      style={inputStyle}
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                      {showPw
                        ? <EyeOff className="w-4 h-4" style={{ color: "hsl(43, 40%, 50%)" }} />
                        : <Eye className="w-4 h-4" style={{ color: "hsl(43, 40%, 50%)" }} />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full font-bold"
                  disabled={loading || !pwPhone.trim() || !password}
                  style={{ background: gold, color: "hsl(0, 60%, 5%)" }}>
                  <Lock className="w-4 h-4 mr-2" />
                  {loading ? "Logging in..." : "Login with Password"}
                </Button>
                <p className="text-center text-xs" style={{ color: muted }}>
                  Don't have a password?{" "}
                  <button type="button" onClick={() => switchMode("otp")}
                    className="underline underline-offset-2 font-medium" style={{ color: "hsl(43, 70%, 60%)" }}>
                    Use OTP instead
                  </button>
                </p>
              </form>
            </>
          )}

          <p className="text-center text-xs mt-4" style={{ color: "hsl(40, 20%, 45%)" }}>
            New here?{" "}
            <button onClick={() => navigate("/register")} className="underline underline-offset-2 font-medium"
              style={{ color: "hsl(43, 70%, 60%)" }}>
              Create Account
            </button>
          </p>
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
