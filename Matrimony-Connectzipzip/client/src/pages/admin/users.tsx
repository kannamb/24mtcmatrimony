import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, CheckCircle, Ban, Trash2, Eye, Users, SlidersHorizontal, Crown, Phone, ShieldCheck, ShieldX, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import type { User } from "@shared/schema";
import { useLocation } from "wouter";

export default function AdminUsers() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: users = [], isLoading } = useQuery<Omit<User, "password">[]>({
    queryKey: ["/api/admin/users"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PUT", `/api/admin/users/${id}/approve`);
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "Profile approved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const blockMutation = useMutation({
    mutationFn: async ({ id, block }: { id: string; block: boolean }) => {
      const endpoint = block ? "block" : "unblock";
      const res = await apiRequest("PUT", `/api/admin/users/${id}/${endpoint}`);
      return res.json();
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: vars.block ? "User blocked" : "User unblocked" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/users/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      qc.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "User deleted" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const planMutation = useMutation({
    mutationFn: async ({ id, plan }: { id: string; plan: string }) => {
      const res = await apiRequest("PUT", `/api/admin/users/${id}/plan`, { plan });
      return res.json();
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: `Plan updated to ${vars.plan}` });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const verifyDocMutation = useMutation({
    mutationFn: async ({ id, verify }: { id: string; verify: boolean }) => {
      const endpoint = verify ? "verify-doc" : "reject-doc";
      const res = await apiRequest("PUT", `/api/admin/users/${id}/${endpoint}`);
      return res.json();
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: vars.verify ? "Document verified" : "Document rejected" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const filtered = users.filter(u => {
    const matchSearch = search === "" ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      (u.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (u.phone ?? "").includes(search);

    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && u.isApproved && !u.isBlocked) ||
      (statusFilter === "pending" && !u.isApproved && !u.isBlocked) ||
      (statusFilter === "blocked" && u.isBlocked);

    return matchSearch && matchStatus;
  });

  const pendingCount = users.filter(u => !u.isApproved && !u.isBlocked).length;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Users className="w-6 h-6" />
              User Management
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {users.length} total users
              {pendingCount > 0 && (
                <span className="ml-2 text-amber-600 dark:text-amber-400 font-medium">
                  • {pendingCount} pending approval
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
              data-testid="input-search-users"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40" data-testid="select-user-status-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table/list */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-lg p-4 flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-8 w-24 rounded-md" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-foreground font-medium">No users found</p>
            {search && (
              <Button variant="ghost" size="sm" onClick={() => setSearch("")} className="mt-2">
                Clear search
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(u => (
              <div
                key={u.id}
                className="bg-card border border-card-border rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                data-testid={`user-row-${u.id}`}
              >
                {/* Avatar + info */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 mt-0.5 border" style={{ borderColor: "hsl(43, 40%, 22%)" }}>
                    {(u as any).profilePhotos?.[0] ? (
                      <img src={(u as any).profilePhotos[0]} alt={u.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white text-xs font-semibold">
                        {u.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground text-sm">{u.name}</p>
                      {(u as any).gender && (
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{
                          background: (u as any).gender === "male" ? "hsl(210, 60%, 20%)" : "hsl(330, 50%, 20%)",
                          color: (u as any).gender === "male" ? "hsl(210, 80%, 70%)" : "hsl(330, 70%, 75%)"
                        }}>
                          {(u as any).gender === "male" ? "Male" : "Female"}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3 h-3 flex-shrink-0" style={{ color: "hsl(43, 70%, 55%)" }} />
                      <span className="text-xs font-mono" style={{ color: "hsl(43, 70%, 65%)" }} data-testid={`text-phone-${u.id}`}>
                        {u.phone}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-1">
                      {(u as any).manai && (
                        <span className="text-xs text-muted-foreground">Veedu: <span className="text-foreground/70">{(u as any).manai}</span></span>
                      )}
                      {u.age && (
                        <span className="text-xs text-muted-foreground">Age: <span className="text-foreground/70">{u.age}</span></span>
                      )}
                      {(u as any).education && (
                        <span className="text-xs text-muted-foreground">Edu: <span className="text-foreground/70">{(u as any).education}</span></span>
                      )}
                      {(u as any).occupation && (
                        <span className="text-xs text-muted-foreground">Occ: <span className="text-foreground/70">{(u as any).occupation}</span></span>
                      )}
                      {u.location && (
                        <span className="text-xs text-muted-foreground">📍 {u.location}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status + Plan badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant={u.isBlocked ? "destructive" : u.isApproved ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {u.isBlocked ? "Blocked" : u.isApproved ? "Active" : "Pending"}
                  </Badge>
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <Crown className="w-2.5 h-2.5" />
                    {(u as any).plan ?? "free"}
                  </Badge>
                  {!u.isProfileComplete && (
                    <Badge variant="outline" className="text-xs">Incomplete</Badge>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => navigate(`/profile/${u.id}`)}
                    className="text-xs h-8"
                    data-testid={`button-view-user-${u.id}`}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    View
                  </Button>

                  {!u.isApproved && !u.isBlocked && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => approveMutation.mutate(u.id)}
                      disabled={approveMutation.isPending}
                      className="text-xs h-8 text-green-600 border-green-600/30"
                      data-testid={`button-approve-${u.id}`}
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1" />
                      Approve
                    </Button>
                  )}

                  {!u.isBlocked ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => blockMutation.mutate({ id: u.id, block: true })}
                      disabled={blockMutation.isPending}
                      className="text-xs h-8 text-amber-600 border-amber-600/30"
                      data-testid={`button-block-${u.id}`}
                    >
                      <Ban className="w-3.5 h-3.5 mr-1" />
                      Block
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => blockMutation.mutate({ id: u.id, block: false })}
                      disabled={blockMutation.isPending}
                      className="text-xs h-8"
                      data-testid={`button-unblock-${u.id}`}
                    >
                      Unblock
                    </Button>
                  )}

                  <Select
                    value={(u as any).plan ?? "free"}
                    onValueChange={(plan) => planMutation.mutate({ id: u.id, plan })}
                  >
                    <SelectTrigger className="h-8 text-xs w-24" data-testid={`select-plan-${u.id}`}>
                      <Crown className="w-3 h-3 mr-1" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="silver">Silver</SelectItem>
                      <SelectItem value="gold">Gold</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Doc verification */}
                  {(u as any).govtDocUrl && !(u as any).govtDocVerified && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => verifyDocMutation.mutate({ id: u.id, verify: true })}
                      disabled={verifyDocMutation.isPending}
                      className="text-xs h-8"
                      style={{ color: "hsl(142, 70%, 50%)", borderColor: "hsl(142, 50%, 30%)" }}
                      data-testid={`button-verify-doc-${u.id}`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                      Verify ID
                    </Button>
                  )}
                  {(u as any).govtDocVerified && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => verifyDocMutation.mutate({ id: u.id, verify: false })}
                      disabled={verifyDocMutation.isPending}
                      className="text-xs h-8"
                      style={{ color: "hsl(0, 60%, 55%)" }}
                      data-testid={`button-revoke-doc-${u.id}`}
                    >
                      <ShieldX className="w-3.5 h-3.5 mr-1" />
                      Revoke
                    </Button>
                  )}

                  {/* Detail dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="ghost" className="text-xs h-8" data-testid={`button-detail-${u.id}`}>
                        <FileText className="w-3.5 h-3.5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full overflow-hidden border-2 flex-shrink-0" style={{ borderColor: "hsl(43, 50%, 35%)" }}>
                            {(u as any).profilePhotos?.[0] ? (
                              <img src={(u as any).profilePhotos[0]} alt={u.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white text-sm font-bold">
                                {u.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold">{u.name}</p>
                            <p className="text-xs text-muted-foreground font-normal">{u.phone}</p>
                          </div>
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 text-sm">

                        {/* Profile Photos */}
                        {(u as any).profilePhotos?.length > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2 font-medium">Profile Photos ({(u as any).profilePhotos.length})</p>
                            <div className="flex gap-2 flex-wrap">
                              {(u as any).profilePhotos.map((photo: string, idx: number) => (
                                <img key={idx} src={photo} alt={`Photo ${idx + 1}`}
                                  className="w-20 h-20 rounded-lg object-cover border"
                                  style={{ borderColor: "hsl(43, 35%, 25%)" }} />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Profile Details */}
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            ["Age", u.age],
                            ["Gender", u.gender],
                            ["Veedu", (u as any).manai],
                            ["Height", (u as any).height],
                            ["Weight", (u as any).weight],
                            ["Education", u.education],
                            ["Occupation", u.occupation],
                            ["Location", u.location],
                            ["Plan", (u as any).plan],
                            ["Status", u.isBlocked ? "Blocked" : u.isApproved ? "Approved" : "Pending"],
                            ["ID Verified", (u as any).govtDocVerified ? "Yes ✓" : "No"],
                          ].map(([label, val]) => val ? (
                            <div key={String(label)}>
                              <p className="text-xs text-muted-foreground">{label}</p>
                              <p className="font-medium">{String(val)}</p>
                            </div>
                          ) : null)}
                        </div>

                        {u.about && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">About</p>
                            <p className="text-sm">{u.about}</p>
                          </div>
                        )}

                        {/* Govt Document */}
                        {(u as any).govtDocUrl && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-muted-foreground">Government ID Document</p>
                              {!(u as any).govtDocVerified ? (
                                <Button size="sm" className="text-xs h-7 px-3"
                                  style={{ background: "hsl(142, 60%, 20%)", color: "hsl(142, 70%, 60%)", border: "1px solid hsl(142, 50%, 30%)" }}
                                  onClick={() => verifyDocMutation.mutate({ id: u.id, verify: true })}>
                                  <ShieldCheck className="w-3 h-3 mr-1" /> Verify ID
                                </Button>
                              ) : (
                                <div className="flex items-center gap-1.5 text-xs" style={{ color: "hsl(142, 70%, 55%)" }}>
                                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                                  <button className="ml-2 underline text-xs" style={{ color: "hsl(0, 60%, 55%)" }}
                                    onClick={() => verifyDocMutation.mutate({ id: u.id, verify: false })}>
                                    Revoke
                                  </button>
                                </div>
                              )}
                            </div>
                            {(u as any).govtDocUrl.startsWith("data:image") ? (
                              <img
                                src={(u as any).govtDocUrl}
                                alt="Government ID"
                                className="w-full rounded-lg border object-contain max-h-60"
                                style={{ borderColor: "hsl(43, 35%, 22%)", background: "hsl(0, 40%, 8%)" }}
                              />
                            ) : (u as any).govtDocUrl.startsWith("data:application/pdf") ? (
                              <div className="flex items-center gap-2 p-3 rounded-lg border text-xs"
                                style={{ borderColor: "hsl(43, 30%, 22%)", background: "hsl(0, 40%, 10%)" }}>
                                <FileText className="w-4 h-4 flex-shrink-0" style={{ color: "hsl(43, 70%, 55%)" }} />
                                <span className="text-muted-foreground">PDF document uploaded</span>
                                <a href={(u as any).govtDocUrl} target="_blank" rel="noopener noreferrer"
                                  download="govt-id.pdf"
                                  className="ml-auto text-xs underline" style={{ color: "hsl(43, 70%, 60%)" }}>
                                  Download
                                </a>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 p-3 rounded-lg border text-xs"
                                style={{ borderColor: "hsl(43, 30%, 22%)", background: "hsl(0, 40%, 10%)" }}>
                                <FileText className="w-4 h-4 flex-shrink-0" style={{ color: "hsl(43, 70%, 55%)" }} />
                                <span className="truncate text-muted-foreground">{(u as any).govtDocUrl}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="ghost" className="text-xs h-8 text-destructive" data-testid={`button-delete-${u.id}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete user?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete <strong>{u.name}</strong>'s account. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate(u.id)}
                          className="bg-destructive text-destructive-foreground"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
