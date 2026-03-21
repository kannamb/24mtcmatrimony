import { Heart, MapPin, GraduationCap, Briefcase, Star, Lock, Crown, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { User } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ProfileCardProps {
  user: Omit<User, "password">;
  onSendInterest?: (userId: string) => void;
  onFavourite?: (userId: string) => void;
  onClick?: (userId: string) => void;
  interestSent?: boolean;
  isFavourite?: boolean;
  isPending?: boolean;
  compact?: boolean;
  isPaidUser?: boolean;
}

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

function getAvatarColor(name: string) {
  const colors = [
    "from-rose-400 to-pink-600",
    "from-violet-400 to-purple-600",
    "from-amber-400 to-orange-500",
    "from-emerald-400 to-teal-600",
    "from-sky-400 to-blue-600",
    "from-fuchsia-400 to-pink-600",
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

export function ProfileCard({
  user,
  onSendInterest,
  onFavourite,
  onClick,
  interestSent,
  isFavourite,
  isPending,
  compact = false,
  isPaidUser = false,
}: ProfileCardProps) {
  const initials = getInitials(user.name);
  const avatarColor = getAvatarColor(user.name);
  const hasPhoto = user.profilePhotos && user.profilePhotos.length > 0;
  const showPhoto = hasPhoto && isPaidUser;

  return (
    <div
      data-testid={`card-profile-${user.id}`}
      className={cn(
        "group relative bg-card border border-card-border rounded-lg overflow-visible transition-all duration-200 hover-elevate cursor-pointer",
        compact ? "p-3" : "p-4"
      )}
      onClick={() => onClick?.(user.id)}
    >
      {/* Favourite button */}
      {onFavourite && (
        <button
          data-testid={`button-favourite-${user.id}`}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onFavourite(user.id);
          }}
        >
          <Star
            className={cn(
              "w-4 h-4 transition-colors",
              isFavourite ? "fill-amber-400 text-amber-400" : "text-muted-foreground"
            )}
          />
        </button>
      )}

      <div className={cn("flex gap-3", compact ? "items-center" : "flex-col sm:flex-row")}>
        {/* Avatar / Photo */}
        <div className={cn("flex-shrink-0", compact ? "" : "flex justify-center sm:justify-start")}>
          <div className={cn(
            "relative rounded-lg bg-gradient-to-br flex items-center justify-center text-white font-semibold overflow-hidden",
            avatarColor,
            compact ? "w-14 h-14 text-base" : "w-20 h-20 text-xl"
          )}>
            {hasPhoto ? (
              showPhoto ? (
                <img
                  src={user.profilePhotos![0]}
                  alt={user.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <>
                  <img
                    src={user.profilePhotos![0]}
                    alt=""
                    className="w-full h-full object-cover blur-md scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                    <Lock className="w-4 h-4 text-white mb-0.5" />
                    <span className="text-white text-[10px] font-medium">Paid</span>
                  </div>
                </>
              )
            ) : (
              <span>{initials}</span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className={cn("font-semibold text-foreground truncate", compact ? "text-sm" : "text-base")}>
                {user.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {user.age} yrs • {user.gender}
                {(user as any).height && ` • ${(user as any).height}`}
              </p>
            </div>
          </div>

          <div className={cn("flex flex-wrap gap-1.5 mt-2", compact ? "mt-1" : "")}>
            {user.location && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{user.location}</span>
              </span>
            )}
            {user.education && !compact && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <GraduationCap className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{user.education}</span>
              </span>
            )}
            {user.occupation && !compact && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Briefcase className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{user.occupation}</span>
              </span>
            )}
          </div>

          {!compact && (
            <div className="flex flex-wrap gap-1 mt-2">
              {user.religion && (
                <Badge variant="secondary" className="text-xs">{user.religion}</Badge>
              )}
              {(user as any).eatingHabits && (
                <Badge variant="outline" className="text-xs flex items-center gap-1">
                  <Utensils className="w-2.5 h-2.5" />
                  {(user as any).eatingHabits}
                </Badge>
              )}
              {(user as any).govtDocVerified && (
                <Badge variant="outline" className="text-xs text-green-600 border-green-600/40">
                  ✓ Verified
                </Badge>
              )}
            </div>
          )}

          {!compact && user.about && (
            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{user.about}</p>
          )}

          {!isPaidUser && hasPhoto && !compact && (
            <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: "hsl(43, 70%, 55%)" }}>
              <Crown className="w-3 h-3" />
              <span>Upgrade to view photo</span>
            </div>
          )}

          {onSendInterest && (
            <div className="mt-3">
              <Button
                data-testid={`button-interest-${user.id}`}
                size="sm"
                variant={interestSent ? "secondary" : "default"}
                disabled={interestSent || isPending}
                onClick={(e) => {
                  e.stopPropagation();
                  onSendInterest(user.id);
                }}
                className="w-full sm:w-auto"
              >
                <Heart className={cn("w-3.5 h-3.5 mr-1.5", interestSent && "fill-current")} />
                {interestSent ? "Interest Sent" : "Send Interest"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
