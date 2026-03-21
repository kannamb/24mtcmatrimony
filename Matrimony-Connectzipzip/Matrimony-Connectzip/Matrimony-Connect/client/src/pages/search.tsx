import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { ProfileCard } from "@/components/profile-card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Search, Filter, X, SlidersHorizontal } from "lucide-react";
import { RELIGIONS, CASTES, EDUCATION_OPTIONS, LOCATIONS } from "@shared/schema";
import type { User, Interest, Favourite } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [showFilters, setShowFilters] = useState(false);

  // Always enforce opposite gender — user has no option to change this
  const oppositeGender = user?.gender === "Male" ? "Female" : user?.gender === "Female" ? "Male" : undefined;

  const [filters, setFilters] = useState({
    minAge: 21,
    maxAge: 45,
    religion: "",
    caste: "",
    location: "",
    education: "",
  });

  const [applied, setApplied] = useState(false);

  const buildQueryString = () => {
    const params = new URLSearchParams();
    // Always enforce opposite gender — never let user override
    if (oppositeGender) params.set("gender", oppositeGender);
    params.set("minAge", String(filters.minAge));
    params.set("maxAge", String(filters.maxAge));
    if (filters.religion) params.set("religion", filters.religion);
    if (filters.caste) params.set("caste", filters.caste);
    if (filters.location) params.set("location", filters.location);
    if (filters.education) params.set("education", filters.education);
    return params.toString();
  };

  const isPaidUser = user?.plan === "silver" || user?.plan === "gold";

  const { data: profiles = [], isLoading, refetch } = useQuery<Omit<User, "password">[]>({
    queryKey: ["/api/profiles", "search", oppositeGender, applied ? buildQueryString() : "default"],
    queryFn: async () => {
      const qs = buildQueryString();
      const res = await fetch(`/api/profiles${qs ? "?" + qs : ""}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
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
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/interests/sent"] });
      toast({ title: "Interest sent!" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const favMutation = useMutation({
    mutationFn: async ({ userId, isFav }: { userId: string; isFav: boolean }) => {
      if (isFav) {
        await apiRequest("DELETE", `/api/favourites/${userId}`);
      } else {
        await apiRequest("POST", "/api/favourites", { favouriteUserId: userId });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/favourites"] }),
  });

  const handleApply = () => {
    setApplied(true);
    setShowFilters(false);
    refetch();
  };

  const handleClear = () => {
    setFilters({ minAge: 21, maxAge: 45, religion: "", caste: "", location: "", education: "" });
    setApplied(false);
    refetch();
  };

  const activeFiltersCount = [
    filters.religion, filters.caste, filters.location, filters.education
  ].filter(Boolean).length + (applied && (filters.minAge !== 21 || filters.maxAge !== 45) ? 1 : 0);

  const availableCastes = filters.religion ? CASTES[filters.religion] || [] : [];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Search {oppositeGender ? `${oppositeGender} ` : ""}Profiles
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {profiles.length} profile{profiles.length !== 1 ? "s" : ""} found
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            data-testid="button-toggle-filters"
            className="relative"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="bg-card border border-card-border rounded-lg p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Filter className="w-4 h-4" /> Filter Profiles
              </h3>
              {activeFiltersCount > 0 && (
                <button onClick={handleClear} className="text-xs text-muted-foreground flex items-center gap-1 underline" data-testid="button-clear-filters">
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Religion</Label>
                <Select value={filters.religion} onValueChange={v => setFilters(f => ({ ...f, religion: v === "all" ? "" : v, caste: "" }))}>
                  <SelectTrigger data-testid="select-filter-religion">
                    <SelectValue placeholder="Any religion" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any religion</SelectItem>
                    {RELIGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Caste</Label>
                <Select value={filters.caste} onValueChange={v => setFilters(f => ({ ...f, caste: v === "all" ? "" : v }))} disabled={!filters.religion}>
                  <SelectTrigger data-testid="select-filter-caste">
                    <SelectValue placeholder="Any caste" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any caste</SelectItem>
                    {availableCastes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Location</Label>
                <Select value={filters.location} onValueChange={v => setFilters(f => ({ ...f, location: v === "all" ? "" : v }))}>
                  <SelectTrigger data-testid="select-filter-location">
                    <SelectValue placeholder="Any city" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any city</SelectItem>
                    {LOCATIONS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Education</Label>
                <Select value={filters.education} onValueChange={v => setFilters(f => ({ ...f, education: v === "all" ? "" : v }))}>
                  <SelectTrigger data-testid="select-filter-education">
                    <SelectValue placeholder="Any education" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any education</SelectItem>
                    {EDUCATION_OPTIONS.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
                <Label>Age Range: {filters.minAge} – {filters.maxAge}</Label>
                <div className="px-1 pt-2">
                  <Slider
                    min={18}
                    max={65}
                    step={1}
                    value={[filters.minAge, filters.maxAge]}
                    onValueChange={([min, max]) => setFilters(f => ({ ...f, minAge: min, maxAge: max }))}
                    data-testid="slider-age-range"
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4 pt-4 border-t border-border">
              <Button onClick={handleApply} data-testid="button-apply-filters" className="flex-1">
                <Search className="w-4 h-4 mr-2" /> Apply Filters
              </Button>
              <Button variant="outline" onClick={handleClear} data-testid="button-reset-filters">
                Reset
              </Button>
            </div>
          </div>
        )}

        {/* Active filters display */}
        {applied && activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {filters.religion && <Badge variant="secondary">{filters.religion}</Badge>}
            {filters.caste && <Badge variant="secondary">{filters.caste}</Badge>}
            {filters.location && <Badge variant="secondary">{filters.location}</Badge>}
            {filters.education && <Badge variant="secondary">{filters.education}</Badge>}
            {(filters.minAge !== 21 || filters.maxAge !== 45) && (
              <Badge variant="secondary">Age: {filters.minAge}–{filters.maxAge}</Badge>
            )}
          </div>
        )}

        {/* Results */}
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
        ) : profiles.length === 0 ? (
          <div className="text-center py-16">
            <Search className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-2">No profiles found</h3>
            <p className="text-sm text-muted-foreground mb-4">Try adjusting your search filters</p>
            <Button variant="outline" onClick={handleClear} size="sm">Clear Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profiles.map(profile => (
              <ProfileCard
                key={profile.id}
                user={profile}
                onSendInterest={(id) => interestMutation.mutate(id)}
                onFavourite={(id) => favMutation.mutate({ userId: id, isFav: favIds.has(id) })}
                onClick={(id) => navigate(`/profile/${id}`)}
                interestSent={sentIds.has(profile.id)}
                isFavourite={favIds.has(profile.id)}
                isPending={interestMutation.isPending}
                isPaidUser={isPaidUser}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
