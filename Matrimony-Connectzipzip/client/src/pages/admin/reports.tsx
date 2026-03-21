import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Flag, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import type { User, Report } from "@shared/schema";

type ReportWithUsers = Report & {
  reporter: Omit<User, "password">;
  reported: Omit<User, "password">;
};

export default function AdminReports() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: reports = [], isLoading } = useQuery<ReportWithUsers[]>({
    queryKey: ["/api/admin/reports"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PUT", `/api/admin/reports/${id}`, { status });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/reports"] });
      toast({ title: "Report updated" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const pending = reports.filter(r => r.status === "pending");
  const resolved = reports.filter(r => r.status !== "pending");

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Flag className="w-6 h-6" />
            Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {pending.length} pending report{pending.length !== 1 ? "s" : ""}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-28 w-full rounded-lg" />)}
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-16">
            <Flag className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-1">No reports</h3>
            <p className="text-sm text-muted-foreground">No user reports have been filed.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Pending */}
            {pending.length > 0 && (
              <div>
                <h2 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Pending ({pending.length})
                </h2>
                <div className="space-y-3">
                  {pending.map(report => (
                    <ReportCard
                      key={report.id}
                      report={report}
                      onResolve={(status) => updateMutation.mutate({ id: report.id, status })}
                      isPending={updateMutation.isPending}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Resolved */}
            {resolved.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-medium text-muted-foreground mb-2">
                  Resolved ({resolved.length})
                </h2>
                <div className="space-y-3 opacity-70">
                  {resolved.map(report => (
                    <ReportCard
                      key={report.id}
                      report={report}
                      onResolve={(status) => updateMutation.mutate({ id: report.id, status })}
                      isPending={updateMutation.isPending}
                      resolved
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ReportCard({
  report,
  onResolve,
  isPending,
  resolved = false,
}: {
  report: ReportWithUsers;
  onResolve: (status: string) => void;
  isPending: boolean;
  resolved?: boolean;
}) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-4" data-testid={`report-${report.id}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="text-xs">{report.reason}</Badge>
            <Badge
              variant={report.status === "pending" ? "secondary" : report.status === "resolved" ? "default" : "destructive"}
              className="text-xs"
            >
              {report.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Reported on {new Date(report.createdAt!).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
        <div className="bg-muted/50 rounded-md p-2.5">
          <p className="text-xs text-muted-foreground mb-1">Reported by</p>
          <p className="font-medium text-foreground truncate">{report.reporter.name}</p>
          <p className="text-xs text-muted-foreground truncate">{report.reporter.email}</p>
        </div>
        <div className="bg-destructive/5 rounded-md p-2.5">
          <p className="text-xs text-muted-foreground mb-1">Reported profile</p>
          <p className="font-medium text-foreground truncate">{report.reported.name}</p>
          <p className="text-xs text-muted-foreground truncate">{report.reported.email}</p>
        </div>
      </div>

      {report.description && (
        <p className="text-sm text-muted-foreground mb-3 bg-muted/30 rounded-md p-2.5">
          "{report.description}"
        </p>
      )}

      {!resolved && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onResolve("resolved")}
            disabled={isPending}
            className="text-xs text-green-600 border-green-600/30"
            data-testid={`button-resolve-${report.id}`}
          >
            <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
            Mark Resolved
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onResolve("dismissed")}
            disabled={isPending}
            className="text-xs"
            data-testid={`button-dismiss-${report.id}`}
          >
            <XCircle className="w-3.5 h-3.5 mr-1.5" />
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
