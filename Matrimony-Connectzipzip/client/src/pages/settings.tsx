import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { RELIGIONS, CASTES, EDUCATION_OPTIONS, SALARY_RANGES, LOCATIONS, HEIGHT_OPTIONS, WEIGHT_OPTIONS, EATING_HABITS, MANAI_LIST } from "@shared/schema";
import { CitySelectInput } from "@/components/city-select-input";
import { User, Settings as SettingsIcon, Save, LogOut, ChevronRight, Lock, Eye, EyeOff, Phone, Camera, Trash2, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import PhoneInput from "@/components/phone-input";

export default function Settings() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [activeSection, setActiveSection] = useState<"profile" | "account" | "password" | "phone" | null>(null);
  const [pwForm, setPwForm] = useState({ current: "", newPw: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [phoneChangeStep, setPhoneChangeStep] = useState<"enter" | "verify">("enter");
  const [newPhone, setNewPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");

  const [form, setForm] = useState({
    name: user?.name || "",
    age: user?.age?.toString() || "",
    gender: user?.gender || "",
    phone: user?.phone || "",
    height: (user as any)?.height || "",
    weight: (user as any)?.weight || "",
    eatingHabits: (user as any)?.eatingHabits || "",
    religion: user?.religion || "",
    caste: user?.caste || "",
    subcaste: user?.subcaste || "",
    manai: user?.manai || "",
    education: user?.education || "",
    occupation: user?.occupation || "",
    salary: user?.salary || "",
    location: user?.location || "",
    about: user?.about || "",
  });

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("PUT", "/api/profile", data);
      return res.json();
    },
    onSuccess: (data) => {
      qc.setQueryData(["/api/auth/me"], data);
      toast({ title: "Profile updated!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const changePwMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const res = await apiRequest("PUT", "/api/auth/change-password", data);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Password updated successfully!" });
      setPwForm({ current: "", newPw: "", confirm: "" });
      setActiveSection(null);
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleSave = () => {
    updateMutation.mutate({ ...form, age: form.age ? parseInt(form.age) : null });
  };

  const handleChangePw = () => {
    if (pwForm.newPw !== pwForm.confirm) {
      toast({ title: "Passwords don't match", variant: "destructive" });
      return;
    }
    if (pwForm.newPw.length < 6) {
      toast({ title: "Password too short", description: "Must be at least 6 characters", variant: "destructive" });
      return;
    }
    changePwMutation.mutate({ currentPassword: pwForm.current, newPassword: pwForm.newPw });
  };

  const uploadPhotoMutation = useMutation({
    mutationFn: async (photoData: string) => {
      const res = await apiRequest("POST", "/api/profile/photo", { photoData });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message); }
      return res.json();
    },
    onSuccess: (data) => {
      qc.setQueryData(["/api/auth/me"], data);
      toast({ title: "Photo uploaded!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const removePhotoMutation = useMutation({
    mutationFn: async (index: number) => {
      const res = await apiRequest("DELETE", `/api/profile/photo/${index}`);
      if (!res.ok) { const e = await res.json(); throw new Error(e.message); }
      return res.json();
    },
    onSuccess: (data) => {
      qc.setQueryData(["/api/auth/me"], data);
      toast({ title: "Photo removed" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handlePhotoUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "File too large", description: "Max 5MB allowed", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        uploadPhotoMutation.mutate(dataUrl);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const sendPhoneOtpMutation = useMutation({
    mutationFn: async (phone: string) => {
      const res = await apiRequest("POST", "/api/auth/send-phone-change-otp", { newPhone: phone });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message); }
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "OTP Sent!", description: data.message });
      setPhoneChangeStep("verify");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const verifyPhoneOtpMutation = useMutation({
    mutationFn: async ({ phone, otp }: { phone: string; otp: string }) => {
      const res = await apiRequest("PUT", "/api/auth/change-phone", { newPhone: phone, otp });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message); }
      return res.json();
    },
    onSuccess: (data) => {
      qc.setQueryData(["/api/auth/me"], data);
      setForm(f => ({ ...f, phone: data.phone }));
      toast({ title: "Phone number updated!" });
      setActiveSection(null);
      setPhoneChangeStep("enter");
      setNewPhone("");
      setPhoneOtp("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const availableCastes = form.religion ? CASTES[form.religion] || [] : [];

  const settingsSections = [
    {
      id: "profile",
      title: "Edit Profile",
      description: "Update your personal information",
      icon: User,
    },
    {
      id: "account",
      title: "Account Settings",
      description: "Email and security settings",
      icon: SettingsIcon,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">Settings</h1>

        {/* Profile summary card */}
        <div className="bg-card border border-card-border rounded-lg p-4 mb-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            {user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-foreground">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.phone}</p>
            {user?.manai && <p className="text-xs text-muted-foreground">{user.manai}</p>}
            {user?.isApproved ? (
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">Admin Verified</span>
            ) : (
              <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Pending Approval</span>
            )}
          </div>
        </div>

        {/* Profile Photos */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden mb-4">
          <button
            className="w-full flex items-center justify-between p-4 text-left"
            onClick={() => setActiveSection(activeSection === "photos" as any ? null : "photos" as any)}
            data-testid="button-toggle-photos"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Camera className="w-4 h-4 text-accent-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Profile Photos</p>
                <p className="text-xs text-muted-foreground">
                  {user?.profilePhotos?.length || 0}/5 photos uploaded
                </p>
              </div>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", (activeSection as any) === "photos" && "rotate-90")} />
          </button>

          {(activeSection as any) === "photos" && (
            <div className="px-4 pb-4 border-t border-border pt-4">
              <div className="grid grid-cols-3 gap-2 mb-3">
                {(user?.profilePhotos || []).map((photo, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-border"
                    data-testid={`photo-item-${idx}`}>
                    <img src={photo} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <button
                        onClick={() => removePhotoMutation.mutate(idx)}
                        disabled={removePhotoMutation.isPending}
                        className="p-1.5 rounded-full bg-red-600/80 text-white"
                        data-testid={`button-remove-photo-${idx}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {idx === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 text-center text-[10px] py-0.5 bg-black/60 text-white">
                        Main
                      </div>
                    )}
                  </div>
                ))}

                {(user?.profilePhotos?.length || 0) < 5 && (
                  <button
                    onClick={handlePhotoUpload}
                    disabled={uploadPhotoMutation.isPending}
                    className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-colors"
                    style={{ borderColor: "hsl(43, 40%, 25%)" }}
                    data-testid="button-upload-photo"
                  >
                    {uploadPhotoMutation.isPending ? (
                      <span className="text-xs text-muted-foreground">Uploading...</span>
                    ) : (
                      <>
                        <ImagePlus className="w-5 h-5" style={{ color: "hsl(43, 60%, 50%)" }} />
                        <span className="text-xs" style={{ color: "hsl(43, 50%, 50%)" }}>Add Photo</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Upload up to 5 photos. First photo is your main profile picture. JPG/PNG, max 5MB each.
              </p>
            </div>
          )}
        </div>

        {/* Profile edit form */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden mb-4">
          <button
            className="w-full flex items-center justify-between p-4 text-left"
            onClick={() => setActiveSection(activeSection === "profile" ? null : "profile")}
            data-testid="button-toggle-edit-profile"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <User className="w-4 h-4 text-accent-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Edit Profile</p>
                <p className="text-xs text-muted-foreground">Update your personal information</p>
              </div>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", activeSection === "profile" && "rotate-90")} />
          </button>

          {activeSection === "profile" && (
            <div className="px-4 pb-4 border-t border-border pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Full Name</Label>
                  <Input value={form.name} onChange={e => set("name", e.target.value)} data-testid="input-settings-name" />
                </div>
                <div className="space-y-1.5">
                  <Label>Age</Label>
                  <Input type="number" min="18" max="70" value={form.age} onChange={e => set("age", e.target.value)} data-testid="input-settings-age" />
                </div>
                <div className="space-y-1.5">
                  <Label>Gender</Label>
                  <Select value={form.gender} onValueChange={v => set("gender", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Religion</Label>
                  <Select value={form.religion} onValueChange={v => { set("religion", v); set("caste", ""); }}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {RELIGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Caste</Label>
                  <Select value={form.caste} onValueChange={v => set("caste", v)} disabled={!form.religion}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {availableCastes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Sub Caste / Veedu</Label>
                  <Select value={form.manai} onValueChange={v => set("manai", v)}>
                    <SelectTrigger><SelectValue placeholder="Select Veedu" /></SelectTrigger>
                    <SelectContent>
                      {MANAI_LIST.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Education</Label>
                  <Select value={form.education} onValueChange={v => set("education", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {EDUCATION_OPTIONS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Occupation</Label>
                  <Input value={form.occupation} onChange={e => set("occupation", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Annual Income</Label>
                  <Select value={form.salary} onValueChange={v => set("salary", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {SALARY_RANGES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <CitySelectInput
                    value={form.location}
                    onChange={v => set("location", v)}
                    placeholder="Select city"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Height</Label>
                  <Select value={form.height} onValueChange={v => set("height", v)}>
                    <SelectTrigger data-testid="select-settings-height"><SelectValue placeholder="Select height" /></SelectTrigger>
                    <SelectContent>
                      {HEIGHT_OPTIONS.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Weight</Label>
                  <Select value={form.weight} onValueChange={v => set("weight", v)}>
                    <SelectTrigger data-testid="select-settings-weight"><SelectValue placeholder="Select weight" /></SelectTrigger>
                    <SelectContent>
                      {WEIGHT_OPTIONS.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Eating Habits</Label>
                  <Select value={form.eatingHabits} onValueChange={v => set("eatingHabits", v)}>
                    <SelectTrigger data-testid="select-settings-eating"><SelectValue placeholder="Veg / Non-Veg" /></SelectTrigger>
                    <SelectContent>
                      {EATING_HABITS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Phone Number</Label>
                  <div className="flex items-center gap-2">
                    <Input value={form.phone} readOnly className="flex-1 opacity-70 cursor-not-allowed" data-testid="input-settings-phone-readonly" />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-testid="button-change-phone"
                      onClick={() => {
                        setActiveSection("phone");
                        setPhoneChangeStep("enter");
                        setNewPhone("");
                        setPhoneOtp("");
                      }}
                    >
                      Change
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Phone change requires OTP verification</p>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>About Me</Label>
                  <Textarea value={form.about} onChange={e => set("about", e.target.value)} rows={4} />
                </div>
              </div>
              <Button onClick={handleSave} disabled={updateMutation.isPending} data-testid="button-save-settings">
                <Save className="w-4 h-4 mr-2" />
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}
        </div>

        {/* Account info */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden mb-4">
          <button
            className="w-full flex items-center justify-between p-4 text-left"
            onClick={() => setActiveSection(activeSection === "account" ? null : "account")}
            data-testid="button-toggle-account"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <SettingsIcon className="w-4 h-4 text-accent-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Account Settings</p>
                <p className="text-xs text-muted-foreground">Email and account info</p>
              </div>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", activeSection === "account" && "rotate-90")} />
          </button>
          {activeSection === "account" && (
            <div className="px-4 pb-4 border-t border-border pt-4 space-y-3">
              <div className="space-y-1.5">
                <Label>Mobile Number</Label>
                <Input value={user?.phone || ""} disabled className="bg-muted" />
                <p className="text-xs text-muted-foreground">Login is via OTP or password to this number</p>
              </div>
              <div className="space-y-1.5">
                <Label>Sub Caste / Veedu</Label>
                <Input value={user?.manai || "Not set"} disabled className="bg-muted" />
                <p className="text-xs text-muted-foreground">Edit your Veedu in the Edit Profile section above</p>
              </div>
            </div>
          )}
        </div>

        {/* Change Phone Number */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden mb-4">
          <button
            className="w-full flex items-center justify-between p-4 text-left"
            onClick={() => {
              if (activeSection === "phone") { setActiveSection(null); }
              else { setActiveSection("phone"); setPhoneChangeStep("enter"); setNewPhone(""); setPhoneOtp(""); }
            }}
            data-testid="button-toggle-phone-change"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Phone className="w-4 h-4 text-accent-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Change Phone Number</p>
                <p className="text-xs text-muted-foreground">Verify with OTP to change your mobile number</p>
              </div>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", activeSection === "phone" && "rotate-90")} />
          </button>

          {activeSection === "phone" && (
            <div className="px-4 pb-4 border-t border-border pt-4 space-y-4">
              <div className="p-3 rounded-lg border text-xs" style={{ background: "hsl(0, 40%, 10%)", borderColor: "hsl(43, 30%, 20%)", color: "hsl(40, 30%, 65%)" }}>
                Current: <strong className="text-foreground">{user?.phone}</strong>
              </div>

              {phoneChangeStep === "enter" && (
                <>
                  <div className="space-y-1.5">
                    <Label>New Phone Number</Label>
                    <PhoneInput
                      value={newPhone}
                      onChange={setNewPhone}
                      placeholder="New mobile number"
                      data-testid="input-new-phone"
                    />
                  </div>
                  <Button
                    onClick={() => sendPhoneOtpMutation.mutate(newPhone)}
                    disabled={sendPhoneOtpMutation.isPending || !newPhone}
                    data-testid="button-send-phone-otp"
                  >
                    {sendPhoneOtpMutation.isPending ? "Sending..." : "Send OTP"}
                  </Button>
                </>
              )}

              {phoneChangeStep === "verify" && (
                <>
                  <p className="text-sm text-muted-foreground">OTP sent to <strong className="text-foreground">{newPhone}</strong></p>
                  <div className="space-y-1.5">
                    <Label>Enter OTP</Label>
                    <Input
                      value={phoneOtp}
                      onChange={e => setPhoneOtp(e.target.value)}
                      placeholder="6-digit OTP"
                      maxLength={6}
                      data-testid="input-phone-otp"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => verifyPhoneOtpMutation.mutate({ phone: newPhone, otp: phoneOtp })}
                      disabled={verifyPhoneOtpMutation.isPending || phoneOtp.length < 4}
                      data-testid="button-verify-phone-otp"
                    >
                      {verifyPhoneOtpMutation.isPending ? "Verifying..." : "Verify & Change"}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => { setPhoneChangeStep("enter"); setPhoneOtp(""); }}
                      data-testid="button-resend-phone-otp"
                    >
                      Back
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Change Password */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden mb-4">
          <button
            className="w-full flex items-center justify-between p-4 text-left"
            onClick={() => setActiveSection(activeSection === "password" ? null : "password")}
            data-testid="button-toggle-password"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Lock className="w-4 h-4 text-accent-foreground" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">
                  {(user as any)?.password ? "Change Password" : "Set Password"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(user as any)?.password ? "Update your login password" : "Set a password for easy login"}
                </p>
              </div>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform", activeSection === "password" && "rotate-90")} />
          </button>

          {activeSection === "password" && (
            <div className="px-4 pb-4 border-t border-border pt-4 space-y-4">
              {(user as any)?.password && (
                <div className="space-y-1.5">
                  <Label>Current Password</Label>
                  <div className="relative">
                    <Input
                      type={showPw ? "text" : "password"}
                      placeholder="Enter current password"
                      value={pwForm.current}
                      onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))}
                      className="pr-9"
                      data-testid="input-current-password"
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                      onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                      {showPw ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                    </button>
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <Label>New Password</Label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="Minimum 6 characters"
                    value={pwForm.newPw}
                    onChange={e => setPwForm(f => ({ ...f, newPw: e.target.value }))}
                    className="pr-9"
                    data-testid="input-new-password"
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                    {showPw ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Confirm New Password</Label>
                <Input
                  type={showPw ? "text" : "password"}
                  placeholder="Repeat new password"
                  value={pwForm.confirm}
                  onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                  data-testid="input-confirm-new-password"
                />
                {pwForm.confirm && pwForm.newPw !== pwForm.confirm && (
                  <p className="text-xs text-destructive">Passwords do not match</p>
                )}
              </div>
              <Button
                onClick={handleChangePw}
                disabled={changePwMutation.isPending || !pwForm.newPw || (!!((user as any)?.password) && !pwForm.current) || pwForm.newPw !== pwForm.confirm}
                data-testid="button-save-password"
              >
                <Lock className="w-4 h-4 mr-2" />
                {changePwMutation.isPending ? "Saving..." : (user as any)?.password ? "Update Password" : "Set Password"}
              </Button>
            </div>
          )}
        </div>

        {/* Danger zone */}
        <div className="bg-card border border-destructive/30 rounded-lg p-4">
          <h3 className="font-medium text-foreground mb-3">Account Actions</h3>
          <Button variant="outline" onClick={handleLogout} className="text-destructive border-destructive/30" data-testid="button-settings-logout">
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </div>
    </div>
  );
}
