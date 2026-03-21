import { useLocation } from "wouter";
import {
  Sidebar, SidebarContent, SidebarHeader, SidebarFooter,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  SidebarGroup, SidebarGroupContent,
} from "@/components/ui/sidebar";
import { Home, Search, Users, MessageCircle, Star, Settings, LogOut, Shield, Crown } from "lucide-react";
import { useAuth } from "@/lib/auth";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

const navItems = [
  { href: "/home", icon: Home, label: "Home" },
  { href: "/search", icon: Search, label: "Search" },
  { href: "/matches", icon: Users, label: "Matches" },
  { href: "/chat", icon: MessageCircle, label: "Messages" },
  { href: "/favourites", icon: Star, label: "Favourites" },
  { href: "/plans", icon: Crown, label: "Plans" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

const PLAN_LABELS: Record<string, { label: string; color: string }> = {
  free: { label: "Free", color: "hsl(0, 0%, 55%)" },
  silver: { label: "Silver", color: "hsl(220, 15%, 65%)" },
  gold: { label: "Gold", color: "hsl(43, 85%, 55%)" },
};

function getInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

export function AppSidebar() {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b" style={{ borderColor: "hsl(0, 45%, 14%)" }}>
        <div className="flex items-center gap-2.5">
          <img src={logoPath} alt="Logo" className="h-8 w-8 object-contain flex-shrink-0" />
          <div>
            <span className="font-bold text-xs leading-tight block" style={{ color: "hsl(43, 85%, 55%)" }}>
              24 Manai Telugu
            </span>
            <span className="font-bold text-xs leading-tight block" style={{ color: "hsl(43, 85%, 55%)" }}>
              Chettiar Matrimony
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* User profile summary */}
        {user && (
          <div className="p-3 mx-3 mt-3 mb-1 rounded-xl border"
            style={{ background: "hsl(0, 50%, 9%)", borderColor: "hsl(43, 35%, 18%)" }}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ background: "hsl(43, 85%, 52%)", color: "hsl(0, 60%, 5%)" }}>
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "hsl(40, 60%, 88%)" }}>{user.name}</p>
                <p className="text-xs truncate" style={{ color: "hsl(43, 50%, 50%)" }}>
                  {user.manai || user.phone}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              {user.isApproved && (
                <div className="flex items-center gap-1 text-xs" style={{ color: "hsl(43, 70%, 55%)" }}>
                  <Shield className="w-3 h-3" />
                  Verified
                </div>
              )}
              {(() => {
                const planInfo = PLAN_LABELS[(user as any).plan ?? "free"] ?? PLAN_LABELS.free;
                return (
                  <div className="flex items-center gap-1 text-xs font-semibold"
                    style={{ color: planInfo.color }}>
                    <Crown className="w-3 h-3" />
                    {planInfo.label}
                  </div>
                );
              })()}
            </div>
            {!user.isApproved && user.isProfileComplete && (
              <div className="mt-2 text-xs px-2 py-1 rounded" style={{ background: "hsl(30, 60%, 15%)", color: "hsl(30, 80%, 60%)" }}>
                Pending admin approval
              </div>
            )}
            {!user.isProfileComplete && (
              <button onClick={() => navigate("/create-profile")}
                className="mt-2 text-xs underline underline-offset-2"
                style={{ color: "hsl(43, 70%, 60%)" }}>
                Complete your profile →
              </button>
            )}
          </div>
        )}

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(item => {
                const isActive = location === item.href || location.startsWith(item.href + "/");
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      data-testid={`nav-${item.label.toLowerCase()}`}
                    >
                      <button onClick={() => navigate(item.href)} className="flex items-center gap-2 w-full">
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 border-t" style={{ borderColor: "hsl(0, 45%, 14%)" }}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <button onClick={handleLogout} className="flex items-center gap-2 w-full text-destructive" data-testid="button-logout">
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
