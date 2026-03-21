import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { ProfileCard } from "@/components/profile-card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Search } from "lucide-react";
import type { User, Favourite, Interest } from "@shared/schema";

export default function Favourites() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data: favourites = [], isLoading } = useQuery<(Favourite & { user: Omit<User, "password"> })[]>({
    queryKey: ["/api/favourites"],
  });

  const { data: sentInterests = [] } = useQuery<(Interest & { toUser: Omit<User, "password"> })[]>({
    queryKey: ["/api/interests/sent"],
  });

  const sentIds = new Set(sentInterests.map(i => i.toUserId));

  const removeMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest("DELETE", `/api/favourites/${userId}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/favourites"] });
      toast({ title: "Removed from favourites" });
    },
  });

  const interestMutation = useMutation({
    mutationFn: async (toUserId: string) => {
      const res = await apiRequest("POST", "/api/interests", { toUserId });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/interests/sent"] });
      toast({ title: "Interest sent!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              Favourites
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {favourites.length} saved profile{favourites.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-lg p-4 space-y-3">
                <div className="flex gap-3">
                  <Skeleton className="w-20 h-20 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-40" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : favourites.length === 0 ? (
          <div className="text-center py-16">
            <Star className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">No favourites yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Save profiles you're interested in by clicking the star icon.
            </p>
            <Button onClick={() => navigate("/search")} data-testid="button-browse-to-fav">
              <Search className="w-4 h-4 mr-2" />
              Browse Profiles
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favourites.map(fav => (
              <ProfileCard
                key={fav.id}
                user={fav.user}
                onSendInterest={(id) => interestMutation.mutate(id)}
                onFavourite={(id) => removeMutation.mutate(id)}
                onClick={(id) => navigate(`/profile/${id}`)}
                interestSent={sentIds.has(fav.user.id)}
                isFavourite={true}
                isPending={interestMutation.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
