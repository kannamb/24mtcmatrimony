import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { ProfileCard } from "@/components/profile-card";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User, Interest, Favourite } from "@shared/schema";

function ProfileCardSkeleton() {
  return (
    <div className="bg-card border border-card-border rounded-lg p-4 space-y-3">
      <div className="flex gap-3">
        <Skeleton className="w-20 h-20 rounded-lg flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-40" />
          <div className="flex gap-1">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>
        </div>
      </div>
      <Skeleton className="h-8 w-full rounded-md" />
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  // Determine opposite gender for filtering
  const oppositeGender = user?.gender === "Male" ? "Female" : user?.gender === "Female" ? "Male" : undefined;

  const { data: profiles = [], isLoading: profilesLoading } = useQuery<Omit<User, "password">[]>({
    queryKey: ["/api/profiles", { gender: oppositeGender }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (oppositeGender) params.set("gender", oppositeGender);
      const res = await fetch(`/api/profiles?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch profiles");
      return res.json();
    },
    enabled: !!user,
  });

  const { data: sentInterests = [] } = useQuery<(Interest & { toUser: Omit<User, "password"> })[]>({
    queryKey: ["/api/interests/sent"],
  });

  const { data: favourites = [] } = useQuery<(Favourite & { user: Omit<User, "password"> })[]>({
    queryKey: ["/api/favourites"],
  });

  const sentIds = new Set(sentInterests.map(i => i.toUserId));
  const favIds = new Set(favourites.map(f => f.favouriteUserId));

  const interestMutation = useMutation({
    mutationFn: async (toUserId: string) => {
      const res = await apiRequest("POST", "/api/interests", { toUserId });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to send interest");
      }
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/interests/sent"] });
      toast({ title: "Interest sent!", description: "They will be notified." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const favMutation = useMutation({
    mutationFn: async ({ userId, isFav }: { userId: string; isFav: boolean }) => {
      if (isFav) {
        const res = await apiRequest("DELETE", `/api/favourites/${userId}`);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to remove favourite");
        }
      } else {
        const res = await apiRequest("POST", "/api/favourites", { favouriteUserId: userId });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to add favourite");
        }
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/favourites"] }),
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const displayProfiles = profiles;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Discover profiles that match your preferences
          </p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Matches", value: profiles.length, icon: Heart },
            { label: "Interests Sent", value: sentInterests.length, icon: Sparkles },
            { label: "Favourites", value: favourites.length, icon: Heart },
          ].map(stat => (
            <div key={stat.label} className="bg-card border border-card-border rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Profile suggestions */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-foreground">
              {oppositeGender ? `${oppositeGender} Profiles` : "Suggested Matches"}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/search")}
            data-testid="button-view-all"
          >
            View all
          </Button>
        </div>

        {profilesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <ProfileCardSkeleton key={i} />)}
          </div>
        ) : displayProfiles.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">No matches found</h3>
            <p className="text-sm text-muted-foreground">
              {oppositeGender
                ? `No ${oppositeGender.toLowerCase()} profiles available right now. Check back soon.`
                : "Complete your profile to see matches."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayProfiles.map(profile => (
              <ProfileCard
                key={profile.id}
                user={profile}
                onSendInterest={(id) => interestMutation.mutate(id)}
                onFavourite={(id) => favMutation.mutate({ userId: id, isFav: favIds.has(id) })}
                onClick={(id) => navigate(`/profile/${id}`)}
                interestSent={sentIds.has(profile.id)}
                isFavourite={favIds.has(profile.id)}
                isPending={interestMutation.isPending}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
