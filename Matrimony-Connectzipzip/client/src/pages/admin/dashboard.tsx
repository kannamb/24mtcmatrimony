import { useQuery } from "@tanstack/react-query";
import { Users, UserCheck, UserPlus, Clock, Heart, MessageCircle, TrendingUp, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Stats {
  totalUsers: number;
  activeUsers: number;
  newToday: number;
  pendingApproval: number;
  totalMatches: number;
  totalMessages: number;
}

function StatCard({
  title, value, icon: Icon, description, color = "primary"
}: {
  title: string;
  value: number | string;
  icon: any;
  description?: string;
  color?: "primary" | "green" | "amber" | "blue" | "purple";
}) {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    green: "bg-green-500/10 text-green-600 dark:text-green-400",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    purple: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  };

  return (
    <div className="bg-card border border-card-border rounded-lg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-3xl font-bold text-foreground">{value}</p>
          {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClasses[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
  });

  const recentUsers = users
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">24 Manai Telugu Chettiar Matrimony — Admin Overview</p>
        </div>

        {/* Stats grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-lg p-5">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <StatCard
              title="Total Members"
              value={stats?.totalUsers ?? 0}
              icon={Users}
              description="All registered users"
              color="primary"
            />
            <StatCard
              title="Active Members"
              value={stats?.activeUsers ?? 0}
              icon={UserCheck}
              description="Approved & active"
              color="green"
            />
            <StatCard
              title="New Today"
              value={stats?.newToday ?? 0}
              icon={UserPlus}
              description="Joined today"
              color="blue"
            />
            <StatCard
              title="Pending Approval"
              value={stats?.pendingApproval ?? 0}
              icon={Clock}
              description="Awaiting review"
              color="amber"
            />
            <StatCard
              title="Total Matches"
              value={stats?.totalMatches ?? 0}
              icon={Heart}
              description="Successful connections"
              color="purple"
            />
            <StatCard
              title="Total Messages"
              value={stats?.totalMessages ?? 0}
              icon={MessageCircle}
              description="Messages exchanged"
              color="green"
            />
          </div>
        )}

        {/* Recent users */}
        <div className="bg-card border border-card-border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Recent Registrations
            </h2>
          </div>

          {usersLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-9 h-9 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : recentUsers.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No users yet</p>
          ) : (
            <div className="space-y-3">
              {recentUsers.map((u: any) => (
                <div key={u.id} className="flex items-center gap-3" data-testid={`recent-user-${u.id}`}>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                    {u.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    u.isBlocked ? "bg-destructive/10 text-destructive" :
                    u.isApproved ? "bg-green-500/10 text-green-600 dark:text-green-400" :
                    "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  }`}>
                    {u.isBlocked ? "Blocked" : u.isApproved ? "Active" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Platform health */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div className="bg-card border border-card-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-primary" />
              <h3 className="font-medium text-foreground text-sm">Platform Status</h3>
            </div>
            <div className="space-y-2">
              {[
                { label: "Server Status", status: "Operational" },
                { label: "Database", status: "Connected" },
                { label: "Authentication", status: "Active" },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-current" />
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-card-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-primary" />
              <h3 className="font-medium text-foreground text-sm">Approval Rate</h3>
            </div>
            {stats && (
              <div>
                <div className="text-2xl font-bold text-foreground mb-1">
                  {stats.totalUsers > 0
                    ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
                    : 0}%
                </div>
                <p className="text-xs text-muted-foreground">of all users are approved and active</p>
                <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{
                      width: stats.totalUsers > 0
                        ? `${(stats.activeUsers / stats.totalUsers) * 100}%`
                        : "0%"
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
