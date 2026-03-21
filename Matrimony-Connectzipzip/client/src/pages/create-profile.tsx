import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ChevronRight, ChevronLeft, User, BookOpen, Briefcase, MapPin, FileText, Camera, CheckCircle, AlertCircle } from "lucide-react";
import { EDUCATION_OPTIONS, SALARY_RANGES, LOCATIONS, HEIGHT_OPTIONS, WEIGHT_OPTIONS, EATING_HABITS } from "@shared/schema";
import { cn } from "@/lib/utils";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

const steps = [
  { id: 1, title: "Personal", icon: User },
  { id: 2, title: "Photo", icon: Camera },
  { id: 3, title: "Community", icon: BookOpen },
  { id: 4, title: "Career", icon: Briefcase },
  { id: 5, title: "Location", icon: MapPin },
  { id: 6, title: "Document", icon: FileText },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function CreateProfile() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [step, setStep] = useState(1);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [docPreview, setDocPreview] = useState<string>("");
  const [docFileName, setDocFileName] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const [form, setForm] = useState({
    name: user?.name || "",
    age: user?.age?.toString() || "",
    gender: user?.gender || "",
    dateOfBirth: user?.dateOfBirth || "",
    height: (user as any)?.height || "",
    weight: (user as any)?.weight || "",
    eatingHabits: (user as any)?.eatingHabits || "",
    manai: user?.manai || "",
    religion: "Hindu",
    caste: "24 Manai Telugu Chettiar",
    subcaste: user?.subcaste || "",
    education: user?.education || "",
    occupation: user?.occupation || "",
    salary: user?.salary || "",
    location: user?.location || "",
    about: user?.about || "",
    govtDocUrl: (user as any)?.govtDocUrl || "",
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("PUT", "/api/profile", data);
      return res.json();
    },
    onSuccess: (data) => {
      qc.setQueryData(["/api/auth/me"], data);
      toast({ title: "Profile saved!", description: "Your profile is under admin review." });
      navigate("/home");
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const set = (key: string, val: string) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: false }));
  };

  const handlePhotoSelect = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "File too large", description: "Max 5MB allowed", variant: "destructive" });
        return;
      }
      setPhotoUploading(true);
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setPhotoPreview(dataUrl);
        const res = await apiRequest("POST", "/api/profile/photo", { photoData: dataUrl });
        if (!res.ok) throw new Error("Upload failed");
        setPhotoUploaded(true);
        toast({ title: "Photo uploaded!", description: "Your profile photo has been saved." });
      } catch {
        toast({ title: "Upload failed", description: "Could not upload photo. Try again.", variant: "destructive" });
      } finally {
        setPhotoUploading(false);
      }
    };
    input.click();
  };

  const handleDocSelect = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*,.pdf";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "File too large", description: "Max 5MB allowed", variant: "destructive" });
        return;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setDocPreview(dataUrl);
        setDocFileName(file.name);
        set("govtDocUrl", dataUrl);
        toast({ title: "Document selected", description: file.name });
      } catch {
        toast({ title: "Error reading file", variant: "destructive" });
      }
    };
    input.click();
  };

  const validate = (stepNum: number): boolean => {
    const newErrors: Record<string, boolean> = {};

    if (stepNum === 1) {
      if (!form.name.trim()) newErrors.name = true;
      if (!form.age) newErrors.age = true;
      if (!form.gender) newErrors.gender = true;
    }
    if (stepNum === 3) {
      if (!form.manai) newErrors.manai = true;
    }
    if (stepNum === 4) {
      if (!form.education) newErrors.education = true;
    }
    if (stepNum === 5) {
      if (!form.location) newErrors.location = true;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validate(step)) {
      toast({ title: "Please fill all required fields", description: "Fields marked with * are mandatory", variant: "destructive" });
      return;
    }
    if (step < 6) setStep(s => s + 1);
  };

  const handleSubmit = () => {
    updateMutation.mutate({
      ...form,
      age: form.age ? parseInt(form.age) : null,
    });
  };

  const inputStyle = { background: "hsl(0, 45%, 12%)", borderColor: "hsl(43, 40%, 22%)", color: "hsl(40, 60%, 88%)" };
  const errorInputStyle = { background: "hsl(0, 45%, 12%)", borderColor: "hsl(0, 70%, 50%)", color: "hsl(40, 60%, 88%)" };
  const gold = "hsl(43, 85%, 52%)";

  const FieldError = ({ field }: { field: string }) =>
    errors[field] ? (
      <p className="flex items-center gap-1 text-xs mt-1" style={{ color: "hsl(0, 70%, 60%)" }}>
        <AlertCircle className="w-3 h-3" /> This field is required
      </p>
    ) : null;

  return (
    <div className="min-h-screen" style={{ background: "hsl(0, 55%, 5%)" }}>
      <header className="sticky top-0 z-50 border-b" style={{ background: "hsl(0, 60%, 4%)", borderColor: "hsl(43, 40%, 18%)" }}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <img src={logoPath} alt="Logo" className="h-8 w-8 object-contain" />
          <span className="font-semibold text-sm" style={{ color: "hsl(43, 80%, 60%)" }}>Create Your Community Profile</span>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Progress steps */}
        <div className="flex items-center gap-0 mb-6 overflow-x-auto pb-1">
          {steps.map((s, idx) => (
            <div key={s.id} className="flex items-center flex-1 min-w-0">
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
                )} style={{
                  background: step > s.id ? "hsl(43, 60%, 25%)" : step === s.id ? gold : "hsl(0, 45%, 14%)",
                  color: step === s.id ? "hsl(0, 60%, 5%)" : step > s.id ? "hsl(43, 70%, 60%)" : "hsl(40, 20%, 45%)"
                }}>
                  {step > s.id ? "✓" : s.id}
                </div>
                <span className="text-xs hidden sm:block" style={{
                  color: step >= s.id ? "hsl(43, 70%, 65%)" : "hsl(40, 20%, 40%)"
                }}>{s.title}</span>
              </div>
              {idx < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-1" style={{
                  background: step > s.id ? "hsl(43, 60%, 30%)" : "hsl(0, 45%, 16%)"
                }} />
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border p-6" style={{ background: "hsl(0, 55%, 8%)", borderColor: "hsl(43, 40%, 20%)" }}>

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "hsl(43, 80%, 62%)" }}>Personal Information</h2>
                <p className="text-xs mt-0.5" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Fields marked with <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span> are required
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                    Full Name <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span>
                  </Label>
                  <Input value={form.name} onChange={e => set("name", e.target.value)}
                    placeholder="Your full name"
                    style={errors.name ? errorInputStyle : inputStyle}
                    className={errors.name ? "ring-1 ring-red-500" : ""} />
                  <FieldError field="name" />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                    Age <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span>
                  </Label>
                  <Input type="number" min="18" max="60" value={form.age}
                    onChange={e => set("age", e.target.value)} placeholder="e.g. 27"
                    style={errors.age ? errorInputStyle : inputStyle}
                    className={errors.age ? "ring-1 ring-red-500" : ""} />
                  <FieldError field="age" />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                    Gender <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span>
                  </Label>
                  <Select value={form.gender} onValueChange={v => set("gender", v)}>
                    <SelectTrigger style={errors.gender ? errorInputStyle : inputStyle}
                      className={errors.gender ? "ring-1 ring-red-500" : ""}>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError field="gender" />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Date of Birth</Label>
                  <Input type="date" value={form.dateOfBirth} onChange={e => set("dateOfBirth", e.target.value)}
                    style={inputStyle} />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Height</Label>
                  <Select value={form.height} onValueChange={v => set("height", v)}>
                    <SelectTrigger style={inputStyle}>
                      <SelectValue placeholder="Select height" />
                    </SelectTrigger>
                    <SelectContent>
                      {HEIGHT_OPTIONS.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Weight</Label>
                  <Select value={form.weight} onValueChange={v => set("weight", v)}>
                    <SelectTrigger style={inputStyle}>
                      <SelectValue placeholder="Select weight" />
                    </SelectTrigger>
                    <SelectContent>
                      {WEIGHT_OPTIONS.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Eating Habits</Label>
                  <Select value={form.eatingHabits} onValueChange={v => set("eatingHabits", v)}>
                    <SelectTrigger style={inputStyle}>
                      <SelectValue placeholder="Veg / Non-Veg" />
                    </SelectTrigger>
                    <SelectContent>
                      {EATING_HABITS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Profile Photo */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "hsl(43, 80%, 62%)" }}>Profile Photo</h2>
                <p className="text-xs mt-0.5" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Add a clear photo of yourself to attract the right matches
                </p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <div
                  className="relative w-36 h-36 rounded-full overflow-hidden border-4 cursor-pointer flex items-center justify-center"
                  style={{ borderColor: photoPreview ? gold : "hsl(43, 35%, 20%)", background: "hsl(0, 45%, 11%)" }}
                  onClick={handlePhotoSelect}
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-2" style={{ color: "hsl(40, 20%, 45%)" }}>
                      <Camera className="w-10 h-10" style={{ color: "hsl(43, 50%, 40%)" }} />
                      <span className="text-xs text-center px-2">Tap to add photo</span>
                    </div>
                  )}
                  {photoUploading && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full" style={{ background: "rgba(0,0,0,0.6)" }}>
                      <span className="text-xs text-white">Uploading...</span>
                    </div>
                  )}
                </div>

                {photoUploaded && (
                  <div className="flex items-center gap-2 text-sm" style={{ color: "hsl(142, 70%, 55%)" }}>
                    <CheckCircle className="w-4 h-4" />
                    Photo uploaded successfully
                  </div>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePhotoSelect}
                  disabled={photoUploading}
                  style={{ borderColor: "hsl(43, 40%, 25%)", color: "hsl(43, 70%, 65%)" }}
                >
                  <Camera className="w-4 h-4 mr-2" />
                  {photoPreview ? "Change Photo" : "Upload Photo"}
                </Button>

                <p className="text-xs text-center" style={{ color: "hsl(40, 20%, 42%)" }}>
                  JPG or PNG • Max 5MB • A good photo increases your chances of finding a match
                </p>
              </div>

              <div className="p-3 rounded-lg border text-xs" style={{ background: "hsl(0, 45%, 10%)", borderColor: "hsl(43, 35%, 18%)", color: "hsl(40, 30%, 60%)" }}>
                Adding a profile photo is optional but <strong style={{ color: "hsl(43, 70%, 60%)" }}>strongly recommended</strong>. Profiles with photos receive significantly more interest.
              </div>
            </div>
          )}

          {/* Step 3: Community */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "hsl(43, 80%, 62%)" }}>Community Details</h2>
                <p className="text-xs mt-0.5" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Fields marked with <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span> are required
                </p>
              </div>

              <div className="p-3 rounded-lg border" style={{ background: "hsl(0, 45%, 10%)", borderColor: "hsl(43, 35%, 18%)" }}>
                <p className="text-xs font-medium mb-1" style={{ color: "hsl(43, 70%, 60%)" }}>Community: 24 Manai Telugu Chettiar</p>
                <p className="text-xs" style={{ color: "hsl(40, 20%, 50%)" }}>Caste: Auto-filled as 24 Manai Telugu Chettiar</p>
              </div>

              <div className="space-y-3">
                <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                  Veedu <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span>
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  {["8 Veedu", "16 Veedu"].map(veedu => (
                    <button
                      key={veedu}
                      type="button"
                      onClick={() => set("manai", veedu)}
                      className="py-5 rounded-xl text-sm font-bold transition-all border"
                      style={{
                        background: form.manai === veedu ? gold : "hsl(0, 45%, 11%)",
                        borderColor: form.manai === veedu ? gold : errors.manai ? "hsl(0, 70%, 50%)" : "hsl(0, 40%, 20%)",
                        color: form.manai === veedu ? "hsl(0, 60%, 5%)" : "hsl(40, 30%, 65%)",
                        boxShadow: errors.manai && !form.manai ? "0 0 0 1px hsl(0, 70%, 50%)" : "none",
                      }}
                    >
                      {veedu}
                    </button>
                  ))}
                </div>
                {errors.manai && (
                  <p className="flex items-center gap-1 text-xs" style={{ color: "hsl(0, 70%, 60%)" }}>
                    <AlertCircle className="w-3 h-3" /> Please select your Veedu
                  </p>
                )}
                {form.manai && (
                  <p className="text-xs" style={{ color: "hsl(43, 60%, 55%)" }}>
                    Selected: <strong>{form.manai}</strong>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Career */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "hsl(43, 80%, 62%)" }}>Education & Career</h2>
                <p className="text-xs mt-0.5" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Fields marked with <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span> are required
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                    Education <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span>
                  </Label>
                  <Select value={form.education} onValueChange={v => set("education", v)}>
                    <SelectTrigger style={errors.education ? errorInputStyle : inputStyle}
                      className={errors.education ? "ring-1 ring-red-500" : ""}>
                      <SelectValue placeholder="Highest qualification" />
                    </SelectTrigger>
                    <SelectContent>
                      {EDUCATION_OPTIONS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FieldError field="education" />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Occupation</Label>
                  <Input value={form.occupation} onChange={e => set("occupation", e.target.value)}
                    placeholder="e.g. Software Engineer" style={inputStyle} />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>Annual Income</Label>
                  <Select value={form.salary} onValueChange={v => set("salary", v)}>
                    <SelectTrigger style={inputStyle}>
                      <SelectValue placeholder="Select range" />
                    </SelectTrigger>
                    <SelectContent>
                      {SALARY_RANGES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Location & About */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "hsl(43, 80%, 62%)" }}>Location & About You</h2>
                <p className="text-xs mt-0.5" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Fields marked with <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span> are required
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                    District / City <span style={{ color: "hsl(0, 70%, 60%)" }}>*</span>
                  </Label>
                  <Select value={form.location} onValueChange={v => set("location", v)}>
                    <SelectTrigger style={errors.location ? errorInputStyle : inputStyle}
                      className={errors.location ? "ring-1 ring-red-500" : ""}>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOCATIONS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FieldError field="location" />
                </div>

                <div className="space-y-1.5">
                  <Label style={{ color: "hsl(40, 40%, 70%)" }}>About Yourself</Label>
                  <Textarea
                    value={form.about}
                    onChange={e => set("about", e.target.value)}
                    placeholder="Tell potential partners about yourself, your interests, family background and what you're looking for..."
                    rows={4}
                    style={inputStyle}
                  />
                  <p className="text-xs" style={{ color: "hsl(40, 20%, 45%)" }}>{form.about.length}/500 characters</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Document Upload */}
          {step === 6 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold" style={{ color: "hsl(43, 80%, 62%)" }}>Identity Verification</h2>
                <p className="text-xs mt-0.5" style={{ color: "hsl(40, 20%, 52%)" }}>
                  Upload your Aadhaar card or any government-issued photo ID for verification
                </p>
              </div>

              <div className="p-4 rounded-lg border space-y-3" style={{ background: "hsl(0, 45%, 10%)", borderColor: "hsl(43, 35%, 18%)" }}>
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: "hsl(43, 70%, 55%)" }} />
                  <div>
                    <p className="text-sm font-medium" style={{ color: "hsl(43, 70%, 65%)" }}>Why do we need this?</p>
                    <p className="text-xs mt-1" style={{ color: "hsl(40, 20%, 52%)" }}>
                      Identity verification ensures all profiles are genuine and from the 24 Manai Telugu Chettiar community.
                      Verified profiles get a <span style={{ color: "hsl(142, 70%, 55%)" }}>✓ ID Verified</span> badge.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label style={{ color: "hsl(40, 40%, 70%)" }}>
                  Accepted: Aadhaar Card, Voter ID, Passport, Driving Licence
                </Label>

                {docPreview && docPreview.startsWith("data:image") ? (
                  <div className="relative rounded-lg overflow-hidden border" style={{ borderColor: "hsl(142, 50%, 30%)" }}>
                    <img src={docPreview} alt="Document" className="w-full max-h-48 object-contain" style={{ background: "hsl(0, 45%, 10%)" }} />
                    <div className="absolute top-2 right-2">
                      <button
                        type="button"
                        className="text-xs px-2 py-1 rounded"
                        style={{ background: "hsl(0, 60%, 25%)", color: "hsl(0, 70%, 70%)" }}
                        onClick={() => { setDocPreview(""); setDocFileName(""); set("govtDocUrl", ""); }}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="p-2 flex items-center gap-2" style={{ background: "hsl(0, 45%, 10%)" }}>
                      <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: "hsl(142, 70%, 55%)" }} />
                      <span className="text-xs truncate" style={{ color: "hsl(142, 70%, 65%)" }}>{docFileName}</span>
                    </div>
                  </div>
                ) : docPreview ? (
                  <div className="flex items-center gap-2 p-3 rounded-lg border" style={{ borderColor: "hsl(142, 50%, 30%)", background: "hsl(0, 45%, 10%)" }}>
                    <FileText className="w-5 h-5" style={{ color: "hsl(142, 70%, 55%)" }} />
                    <span className="text-sm truncate flex-1" style={{ color: "hsl(142, 70%, 65%)" }}>{docFileName}</span>
                    <button
                      type="button"
                      className="text-xs"
                      style={{ color: "hsl(0, 60%, 55%)" }}
                      onClick={() => { setDocPreview(""); setDocFileName(""); set("govtDocUrl", ""); }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div
                    className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors"
                    style={{ borderColor: "hsl(43, 35%, 22%)", background: "hsl(0, 45%, 10%)" }}
                    onClick={handleDocSelect}
                  >
                    <FileText className="w-8 h-8 mx-auto mb-2" style={{ color: "hsl(43, 50%, 40%)" }} />
                    <p className="text-sm" style={{ color: "hsl(40, 30%, 60%)" }}>Click to upload document</p>
                    <p className="text-xs mt-1" style={{ color: "hsl(40, 20%, 40%)" }}>JPG, PNG or PDF • Max 5MB</p>
                  </div>
                )}

                {!docPreview && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDocSelect}
                    className="w-full"
                    style={{ borderColor: "hsl(43, 40%, 22%)", color: "hsl(43, 60%, 60%)" }}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Select Document
                  </Button>
                )}
              </div>

              <p className="text-xs p-3 rounded-lg border" style={{ background: "hsl(0, 45%, 10%)", borderColor: "hsl(43, 35%, 18%)", color: "hsl(43, 60%, 55%)" }}>
                Document upload is optional but recommended. Admin will review and verify your identity. You can skip this step.
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-5">
          {step > 1 ? (
            <Button variant="outline" onClick={() => { setErrors({}); setStep(s => s - 1); }}
              style={{ borderColor: "hsl(43, 40%, 22%)", color: "hsl(43, 60%, 65%)", background: "transparent" }}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Back
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => navigate("/home")}
              style={{ color: "hsl(40, 20%, 50%)" }}>
              Skip for now
            </Button>
          )}

          {step < 6 ? (
            step === 2 && !photoPreview ? (
              <Button onClick={handleNext} variant="ghost"
                style={{ color: "hsl(40, 20%, 52%)", border: "1px solid hsl(43, 30%, 20%)" }}>
                Skip for now <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleNext}
                style={{ background: gold, color: "hsl(0, 60%, 5%)", fontWeight: "700" }}>
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )
          ) : (
            <Button onClick={handleSubmit} disabled={updateMutation.isPending}
              style={{ background: gold, color: "hsl(0, 60%, 5%)", fontWeight: "700" }}>
              {updateMutation.isPending ? "Saving..." : "Submit for Approval"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
