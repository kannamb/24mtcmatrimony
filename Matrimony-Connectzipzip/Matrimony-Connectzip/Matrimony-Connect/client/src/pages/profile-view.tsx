import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Heart, MapPin, GraduationCap, Briefcase, Phone,
  ChevronLeft, Star, Flag, MessageCircle, User, Ruler, Weight, ShieldCheck, Lock, Unlock, Crown, Utensils
} from "lucide-react";
import type { User as UserType, Interest } from "@shared/schema";
import { cn } from "@/lib/utils";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

import type { PlanType } from "@shared/schema";

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

const gradients = [
  "from-rose-400 to-pink-600",
  "from-violet-400 to-purple-600",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-600",
  "from-sky-400 to-blue-600",
];

export default function ProfileView() {
  const params = useParams<{ id: string }>();
  const { user: me } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [reportReason, setReportReason] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [revealedPhone, setRevealedPhone] = useState<string | null>(null);

  const currentPlan = ((me as any)?.plan ?? "free") as PlanType;
  const isPaidUser = currentPlan === "silver" || currentPlan === "gold";

  const revealPhoneMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/plan/reveal-phone/${params.id}`);
      return res.json();
    },
    onSuccess: (data: { phone: string }) => {
      setRevealedPhone(data.phone);
      qc.invalidateQueries({ queryKey: ["/api/plan/status"] });
    },
    onError: (e: any) => {
      let msg = e.message || "Could not reveal phone number.";
      try {
        const jsonStart = msg.indexOf("{");
        if (jsonStart !== -1) {
          const parsed = JSON.parse(msg.slice(jsonStart));
          if (parsed.message) msg = parsed.message;
        }
      } catch {}
      toast({
        title: msg.includes("Upgrade") || msg.includes("limit") ? "Plan Upgrade Required" : "Error",
        description: msg,
        variant: "destructive",
      });
    },
  });

  const { data: profile, isLoading } = useQuery<Omit<UserType, "password">>({
    queryKey: ["/api/profile", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/profile/${params.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Profile not found");
      return res.json();
    },
    enabled: !!params.id,
  });

  const { data: interestCheck } = useQuery<{ interest: Interest | null }>({
    queryKey: ["/api/interests/check", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/interests/check/${params.id}`, { credentials: "include" });
      return res.json();
    },
    enabled: !!params.id,
  });

  const { data: favCheck } = useQuery<{ isFavourite: boolean }>({
    queryKey: ["/api/favourites/check", params.id],
    queryFn: async () => {
      const res = await fetch(`/api/favourites/check/${params.id}`, { credentials: "include" });
      return res.json();
    },
    enabled: !!params.id,
  });

  const interestMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/interests", { toUserId: params.id });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/interests/check", params.id] });
      qc.invalidateQueries({ queryKey: ["/api/interests/sent"] });
      toast({ title: "Interest sent!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const favMutation = useMutation({
    mutationFn: async (isFav: boolean) => {
      if (isFav) {
        await apiRequest("DELETE", `/api/favourites/${params.id}`);
      } else {
        await apiRequest("POST", "/api/favourites", { favouriteUserId: params.id });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/favourites/check", params.id] });
      qc.invalidateQueries({ queryKey: ["/api/favourites"] });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/reports", {
        reportedId: params.id,
        reason: reportReason,
        description: reportDesc,
      });
      return res.json();
    },
    onSuccess: () => {
      setReportOpen(false);
      toast({ title: "Report submitted", description: "We'll review this profile." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <User className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-foreground font-medium">Profile not found</p>
          <Button variant="ghost" onClick={() => navigate("/home")} className="mt-3">Go back</Button>
        </div>
      </div>
    );
  }

  const gradientIdx = profile.name.charCodeAt(0) % gradients.length;
  const isFav = favCheck?.isFavourite ?? false;
  const interestStatus = interestCheck?.interest?.status;

  const infoItems = [
    { icon: GraduationCap, label: "Education", value: profile.education },
    { icon: Briefcase, label: "Occupation", value: profile.occupation },
    { icon: MapPin, label: "Location", value: profile.location },
    { icon: Heart, label: "Religion", value: profile.religion },
    { icon: User, label: "Caste", value: profile.caste },
    { icon: User, label: "Manai", value: (profile as any).manai },
    { icon: Phone, label: "Income", value: profile.salary },
    { icon: Ruler, label: "Height", value: (profile as any).height },
    { icon: Weight, label: "Weight", value: (profile as any).weight },
    { icon: Utensils, label: "Eating Habits", value: (profile as any).eatingHabits },
  ].filter(i => i.value);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Back */}
        <Button variant="ghost" size="sm" onClick={() => navigate(-1 as any)} className="mb-4" data-testid="button-back">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>

        {/* Profile header card */}
        <div className="bg-card border border-card-border rounded-lg overflow-hidden mb-4">
          {/* Cover gradient */}
          <div className={cn("h-24 bg-gradient-to-r", gradients[gradientIdx])} />

          {/* Avatar */}
          <div className="px-5 pb-5">
            <div className="flex items-end justify-between -mt-10 mb-4">
              <div className={cn(
                "relative w-20 h-20 rounded-xl border-4 border-card bg-gradient-to-br flex items-center justify-center text-white text-xl font-bold overflow-hidden",
                gradients[gradientIdx]
              )}>
                {profile.profilePhotos && profile.profilePhotos.length > 0 ? (
                  isPaidUser || me?.id === profile.id ? (
                    <img src={profile.profilePhotos[0]} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <img src={profile.profilePhotos[0]} alt="" className="w-full h-full object-cover blur-md scale-110" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                        <Lock className="w-5 h-5 text-white" />
                      </div>
                    </>
                  )
                ) : (
                  getInitials(profile.name)
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 mt-10">
                <button
                  className="p-2 rounded-full border border-border bg-background text-muted-foreground transition-colors"
                  onClick={() => favMutation.mutate(isFav)}
                  data-testid="button-toggle-favourite"
                >
                  <Star className={cn("w-4 h-4", isFav && "fill-amber-400 text-amber-400")} />
                </button>

                <Dialog open={reportOpen} onOpenChange={setReportOpen}>
                  <DialogTrigger asChild>
                    <button className="p-2 rounded-full border border-border bg-background text-muted-foreground" data-testid="button-report">
                      <Flag className="w-4 h-4" />
                    </button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Report Profile</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 pt-2">
                      <Select value={reportReason} onValueChange={setReportReason}>
                        <SelectTrigger>
                          <SelectValue placeholder="Reason for report" />
                        </SelectTrigger>
                        <SelectContent>
                          {["Fake Profile", "Inappropriate Content", "Spam", "Harassment", "Other"].map(r => (
                            <SelectItem key={r} value={r}>{r}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Textarea
                        value={reportDesc}
                        onChange={e => setReportDesc(e.target.value)}
                        placeholder="Additional details (optional)"
                        rows={3}
                      />
                      <Button
                        className="w-full"
                        onClick={() => reportMutation.mutate()}
                        disabled={!reportReason || reportMutation.isPending}
                      >
                        {reportMutation.isPending ? "Submitting..." : "Submit Report"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-foreground">{profile.name}</h1>
              {(profile as any).govtDocVerified && (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ background: "hsl(142, 60%, 15%)", color: "hsl(142, 70%, 55%)", border: "1px solid hsl(142, 50%, 25%)" }}>
                  <ShieldCheck className="w-3 h-3" />
                  ID Verified
                </div>
              )}
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">
              {profile.age} years • {profile.gender}
              {(profile as any).height && ` • ${(profile as any).height}`}
              {(profile as any).weight && ` • ${(profile as any).weight}`}
            </p>

            {profile.location && (
              <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                <MapPin className="w-3.5 h-3.5" />
                <span>{profile.location}</span>
              </div>
            )}

            {/* Photo upgrade prompt */}
            {!isPaidUser && me?.id !== profile.id && profile.profilePhotos && profile.profilePhotos.length > 0 && (
              <div className="mt-2 flex items-center gap-1.5 text-xs cursor-pointer"
                style={{ color: "hsl(43, 70%, 55%)" }}
                onClick={() => {}}>
                <Crown className="w-3 h-3" />
                <span>Upgrade to Silver/Gold to view profile photo</span>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mt-3">
              {profile.religion && <Badge variant="secondary">{profile.religion}</Badge>}
              {profile.caste && <Badge variant="outline">{profile.caste}</Badge>}
              {profile.subcaste && <Badge variant="outline">{profile.subcaste}</Badge>}
            </div>
          </div>
        </div>

        {/* About */}
        {profile.about && (
          <div className="bg-card border border-card-border rounded-lg p-5 mb-4">
            <h2 className="font-semibold text-foreground mb-2">About</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{profile.about}</p>
          </div>
        )}

        {/* Details */}
        <div className="bg-card border border-card-border rounded-lg p-5 mb-4">
          <h2 className="font-semibold text-foreground mb-3">Profile Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {infoItems.map(item => (
              <div key={item.label} className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-3.5 h-3.5 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-medium text-foreground">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Phone number reveal */}
        {me?.id !== profile.id && (
          <div className="bg-card border border-card-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Phone className="w-4 h-4 text-primary" />
              <span className="font-medium text-foreground text-sm">Contact Number</span>
            </div>

            {revealedPhone ? (
              <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-lg px-4 py-3">
                <Unlock className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground tracking-wide" data-testid="text-revealed-phone">
                  {revealedPhone}
                </span>
              </div>
            ) : currentPlan === "free" ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-muted border border-border rounded-lg px-4 py-3 select-none">
                  <Lock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground tracking-widest">+91 ••••••••••</span>
                </div>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => navigate("/plans")}
                  data-testid="button-upgrade-to-view-phone"
                >
                  <Crown className="w-4 h-4 mr-2 text-primary" />
                  Upgrade to Silver/Gold to View
                </Button>
              </div>
            ) : (
              <Button
                className="w-full"
                onClick={() => revealPhoneMutation.mutate()}
                disabled={revealPhoneMutation.isPending}
                data-testid="button-reveal-phone"
              >
                {revealPhoneMutation.isPending ? (
                  "Revealing..."
                ) : (
                  <>
                    <Unlock className="w-4 h-4 mr-2" />
                    View Phone Number
                    {currentPlan === "silver" && " (Silver)"}
                  </>
                )}
              </Button>
            )}
          </div>
        )}

        {/* Action button */}
        {me?.id !== profile.id && (
          <div className="bg-card border border-card-border rounded-lg p-4">
            {interestStatus === "accepted" ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium">
                  <Heart className="w-4 h-4 fill-current" />
                  You are matched with {profile.name}!
                </div>
                {currentPlan === "gold" ? (
                  <Button
                    className="w-full"
                    onClick={() => navigate("/chat")}
                    data-testid="button-go-to-chat"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Open Chat
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => navigate("/plans")}
                    data-testid="button-upgrade-for-chat"
                  >
                    <Crown className="w-4 h-4 mr-2 text-primary" />
                    Upgrade to Gold to Chat
                  </Button>
                )}
              </div>
            ) : interestStatus === "pending" ? (
              <Button className="w-full" variant="secondary" disabled data-testid="button-interest-pending">
                <Heart className="w-4 h-4 mr-2 fill-current" />
                Interest Sent — Awaiting Response
              </Button>
            ) : interestStatus === "rejected" ? (
              <p className="text-sm text-muted-foreground text-center">This interest was declined.</p>
            ) : (
              <Button
                className="w-full"
                onClick={() => interestMutation.mutate()}
                disabled={interestMutation.isPending}
                data-testid="button-send-interest"
              >
                <Heart className="w-4 h-4 mr-2" />
                {interestMutation.isPending ? "Sending..." : "Send Interest"}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
