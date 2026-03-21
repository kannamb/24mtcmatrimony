import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Send, MessageCircle, MapPin, ArrowLeft, Crown, Lock } from "lucide-react";
import type { User, Match, Message } from "@shared/schema";
import { cn } from "@/lib/utils";

const gradients = [
  "from-rose-400 to-pink-600",
  "from-violet-400 to-purple-600",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-600",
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
      size === "md" ? "w-10 h-10 text-sm" : "w-8 h-8 text-xs"
    )}>
      {user.profilePhotos?.[0] ? (
        <img src={user.profilePhotos[0]} alt={user.name} className="w-full h-full object-cover" />
      ) : (
        getInitials(user.name)
      )}
    </div>
  );
}

export default function Chat() {
  const { user: me } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: matches = [], isLoading: matchesLoading } = useQuery<(Match & { otherUser: Omit<User, "password"> })[]>({
    queryKey: ["/api/matches"],
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<(Message & { sender: Omit<User, "password"> })[]>({
    queryKey: ["/api/messages", selectedMatchId],
    queryFn: async () => {
      if (!selectedMatchId) return [];
      const res = await apiRequest("GET", `/api/messages/${selectedMatchId}`);
      if (!res.ok) throw new Error("Failed to load messages");
      return res.json();
    },
    enabled: !!selectedMatchId,
    refetchInterval: 3000,
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", "/api/messages", {
        matchId: selectedMatchId,
        content,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to send message");
      }
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/messages", selectedMatchId] });
      setMessage("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  useEffect(() => {
    if (matches.length > 0 && !selectedMatchId) {
      setSelectedMatchId(matches[0].id);
    }
  }, [matches]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedMatch = matches.find(m => m.id === selectedMatchId);
  const currentPlan = (me as any)?.plan ?? "free";

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedMatchId) return;
    sendMutation.mutate(message.trim());
  };

  // Gate: only Gold users can use chat
  if (currentPlan !== "gold") {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-sm text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Gold Plan Required</h2>
          <p className="text-muted-foreground text-sm mb-6">
            Messaging with your matches is a Gold plan feature.
            Upgrade to Gold to start conversations and find your perfect match.
          </p>
          <Button onClick={() => navigate("/plans")} data-testid="button-upgrade-for-messaging">
            <Crown className="w-4 h-4 mr-2" />
            View Plans
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex overflow-hidden h-full">
      {/* Conversations sidebar */}
      <div className={cn(
        "flex flex-col bg-card border-r border-border",
        selectedMatchId ? "hidden md:flex w-72 flex-shrink-0" : "flex w-full md:w-72 md:flex-shrink-0"
      )}>
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Messages</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{matches.length} conversation{matches.length !== 1 ? "s" : ""}</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {matchesLoading ? (
            <div className="p-3 space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : matches.length === 0 ? (
            <div className="p-6 text-center">
              <MessageCircle className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No matches yet</p>
              <Button variant="link" size="sm" onClick={() => navigate("/matches")} className="mt-1">
                View interests
              </Button>
            </div>
          ) : (
            matches.map(match => (
              <button
                key={match.id}
                className={cn(
                  "w-full flex items-center gap-3 p-3 transition-colors text-left",
                  selectedMatchId === match.id
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/50"
                )}
                onClick={() => setSelectedMatchId(match.id)}
                data-testid={`conversation-${match.id}`}
              >
                <UserAvatar user={match.otherUser} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{match.otherUser.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {match.otherUser.location || "Click to chat"}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat window */}
      {selectedMatchId && selectedMatch ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat header */}
          <div className="flex items-center gap-3 p-3 bg-card border-b border-border">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSelectedMatchId(null)}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <UserAvatar user={selectedMatch.otherUser} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground text-sm">{selectedMatch.otherUser.name}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {selectedMatch.otherUser.location && (
                  <>
                    <MapPin className="w-3 h-3" />
                    <span>{selectedMatch.otherUser.location}</span>
                  </>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/profile/${selectedMatch.otherUser.id}`)}
              className="text-xs"
            >
              View Profile
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background">
            {messagesLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className={cn("flex", i % 2 === 0 ? "justify-end" : "justify-start")}>
                    <Skeleton className="h-10 w-48 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="flex-1 flex items-center justify-center h-full">
                <div className="text-center py-12">
                  <MessageCircle className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Say hello to {selectedMatch.otherUser.name}!
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderId === me?.id;
                return (
                  <div key={msg.id} className={cn("flex items-end gap-2", isMe ? "justify-end" : "justify-start")} data-testid={`message-${msg.id}`}>
                    {!isMe && <UserAvatar user={msg.sender} size="sm" />}
                    <div className={cn(
                      "max-w-[70%] px-4 py-2.5 rounded-2xl text-sm",
                      isMe
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-card border border-card-border text-foreground rounded-bl-sm"
                    )}>
                      <p>{msg.content}</p>
                      <p className={cn("text-xs mt-1", isMe ? "text-primary-foreground/70" : "text-muted-foreground")}>
                        {new Date(msg.createdAt!).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message input */}
          <form onSubmit={handleSend} className="p-3 bg-card border-t border-border flex items-center gap-2">
            <Input
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder={`Message ${selectedMatch.otherUser.name}...`}
              className="flex-1"
              data-testid="input-message"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!message.trim() || sendMutation.isPending}
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      ) : (
        <div className="flex-1 hidden md:flex items-center justify-center bg-background">
          <div className="text-center">
            <MessageCircle className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-foreground font-medium">Select a conversation</p>
            <p className="text-sm text-muted-foreground">Choose a match from the list to start chatting</p>
          </div>
        </div>
      )}
    </div>
  );
}
