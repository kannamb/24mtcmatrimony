import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, MessageCircle, Check, X, Users, Clock, MapPin } from "lucide-react";
import type { User, Interest, Match } from "@shared/schema";
import { cn } from "@/lib/utils";

const gradients = [
  "from-rose-400 to-pink-600",
  "from-violet-400 to-purple-600",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-600",
  "from-sky-400 to-blue-600",
];

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function UserAvatar({ user, size = "md" }: { user: Omit<User, "password">; size?: "sm" | "md" }) {
  const idx = user.name.charCodeAt(0) % gradients.length;
  return (
    <div className={cn(
      "rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold flex-shrink-0 overflow-hidden",
      gradients[idx],
      size === "md" ? "w-12 h-12 text-sm" : "w-9 h-9 text-xs"
    )}>
      {user.profilePhotos?.[0] ? (
        <img src={user.profilePhotos[0]} alt={user.name} className="w-full h-full object-cover" />
      ) : (
        getInitials(user.name)
      )}
    </div>
  );
}

export default function Matches() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data: received = [], isLoading: rLoading } = useQuery<(Interest & { fromUser: Omit<User, "password"> })[]>({
    queryKey: ["/api/interests/received"],
  });

  const { data: sent = [], isLoading: sLoading } = useQuery<(Interest & { toUser: Omit<User, "password"> })[]>({
    queryKey: ["/api/interests/sent"],
  });

  const { data: matches = [], isLoading: mLoading } = useQuery<(Match & { otherUser: Omit<User, "password"> })[]>({
    queryKey: ["/api/matches"],
  });

  const respondMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PUT", `/api/interests/${id}`, { status });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to update interest");
      }
      return res.json();
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/interests/received"] });
      qc.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({
        title: vars.status === "accepted" ? "Interest accepted!" : "Interest declined",
        description: vars.status === "accepted" ? "You can now chat with this person." : "",
      });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const pendingReceived = received.filter(i => i.status === "pending");
  const respondedReceived = received.filter(i => i.status !== "pending");

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Interests & Matches</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your connections</p>
        </div>

        <Tabs defaultValue="received" data-testid="tabs-matches">
          <TabsList className="w-full mb-6">
            <TabsTrigger value="received" className="flex-1" data-testid="tab-received">
              Received
              {pendingReceived.length > 0 && (
                <Badge className="ml-2 h-5 min-w-5 p-0 text-xs flex items-center justify-center">
                  {pendingReceived.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent" className="flex-1" data-testid="tab-sent">
              Sent
            </TabsTrigger>
            <TabsTrigger value="matches" className="flex-1" data-testid="tab-matches">
              Matches
              {matches.length > 0 && (
                <Badge className="ml-2 h-5 min-w-5 p-0 text-xs flex items-center justify-center">
                  {matches.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Received Interests */}
          <TabsContent value="received">
            {rLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
              </div>
            ) : received.length === 0 ? (
              <div className="text-center py-16">
                <Heart className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-1">No interests received yet</h3>
                <p className="text-sm text-muted-foreground">When someone sends you an interest, it will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingReceived.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Pending ({pendingReceived.length})
                    </h3>
                    <div className="space-y-3">
                      {pendingReceived.map(interest => (
                        <div key={interest.id} className="bg-card border border-card-border rounded-lg p-4 flex items-center gap-3" data-testid={`interest-received-${interest.id}`}>
                          <UserAvatar user={interest.fromUser} />
                          <div className="flex-1 min-w-0">
                            <button
                              className="font-medium text-foreground hover:text-primary transition-colors truncate block"
                              onClick={() => navigate(`/profile/${interest.fromUser.id}`)}
                            >
                              {interest.fromUser.name}
                            </button>
                            <p className="text-xs text-muted-foreground">
                              {interest.fromUser.age} yrs • {interest.fromUser.location}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="w-9 h-9 border-destructive text-destructive"
                              onClick={() => respondMutation.mutate({ id: interest.id, status: "rejected" })}
                              disabled={respondMutation.isPending}
                              data-testid={`button-reject-${interest.id}`}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              className="w-9 h-9"
                              onClick={() => respondMutation.mutate({ id: interest.id, status: "accepted" })}
                              disabled={respondMutation.isPending}
                              data-testid={`button-accept-${interest.id}`}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {respondedReceived.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Previous</h3>
                    <div className="space-y-2">
                      {respondedReceived.map(interest => (
                        <div key={interest.id} className="bg-card border border-card-border rounded-lg p-3 flex items-center gap-3 opacity-70">
                          <UserAvatar user={interest.fromUser} size="sm" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{interest.fromUser.name}</p>
                          </div>
                          <Badge variant={interest.status === "accepted" ? "default" : "secondary"} className="text-xs">
                            {interest.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Sent Interests */}
          <TabsContent value="sent">
            {sLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
              </div>
            ) : sent.length === 0 ? (
              <div className="text-center py-16">
                <Heart className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-1">No interests sent</h3>
                <p className="text-sm text-muted-foreground">Browse profiles and send interests to connect.</p>
                <Button className="mt-4" onClick={() => navigate("/search")} data-testid="button-browse-profiles">
                  Browse Profiles
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {sent.map(interest => (
                  <div key={interest.id} className="bg-card border border-card-border rounded-lg p-4 flex items-center gap-3" data-testid={`interest-sent-${interest.id}`}>
                    <UserAvatar user={interest.toUser} />
                    <div className="flex-1 min-w-0">
                      <button
                        className="font-medium text-foreground hover:text-primary transition-colors truncate block"
                        onClick={() => navigate(`/profile/${interest.toUser.id}`)}
                      >
                        {interest.toUser.name}
                      </button>
                      <p className="text-xs text-muted-foreground">
                        {interest.toUser.age} yrs • {interest.toUser.location}
                      </p>
                    </div>
                    <Badge
                      variant={
                        interest.status === "accepted" ? "default" :
                        interest.status === "rejected" ? "destructive" :
                        "secondary"
                      }
                      className="text-xs capitalize"
                    >
                      {interest.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Matches */}
          <TabsContent value="matches">
            {mLoading ? (
              <div className="space-y-3">
                {[1,2].map(i => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
              </div>
            ) : matches.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-1">No matches yet</h3>
                <p className="text-sm text-muted-foreground">When someone accepts your interest (or vice versa), you'll match!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {matches.map(match => (
                  <div key={match.id} className="bg-card border border-card-border rounded-lg p-4 flex items-center gap-3" data-testid={`match-${match.id}`}>
                    <UserAvatar user={match.otherUser} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">{match.otherUser.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{match.otherUser.age} yrs</span>
                        {match.otherUser.location && (
                          <>
                            <span>•</span>
                            <MapPin className="w-3 h-3" />
                            <span>{match.otherUser.location}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => navigate("/chat")}
                      data-testid={`button-chat-${match.id}`}
                    >
                      <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
                      Chat
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
