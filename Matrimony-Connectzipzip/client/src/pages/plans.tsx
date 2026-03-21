import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Crown, Star, User, Phone, MessageCircle } from "lucide-react";
import { PLANS, type PlanType } from "@shared/schema";
import { cn } from "@/lib/utils";

interface PlanStatus {
  plan: PlanType;
  mobileViewedCount: number;
  mobileViewedIds: string[];
}

export default function Plans() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: planStatus } = useQuery<PlanStatus>({
    queryKey: ["/api/plan/status"],
  });

  const currentPlan = (planStatus?.plan ?? user?.plan ?? "free") as PlanType;

  const planIcons: Record<PlanType, typeof User> = {
    free: User,
    silver: Star,
    gold: Crown,
  };

  const planColors: Record<PlanType, string> = {
    free: "border-border bg-card",
    silver: "border-slate-400 bg-card",
    gold: "border-primary bg-card",
  };

  const planBadgeColors: Record<PlanType, string> = {
    free: "bg-muted text-muted-foreground",
    silver: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    gold: "bg-primary/20 text-primary",
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Choose Your Plan</h1>
          <p className="text-muted-foreground">
            Upgrade to unlock phone numbers and messaging with your matches
          </p>
          {currentPlan !== "free" && (
            <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Crown className="w-4 h-4" />
              Current plan: {PLANS[currentPlan].name}
              {currentPlan === "silver" && planStatus && (
                <span className="text-muted-foreground ml-1">
                  ({planStatus.mobileViewedCount}/10 phones viewed)
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {(Object.keys(PLANS) as PlanType[]).map((planKey) => {
            const plan = PLANS[planKey];
            const Icon = planIcons[planKey];
            const isCurrentPlan = currentPlan === planKey;
            const isGold = planKey === "gold";

            return (
              <div
                key={planKey}
                data-testid={`card-plan-${planKey}`}
                className={cn(
                  "relative rounded-xl border-2 p-6 transition-all",
                  planColors[planKey],
                  isGold && "shadow-lg shadow-primary/20",
                  isCurrentPlan && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                )}
              >
                {isGold && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                      BEST VALUE
                    </span>
                  </div>
                )}

                {isCurrentPlan && (
                  <div className="absolute top-3 right-3">
                    <Badge className={planBadgeColors[planKey]}>Current</Badge>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    planKey === "gold" ? "bg-primary/20" : planKey === "silver" ? "bg-slate-200 dark:bg-slate-700" : "bg-muted"
                  )}>
                    <Icon className={cn(
                      "w-5 h-5",
                      planKey === "gold" ? "text-primary" : planKey === "silver" ? "text-slate-500" : "text-muted-foreground"
                    )} />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-lg">{plan.name}</h3>
                    <p className="text-2xl font-bold text-foreground">{plan.price}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  {plan.features.map(f => (
                    <div key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{f}</span>
                    </div>
                  ))}
                  {plan.locked.map(f => (
                    <div key={f} className="flex items-start gap-2 text-sm">
                      <XCircle className="w-4 h-4 text-muted-foreground/50 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </div>
                  ))}
                </div>

                {!isCurrentPlan ? (
                  <Button
                    className={cn(
                      "w-full",
                      planKey === "gold" ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""
                    )}
                    variant={planKey === "gold" ? "default" : "outline"}
                    data-testid={`button-upgrade-${planKey}`}
                    onClick={() => {
                      toast({
                        title: "Contact Admin to Upgrade",
                        description: `Please contact the admin to upgrade to ${plan.name} plan at ${plan.price}.`,
                      });
                    }}
                  >
                    {planKey === "free" ? "Downgrade" : `Upgrade to ${plan.name}`}
                  </Button>
                ) : (
                  <Button className="w-full" variant="outline" disabled data-testid={`button-current-${planKey}`}>
                    <CheckCircle className="w-4 h-4 mr-2" /> Active Plan
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Plan comparison table */}
        <div className="bg-card border border-card-border rounded-xl p-6">
          <h2 className="font-semibold text-foreground mb-4">Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 font-medium text-muted-foreground">Feature</th>
                  <th className="text-center py-2 font-medium text-muted-foreground">Free</th>
                  <th className="text-center py-2 font-medium text-slate-500">Silver</th>
                  <th className="text-center py-2 font-medium text-primary">Gold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  { label: "Browse profiles", free: true, silver: true, gold: true },
                  { label: "Send interests", free: true, silver: true, gold: true },
                  { label: "Save favourites", free: true, silver: true, gold: true },
                  { label: "View phone numbers", free: false, silver: "10 profiles", gold: "Unlimited" },
                  { label: "Message matches", free: false, silver: false, gold: true },
                ].map(row => (
                  <tr key={row.label}>
                    <td className="py-3 text-foreground flex items-center gap-2">
                      {row.label === "View phone numbers" && <Phone className="w-3.5 h-3.5 text-muted-foreground" />}
                      {row.label === "Message matches" && <MessageCircle className="w-3.5 h-3.5 text-muted-foreground" />}
                      {row.label}
                    </td>
                    {(["free", "silver", "gold"] as const).map(p => (
                      <td key={p} className="py-3 text-center">
                        {row[p] === true ? (
                          <CheckCircle className="w-4 h-4 text-green-500 mx-auto" />
                        ) : row[p] === false ? (
                          <XCircle className="w-4 h-4 text-muted-foreground/40 mx-auto" />
                        ) : (
                          <span className="text-xs font-medium text-foreground">{row[p]}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Contact your community admin to upgrade your plan. Plans are managed by 24 Manai Telugu Chettiar Matrimony administrators.
        </p>
      </div>
    </div>
  );
}
